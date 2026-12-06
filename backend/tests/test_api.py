from io import BytesIO

import cv2
import numpy as np
import pytest
from fastapi.testclient import TestClient

from app.main import JourneyResult, ScanResult, app, parse_upi

client = TestClient(app)


def test_health_and_validation():
    assert client.get('/api/v1/health').json() == {'status': 'ok', 'service': 'shieldx-api'}
    assert client.post('/api/v1/scam/analyze', json={'content': '   '}).status_code == 422
    assert client.post('/api/v1/scam/analyze', json={'content': 'test', 'content_type': 'other'}).status_code == 422
    assert client.post('/api/v1/journey/analyze', json={'messages': [{'id': 'm1', 'content': 'only one'}]}).status_code == 422
    assert client.post('/api/v1/journey/analyze', json={'messages': [{'id': 'm1', 'content': 'first'}, {'id': 'm1', 'content': 'second'}]}).status_code == 422
    assert client.post('/api/v1/journey/analyze', json={'messages': [{'id': 'm1', 'content': 'x' * 3001}, {'id': 'm2', 'content': 'second'}]}).status_code == 422
    assert client.post('/api/v1/journey/analyze', json={'messages': [{'id': f'm{i}', 'content': 'text'} for i in range(11)]}).status_code == 422


def test_provider_not_configured(monkeypatch):
    monkeypatch.delenv('GEMINI_API_KEY', raising=False)
    response = client.post('/api/v1/scam/analyze', json={'content': 'Suspicious text', 'content_type': 'message'})
    assert response.status_code == 503
    assert 'not configured' in response.json()['error']['message']


def test_provider_error_is_safe(monkeypatch):
    monkeypatch.setenv('GEMINI_API_KEY', 'test-key')
    monkeypatch.setattr('app.main.genai.Client', lambda **_: (_ for _ in ()).throw(RuntimeError('secret provider detail')))
    response = client.post('/api/v1/scam/analyze', json={'content': 'Suspicious text'})
    assert response.status_code == 503
    assert 'secret provider detail' not in response.text


def test_journey_rejects_unreferenced_evidence(monkeypatch):
    fake = JourneyResult.model_validate({'summary': 'Possible pressure', 'message_assessments': [{'message_id': 'm1', 'summary': 'Greeting', 'warning_evidence': []}, {'message_id': 'm2', 'summary': 'Call request', 'warning_evidence': []}], 'stages': [{'stage': 'urgency or fear', 'message_ids': ['m1'], 'evidence': 'invented quote', 'explanation': 'Urgency'}], 'limitations': ['Sender not verified']})
    monkeypatch.setattr('app.main.gemini_json', lambda *_: fake)
    response = client.post('/api/v1/journey/analyze', json={'messages': [{'id': 'm1', 'content': 'Hello'}, {'id': 'm2', 'content': 'Please call'}]})
    assert response.status_code == 503
    assert 'unsupported evidence' in response.text


def test_scanner_rejects_unreferenced_evidence(monkeypatch):
    fake = ScanResult.model_validate({'category': 'phishing', 'risk_level': 'high', 'summary': 'Pressure tactic', 'warning_signs': [{'evidence': 'invented quote', 'reason': 'Pressure'}], 'manipulation_tactics': [], 'recommended_actions': ['Verify through official channels'], 'verification_limitations': ['Sender not verified']})
    monkeypatch.setattr('app.main.gemini_json', lambda *_: fake)
    response = client.post('/api/v1/scam/analyze', json={'content': 'Hello'})
    assert response.status_code == 503
    assert 'unsupported evidence' in response.text


def test_scanner_accepts_grounded_result(monkeypatch):
    fake = ScanResult.model_validate({'category': 'phishing', 'risk_level': 'high', 'summary': 'Pressure tactic', 'warning_signs': [{'evidence': 'Send a fee', 'reason': 'Requests payment'}], 'manipulation_tactics': ['urgency'], 'recommended_actions': ['Verify through official channels'], 'verification_limitations': ['Sender not verified']})
    monkeypatch.setattr('app.main.gemini_json', lambda *_: fake)
    response = client.post('/api/v1/scam/analyze', json={'content': 'Send a fee today'})
    assert response.status_code == 200
    assert response.json()['warning_signs'][0]['evidence'] == 'Send a fee'


def qr_image(payload: str):
    encoder = cv2.QRCodeEncoder.create()
    image = encoder.encode(payload)
    image = cv2.resize(image, None, fx=4, fy=4, interpolation=cv2.INTER_NEAREST)
    image = cv2.copyMakeBorder(image, 32, 32, 32, 32, cv2.BORDER_CONSTANT, value=255)
    ok, data = cv2.imencode('.png', image)
    assert ok
    return data.tobytes()


def upload(data: bytes):
    return client.post('/api/v1/upi/analyze', files={'file': ('code.png', BytesIO(data), 'image/png')})


def test_upi_qr_and_unsupported():
    result = upload(qr_image('upi://pay?pa=alice%40upi&pn=Alice&am=10.50&cu=INR&tn=Test&tr=123'))
    assert result.status_code == 200, result.text
    assert result.json()['upi_fields']['pa'] == 'alice@upi'
    assert result.json()['upi_fields']['am'] == '10.50'
    assert upload(qr_image('https://example.com')).json()['payload_type'] == 'unsupported'
    short = upload(qr_image('upi://pay?pa=alice%40upi&am=10.50'))
    assert short.status_code == 200, short.text


def test_bad_upi_and_image_limits():
    assert upload(qr_image('upi://pay?pn=Missing')).status_code == 422
    assert upload(qr_image('upi://pay?pa=alice@upi&am=nope')).status_code == 422
    assert upload(b'not an image').status_code == 415
    assert upload(b'\x89PNG\r\n\x1a\ninvalid').status_code == 422
    assert upload(b'0' * (3 * 1024 * 1024 + 1)).status_code == 413
    blank = np.full((200, 200, 3), 255, dtype=np.uint8)
    assert upload(cv2.imencode('.png', blank)[1].tobytes()).status_code == 422
    assert client.post('/api/v1/upi/analyze', files={'file': ('code.png', BytesIO(qr_image('upi://pay?pa=a@upi')), 'text/plain')}).status_code == 415
    assert upload(qr_image('upi://pay?pa=one@upi&pa=two@upi')).status_code == 422


def test_multiple_qr_codes_rejected():
    left = cv2.imdecode(np.frombuffer(qr_image('upi://pay?pa=a@upi'), np.uint8), cv2.IMREAD_COLOR)
    right = cv2.imdecode(np.frombuffer(qr_image('upi://pay?pa=b@upi'), np.uint8), cv2.IMREAD_COLOR)
    height = max(left.shape[0], right.shape[0])
    canvas = np.full((height, left.shape[1] + right.shape[1] + 80, 3), 255, dtype=np.uint8)
    canvas[:left.shape[0], :left.shape[1]] = left
    canvas[:right.shape[0], left.shape[1] + 80:] = right
    response = upload(cv2.imencode('.png', canvas)[1].tobytes())
    assert response.status_code == 422
    assert 'multiple' in response.json()['error']['message'].lower()


def test_screenshot_ocr():
    image = np.full((180, 700, 3), 255, dtype=np.uint8)
    cv2.putText(image, 'Your account is blocked', (25, 90), cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0, 0, 0), 2)
    data = cv2.imencode('.png', image)[1].tobytes()
    response = client.post('/api/v1/scam/extract-text', files={'file': ('screenshot.png', BytesIO(data), 'image/png')})
    assert response.status_code == 200, response.text
    assert 'account is blocked' in response.json()['content'].lower()
    blank = np.full((150, 250, 3), 255, dtype=np.uint8)
    empty = client.post('/api/v1/scam/extract-text', files={'file': ('blank.png', BytesIO(cv2.imencode('.png', blank)[1].tobytes()), 'image/png')})
    assert empty.status_code == 422


@pytest.mark.parametrize('incident', ['money_transferred', 'credentials_shared', 'link_clicked', 'app_installed', 'remote_access', 'personal_info', 'unsure'])
def test_emergency_scenarios(incident):
    result = client.post('/api/v1/emergency/assess', json={'incident_type': incident})
    assert result.status_code == 200
    assert result.json()['actions']
    assert any(r['value'] == '1930' for r in result.json()['official_resources'])


def test_upi_parser_rejects_malformed_amount():
    with pytest.raises(Exception):
        parse_upi('upi://pay?pa=x@upi&am=1e9')
