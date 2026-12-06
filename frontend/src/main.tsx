import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const API = import.meta.env.VITE_API_BASE_URL || ''
type Tab = 'Overview' | 'Scam Scanner' | 'Scam Journey' | 'UPI & QR Guardian' | 'Emergency Help'
const tabs: Tab[] = ['Overview', 'Scam Scanner', 'Scam Journey', 'UPI & QR Guardian', 'Emergency Help']
type Sign = { evidence: string; reason: string }
type Scan = { category: string; risk_level: string; risk_score?: number; summary: string; warning_signs: Sign[]; manipulation_tactics: string[]; recommended_actions: string[]; verification_limitations: string[] }
type Stage = { stage: string; message_ids: string[]; evidence: string; explanation: string }
type Journey = { summary: string; message_assessments: { message_id: string; summary: string; warning_evidence: string[] }[]; stages: Stage[]; limitations: string[] }
type Upi = { decoded: string; payload_type: string; upi_fields: Record<string, string> | null; payment_direction_explanation: string; warnings: string[]; limitations: string[] }
type Emergency = { actions: string[]; official_resources: { name: string; value: string }[]; disclaimer: string }

async function request<T>(path: string, body: object | FormData): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API}${path}`, { method: 'POST', headers: body instanceof FormData ? undefined : { 'Content-Type': 'application/json' }, body: body instanceof FormData ? body : JSON.stringify(body) })
  } catch { throw new Error('Cannot reach the service. Check your connection and try again.') }
  let data: any
  try { data = await response.json() } catch { throw new Error('The service returned an unreadable response.') }
  if (!response.ok) throw new Error(data?.error?.message || 'The request could not be completed.')
  return data as T
}

function List({ items }: { items: string[] }) { return <ul>{items.map((x, i) => <li key={i}>{x}</li>)}</ul> }
function Notice({ error }: { error: string }) { return error ? <div className="error" role="alert">{error}</div> : null }
function MessageAssessments({ assessments }: { assessments: Journey['message_assessments'] }) { return <><h3>Each message</h3>{assessments.map(a => <article className="stage" key={a.message_id}><div className="badge">{a.message_id}</div><p>{a.summary}</p>{a.warning_evidence.length > 0 && <p>Evidence: {a.warning_evidence.map(x => `“${x}”`).join(', ')}</p>}</article>)}</> }

function Scanner() {
  const [content, setContent] = useState(''), [kind, setKind] = useState('message'), [result, setResult] = useState<Scan | null>(null), [error, setError] = useState(''), [loading, setLoading] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setResult(null)
    if (!content.trim()) { setError('Paste a message, email, or URL first.'); return }
    setLoading(true)
    try { setResult(await request('/api/v1/scam/analyze', { content, content_type: kind })) } catch (e) { setError((e as Error).message) } finally { setLoading(false) }
  }
  return <section><h1>AI Scam Scanner</h1><p className="lead">Examine suspicious text before you respond. Analysis does not verify the sender or destination.</p><form onSubmit={submit}><label>Content type<select value={kind} onChange={e => setKind(e.target.value)}><option value="message">Message / SMS / WhatsApp</option><option value="email">Email</option><option value="url">URL text</option></select></label><label>Suspicious content<textarea value={content} maxLength={8000} onChange={e => setContent(e.target.value)} placeholder="Paste suspicious text here. Do not include passwords, OTPs or PINs." rows={8}/></label><div className="formfoot"><span>{content.length}/8000 characters</span><button disabled={loading}>{loading ? 'Analyzing…' : 'Analyze text'}</button></div></form><Notice error={error}/>{result && <div className="result"><div className="badge">{result.risk_level} risk</div><h2>{result.category}</h2><p>{result.summary}</p><h3>Warning signs</h3>{result.warning_signs.length ? <ul>{result.warning_signs.map((s, i) => <li key={i}><strong>“{s.evidence}”</strong> — {s.reason}</li>)}</ul> : <p>No specific warning signs identified.</p>}<h3>Possible tactics</h3><List items={result.manipulation_tactics}/><h3>Recommended actions</h3><List items={result.recommended_actions}/><h3>Verification limits</h3><List items={result.verification_limitations}/></div>}</section>
}

function JourneyView() {
  const [messages, setMessages] = useState(['', '']), [result, setResult] = useState<Journey | null>(null), [error, setError] = useState(''), [loading, setLoading] = useState(false)
  function update(i: number, value: string) { setMessages(messages.map((m, n) => n === i ? value : m)) }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setResult(null)
    if (messages.some(m => !m.trim())) { setError('Enter text for every message.'); return }
    setLoading(true)
    try { setResult(await request('/api/v1/journey/analyze', { messages: messages.map((content, i) => ({ id: `m${i + 1}`, content })) })) } catch (e) { setError((e as Error).message) } finally { setLoading(false) }
  }
  return <section><h1>Scam Journey</h1><p className="lead">Add 2–10 related messages in the order you received them. Stages are possible patterns, supported by text evidence.</p><form onSubmit={submit}>{messages.map((m, i) => <label key={i}>Message {i + 1} <span className="muted">(ID m{i + 1})</span><textarea rows={4} maxLength={3000} value={m} onChange={e => update(i, e.target.value)} placeholder="Paste message text"/></label>)}<div className="formfoot"><div className="actions"><button type="button" className="secondary" disabled={messages.length >= 10} onClick={() => setMessages([...messages, ''])}>Add message</button><button type="button" className="secondary" disabled={messages.length <= 2} onClick={() => setMessages(messages.slice(0, -1))}>Remove last</button></div><button disabled={loading}>{loading ? 'Analyzing…' : 'Analyze journey'}</button></div></form><Notice error={error}/>{result && <div className="result"><h2>Possible progression</h2><p>{result.summary}</p><MessageAssessments assessments={result.message_assessments}/><h3>Evidence-linked stages</h3>{result.stages.length ? result.stages.map((s, i) => <article className="stage" key={i}><div className="badge">{s.message_ids.join(', ')}</div><h3>{s.stage}</h3><p><strong>“{s.evidence}”</strong></p><p>{s.explanation}</p></article>) : <p>No evidence-backed progression identified.</p>}<h3>Limits</h3><List items={result.limitations}/></div>}</section>
}

function QrView() {
  const [file, setFile] = useState<File | null>(null), [result, setResult] = useState<Upi | null>(null), [error, setError] = useState(''), [loading, setLoading] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setResult(null)
    if (!file) { setError('Select a QR image first.'); return }
    setLoading(true); const form = new FormData(); form.append('file', file)
    try { setResult(await request('/api/v1/upi/analyze', form)) } catch (e) { setError((e as Error).message) } finally { setLoading(false) }
  }
  const names: Record<string, string> = { pa: 'Payee address', pn: 'Payee name', am: 'Amount', cu: 'Currency', tn: 'Note', tr: 'Transaction reference' }
  return <section><h1>UPI & QR Guardian</h1><p className="lead">Decode a QR image and inspect what it asks your payment app to do. Decoding cannot verify a payee.</p><form onSubmit={submit}><label>QR image (PNG, JPEG, or WebP; up to 3 MB)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => setFile(e.target.files?.[0] || null)}/></label><div className="formfoot"><span>{file?.name || 'No file selected'}</span><button disabled={loading}>{loading ? 'Decoding…' : 'Inspect QR'}</button></div></form><Notice error={error}/>{result && <div className="result"><div className="badge">{result.payload_type === 'upi_payment' ? 'UPI payment request' : 'Unsupported QR content'}</div><p>{result.payment_direction_explanation}</p>{result.upi_fields && <dl>{Object.entries(result.upi_fields).map(([key, value]) => <React.Fragment key={key}><dt>{names[key] || key}</dt><dd>{value}</dd></React.Fragment>)}</dl>}<h3>Warnings</h3><List items={result.warnings}/><h3>Limits</h3><List items={result.limitations}/></div>}</section>
}

const incidents = [['money_transferred', 'Money transferred'], ['credentials_shared', 'OTP or password shared'], ['link_clicked', 'Suspicious link clicked'], ['app_installed', 'Suspicious app installed'], ['remote_access', 'Remote access granted'], ['personal_info', 'Personal information shared'], ['unsure', 'Unsure what happened']]
function EmergencyView() {
  const [incident, setIncident] = useState('money_transferred'), [result, setResult] = useState<Emergency | null>(null), [error, setError] = useState(''), [loading, setLoading] = useState(false)
  async function submit(e: React.FormEvent) { e.preventDefault(); setError(''); setResult(null); setLoading(true); try { setResult(await request('/api/v1/emergency/assess', { incident_type: incident })) } catch (e) { setError((e as Error).message) } finally { setLoading(false) } }
  return <section><h1>Emergency Help</h1><p className="lead">Choose what happened to see practical next steps. If money may be at risk, act promptly through official channels.</p><form onSubmit={submit}><label>What happened?<select value={incident} onChange={e => setIncident(e.target.value)}>{incidents.map(([id, name]) => <option value={id} key={id}>{name}</option>)}</select></label><div className="formfoot"><span>Guidance is based on your selection.</span><button disabled={loading}>{loading ? 'Loading…' : 'Show next steps'}</button></div></form><Notice error={error}/>{result && <div className="result"><h2>What to do now</h2><ol>{result.actions.map((x, i) => <li key={i}>{x}</li>)}</ol><h3>Official India resources</h3><ul>{result.official_resources.map(r => <li key={r.value}>{r.name}: {r.value.startsWith('http') ? <a href={r.value} target="_blank" rel="noreferrer">{r.value}</a> : <a href={`tel:${r.value}`}>{r.value}</a>}</li>)}</ul><p className="muted">{result.disclaimer}</p></div>}</section>
}

function App() {
  const [tab, setTab] = useState<Tab>('Overview')
  return <div className="app"><aside><div className="brand"><span className="shield">◆</span> SHIELDX <b>AI</b></div><p className="tagline">TRUST BEFORE YOU PAY</p><nav aria-label="Main navigation">{tabs.map(x => <button key={x} className={x === tab ? 'active' : ''} onClick={() => setTab(x)}>{x}</button>)}</nav><div className="asidefoot">Practical scam awareness<br/>and incident response</div></aside><main>{tab === 'Overview' ? <section><div className="eyebrow">DIGITAL SAFETY WORKSPACE</div><h1>Make a safer next move.</h1><p className="lead">Inspect suspicious content, understand a possible scam journey, check a payment QR, or get clear recovery steps.</p><div className="cards">{tabs.slice(1).map((x, i) => <button className="card" key={x} onClick={() => setTab(x)}><span className="cardnum">0{i + 1}</span><h2>{x}</h2><p>{['Review suspicious messages, emails, and URL text with AI.', 'Connect related messages using evidence from the text.', 'Decode a payment QR and inspect its encoded fields.', 'Get scenario-specific steps and official India resources.'][i]}</p><span className="arrow">Open →</span></button>)}</div><div className="note"><strong>Know the limit.</strong> SHIELDX AI cannot verify a sender, beneficiary, or transaction. Never enter a password, OTP, UPI PIN, or CVV here.</div></section> : tab === 'Scam Scanner' ? <Scanner/> : tab === 'Scam Journey' ? <JourneyView/> : tab === 'UPI & QR Guardian' ? <QrView/> : <EmergencyView/>}</main></div>
}

createRoot(document.getElementById('root')!).render(<App />)
