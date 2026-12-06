import React, { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import './features.css'

const API = import.meta.env.VITE_API_BASE_URL || ''
type Tab = 'Overview' | 'Scam Scanner' | 'Scam Journey' | 'UPI & QR Guardian' | 'Emergency Help'
const tabs: Tab[] = ['Overview', 'Scam Scanner', 'Scam Journey', 'UPI & QR Guardian', 'Emergency Help']
type WarningSign = { evidence: string; reason: string }
type Scan = { category: string; risk_level: string; risk_score?: number | null; summary: string; warning_signs: WarningSign[]; manipulation_tactics: string[]; recommended_actions: string[]; verification_limitations: string[] }
type Message = { id: string; content: string }
type Stage = { stage: string; message_ids: string[]; evidence: string; explanation: string }
type Journey = { summary: string; message_assessments: { message_id: string; summary: string; warning_evidence: string[] }[]; stages: Stage[]; limitations: string[] }
type Upi = { decoded: string; payload_type: string; upi_fields: Record<string, string> | null; payment_direction_explanation: string; warnings: string[]; limitations: string[] }
type Emergency = { actions: string[]; official_resources: { name: string; value: string }[]; disclaimer: string }
type SavedScan = { id: number; date: string; category: string; risk_level: string }
const HISTORY_KEY = 'shieldx-scan-history-v1'

async function post<T>(path: string, body: object | FormData): Promise<T> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 35000)
  try {
    let response: Response
    try {
      response = await fetch(`${API}${path}`, {
        method: 'POST',
        headers: body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
        body: body instanceof FormData ? body : JSON.stringify(body),
        signal: controller.signal,
      })
    } catch {
      if (controller.signal.aborted) throw new Error('The request timed out. Please try again.')
      throw new Error('Cannot reach the service. Check your connection and try again.')
    }
    let data: unknown
    try { data = await response.json() } catch {
      if (response.status === 429) throw new Error('Too many requests. Please wait a minute and try again.')
      if (response.status === 413) throw new Error('The upload or request is too large.')
      if (!response.ok) throw new Error('The service is unavailable. Please try again later.')
      throw new Error('The service returned an unreadable response.')
    }
    if (!response.ok) {
      const payload = data as { error?: { message?: string } }
      throw new Error(payload?.error?.message || 'The request could not be completed.')
    }
    return data as T
  } finally { clearTimeout(timeout) }
}

function downloadReport(name: string, report: object) {
  const blob = new Blob([JSON.stringify({ report_created_at: new Date().toISOString(), ...report }, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

function Notice({ error }: { error: string }) { return error ? <div className="error" role="alert">{error}</div> : null }
function List({ items }: { items: string[] }) { return <ul>{items.map((item, i) => <li key={i}>{item}</li>)}</ul> }
function ReportButton({ name, report }: { name: string; report: object }) { return <button type="button" className="secondary report-button" onClick={() => downloadReport(name, report)}>Download incident summary</button> }

function Scanner() {
  const [content, setContent] = useState('')
  const [kind, setKind] = useState('message')
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<Scan | null>(null)
  const [error, setError] = useState('')
  const [ocrNote, setOcrNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [history, setHistory] = useState<SavedScan[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]')
      return Array.isArray(saved) ? saved.filter(item => typeof item.id === 'number' && typeof item.category === 'string' && typeof item.risk_level === 'string' && typeof item.date === 'string').slice(0, 5) : []
    } catch { return [] }
  })

  function saveHistory() {
    if (!result) return
    const next = [{ id: Date.now(), date: new Date().toLocaleString(), category: result.category, risk_level: result.risk_level }, ...history].slice(0, 5)
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); setHistory(next) }
    catch { setError('Could not save local history in this browser.') }
  }
  function clearHistory() {
    try { localStorage.removeItem(HISTORY_KEY); setHistory([]) }
    catch { setError('Could not clear local history in this browser.') }
  }

  async function extractText() {
    setError(''); setOcrNote('')
    if (!file) { setError('Select a screenshot first.'); return }
    setExtracting(true)
    const form = new FormData(); form.append('file', file)
    try {
      const extracted = await post<{ content: string; limitations: string[] }>('/api/v1/scam/extract-text', form)
      setContent(extracted.content)
      setResult(null)
      setOcrNote(extracted.limitations.join(' '))
    } catch (e) { setError((e as Error).message) } finally { setExtracting(false) }
  }

  async function analyze(e: React.FormEvent) {
    e.preventDefault(); setError(''); setResult(null)
    if (!content.trim()) { setError('Paste text or extract it from a screenshot first.'); return }
    setLoading(true)
    try { setResult(await post('/api/v1/scam/analyze', { content, content_type: kind })) }
    catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }

  return <section>
    <h1>AI Scam Scanner</h1>
    <p className="lead">Examine a suspicious message, email, URL, or screenshot before you respond. Analysis does not verify the sender or destination.</p>
    <form onSubmit={analyze}>
      <label>Content type<select value={kind} onChange={e => { setKind(e.target.value); setResult(null) }}><option value="message">Message / SMS / WhatsApp</option><option value="email">Email</option><option value="url">URL text</option></select></label>
      <label>Optional screenshot (PNG, JPEG, or WebP; up to 3 MB)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => setFile(e.target.files?.[0] || null)}/></label>
      <button type="button" className="secondary" disabled={extracting || loading} onClick={extractText}>{extracting ? 'Extracting…' : 'Extract screenshot text'}</button>
      {ocrNote && <p className="inline-note" role="status">{ocrNote}</p>}
      <label className="text-label">Text to analyze<textarea value={content} maxLength={8000} onChange={e => { setContent(e.target.value); setResult(null) }} placeholder="Paste or review extracted text. Do not include passwords, OTPs or PINs." rows={8}/></label>
      <div className="formfoot"><span>{content.length}/8000 characters</span><button disabled={loading || extracting}>{loading ? 'Analyzing…' : 'Analyze text'}</button></div>
    </form>
    <Notice error={error}/>
    {result && <div className="result" aria-live="polite">
      <div className="badge">{result.risk_level} risk</div><h2>{result.category}</h2><p>{result.summary}</p>
      <h3>Warning signs</h3>{result.warning_signs.length ? <ul>{result.warning_signs.map((sign, i) => <li key={i}><strong>“{sign.evidence}”</strong> — {sign.reason}</li>)}</ul> : <p>No specific warning signs identified.</p>}
      <h3>Possible tactics</h3><List items={result.manipulation_tactics}/>
      <h3>Recommended actions</h3><List items={result.recommended_actions}/>
      <h3>Verification limits</h3><List items={result.verification_limitations}/>
      <ReportButton name="shieldx-scan-summary.json" report={{ kind: 'scam_scan', user_supplied_content: content, content_type: kind, analysis: result, note: 'This is an AI assessment, not verified sender or transaction information.' }}/>
      <p className="muted">The downloaded file includes the text you submitted. Keep it private.</p>
      <button type="button" className="secondary" onClick={saveHistory}>Save category and risk on this device</button>
    </div>}
    {history.length > 0 && <div className="result"><h2>Local scan history</h2><p className="muted">Only category, risk, and time are saved in this browser. Message text is never saved here.</p><ul>{history.map(item => <li key={item.id}>{item.date}: {item.category} — {item.risk_level} risk</li>)}</ul><button type="button" className="secondary" onClick={clearHistory}>Clear local history</button></div>}
  </section>
}

function JourneyView() {
  const [messages, setMessages] = useState<Message[]>([{ id: 'm1', content: '' }, { id: 'm2', content: '' }])
  const nextId = useRef(3)
  const [result, setResult] = useState<Journey | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function update(id: string, content: string) { setResult(null); setMessages(items => items.map(item => item.id === id ? { ...item, content } : item)) }
  function move(index: number, direction: number) {
    setResult(null)
    setMessages(items => { const copy = [...items]; [copy[index], copy[index + direction]] = [copy[index + direction], copy[index]]; return copy })
  }
  function remove(id: string) { setResult(null); setMessages(items => items.filter(item => item.id !== id)) }
  async function analyze(e: React.FormEvent) {
    e.preventDefault(); setError(''); setResult(null)
    if (messages.some(message => !message.content.trim())) { setError('Enter text for every message.'); return }
    if (messages.reduce((sum, message) => sum + message.content.length, 0) > 15000) { setError('Use at most 15,000 characters across all messages.'); return }
    setLoading(true)
    try { setResult(await post('/api/v1/journey/analyze', { messages })) }
    catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }

  return <section>
    <h1>Scam Journey</h1><p className="lead">Add 2–10 related messages in the order you received them. Reorder them as needed; IDs stay with their messages. Stages are possible patterns supported by text evidence.</p>
    <form onSubmit={analyze}>
      {messages.map((message, index) => <div className="message-item" key={message.id}>
        <div className="message-heading"><strong>Message {index + 1} <span className="muted">({message.id})</span></strong><div className="message-controls"><button type="button" className="secondary small" aria-label={`Move ${message.id} up`} disabled={index === 0 || loading} onClick={() => move(index, -1)}>↑</button><button type="button" className="secondary small" aria-label={`Move ${message.id} down`} disabled={index === messages.length - 1 || loading} onClick={() => move(index, 1)}>↓</button><button type="button" className="secondary small" disabled={messages.length <= 2 || loading} onClick={() => remove(message.id)}>Remove</button></div></div>
        <textarea aria-label={`Message ${message.id} text`} rows={4} maxLength={3000} value={message.content} onChange={e => update(message.id, e.target.value)} placeholder="Paste message text"/>
      </div>)}
      <div className="formfoot"><button type="button" className="secondary" disabled={messages.length >= 10 || loading} onClick={() => { setResult(null); setMessages(items => [...items, { id: `m${nextId.current++}`, content: '' }]) }}>Add message</button><button disabled={loading}>{loading ? 'Analyzing…' : 'Analyze journey'}</button></div>
    </form>
    <Notice error={error}/>
    {result && <div className="result" aria-live="polite">
      <h2>Possible progression</h2><p>{result.summary}</p><h3>Each message</h3>
      {result.message_assessments.map(assessment => <article className="stage" key={assessment.message_id}><div className="badge">{assessment.message_id}</div><p>{assessment.summary}</p>{assessment.warning_evidence.length > 0 && <p>Evidence: {assessment.warning_evidence.map(x => `“${x}”`).join(', ')}</p>}</article>)}
      <h3>Evidence-linked stages</h3>{result.stages.length ? result.stages.map((stage, i) => <article className="stage" key={i}><div className="badge">{stage.message_ids.join(', ')}</div><h3>{stage.stage}</h3><p><strong>“{stage.evidence}”</strong></p><p>{stage.explanation}</p></article>) : <p>No evidence-backed progression identified.</p>}
      <h3>Limits</h3><List items={result.limitations}/>
      <ReportButton name="shieldx-journey-summary.json" report={{ kind: 'scam_journey', user_supplied_order: messages, analysis: result, note: 'Message order is user supplied. Stages are AI inference; timestamps and sender identity are not verified.' }}/>
      <p className="muted">The downloaded file includes the messages you submitted. Keep it private.</p>
    </div>}
  </section>
}

function QrView() {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<Upi | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const names: Record<string, string> = { pa: 'Payee address', pn: 'Payee name', am: 'Amount', cu: 'Currency', tn: 'Note', tr: 'Transaction reference' }
  async function analyze(e: React.FormEvent) {
    e.preventDefault(); setError(''); setResult(null)
    if (!file) { setError('Select a QR image first.'); return }
    const form = new FormData(); form.append('file', file)
    setLoading(true)
    try { setResult(await post('/api/v1/upi/analyze', form)) }
    catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }
  return <section>
    <h1>UPI & QR Guardian</h1><p className="lead">Decode a QR image and inspect what it asks your payment app to do. Decoding cannot verify a payee.</p>
    <form onSubmit={analyze}><label>QR image (PNG, JPEG, or WebP; up to 3 MB)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { setFile(e.target.files?.[0] || null); setResult(null) }}/></label><div className="formfoot"><span>{file?.name || 'No file selected'}</span><button disabled={loading}>{loading ? 'Decoding…' : 'Inspect QR'}</button></div></form>
    <Notice error={error}/>
    {result && <div className="result" aria-live="polite"><div className="badge">{result.payload_type === 'upi_payment' ? 'UPI payment request' : 'Unsupported QR content'}</div><p>{result.payment_direction_explanation}</p>
      {result.upi_fields && <dl>{Object.entries(result.upi_fields).map(([key, value]) => <React.Fragment key={key}><dt>{names[key] || key}</dt><dd>{value}</dd></React.Fragment>)}</dl>}
      <h3>Decoded QR text</h3><code className="payload">{result.decoded}</code>
      <h3>Warnings</h3><List items={result.warnings}/><h3>Limits</h3><List items={result.limitations}/>
    </div>}
  </section>
}

const incidents = [['money_transferred', 'Money transferred'], ['credentials_shared', 'OTP or password shared'], ['link_clicked', 'Suspicious link clicked'], ['app_installed', 'Suspicious app installed'], ['remote_access', 'Remote access granted'], ['personal_info', 'Personal information shared'], ['unsure', 'Unsure what happened']]
function EmergencyView() {
  const [incident, setIncident] = useState('money_transferred')
  const [result, setResult] = useState<Emergency | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  async function assess(e: React.FormEvent) {
    e.preventDefault(); setError(''); setResult(null); setLoading(true)
    try { setResult(await post('/api/v1/emergency/assess', { incident_type: incident })) }
    catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }
  return <section><h1>Emergency Help</h1><p className="lead">Choose what happened to see practical next steps. If money may be at risk, act promptly through official channels.</p>
    <form onSubmit={assess}><label>What happened?<select value={incident} onChange={e => { setIncident(e.target.value); setResult(null) }}>{incidents.map(([id, name]) => <option value={id} key={id}>{name}</option>)}</select></label><div className="formfoot"><span>Guidance is based on your selection.</span><button disabled={loading}>{loading ? 'Loading…' : 'Show next steps'}</button></div></form>
    <Notice error={error}/>
    {result && <div className="result" aria-live="polite"><h2>What to do now</h2><ol>{result.actions.map((action, i) => <li key={i}>{action}</li>)}</ol><h3>Official India resources</h3><ul>{result.official_resources.map(resource => <li key={resource.value}>{resource.name}: {resource.value.startsWith('http') ? <a href={resource.value} target="_blank" rel="noreferrer">{resource.value}</a> : <a href={`tel:${resource.value}`}>{resource.value}</a>}</li>)}</ul><p className="muted">{result.disclaimer}</p></div>}
  </section>
}

function App() {
  const [tab, setTab] = useState<Tab>('Overview')
  return <div className="app"><aside><div className="brand"><span className="shield">◆</span> SHIELDX <b>AI</b></div><p className="tagline">TRUST BEFORE YOU PAY</p><nav aria-label="Main navigation">{tabs.map(item => <button key={item} className={item === tab ? 'active' : ''} onClick={() => setTab(item)}>{item}</button>)}</nav><div className="asidefoot">Practical scam awareness<br/>and incident response</div></aside><main>{tab === 'Overview' ? <section><div className="eyebrow">DIGITAL SAFETY WORKSPACE</div><h1>Make a safer next move.</h1><p className="lead">Inspect suspicious content, understand a possible scam journey, check a payment QR, or get clear recovery steps.</p><div className="cards">{tabs.slice(1).map((item, i) => <button className="card" key={item} onClick={() => setTab(item)}><span className="cardnum">0{i + 1}</span><h2>{item}</h2><p>{['Review suspicious messages, emails, URLs, and screenshots with AI.', 'Connect related messages using evidence from the text.', 'Decode a payment QR and inspect its encoded fields.', 'Get scenario-specific steps and official India resources.'][i]}</p><span className="arrow">Open →</span></button>)}</div><div className="note"><strong>Know the limit.</strong> SHIELDX AI cannot verify a sender, beneficiary, or transaction. Never enter a password, OTP, UPI PIN, or CVV here. Message content is not stored by this app; optional local history saves only category, risk, and time.</div></section> : tab === 'Scam Scanner' ? <Scanner/> : tab === 'Scam Journey' ? <JourneyView/> : tab === 'UPI & QR Guardian' ? <QrView/> : <EmergencyView/>}</main></div>
}

createRoot(document.getElementById('root')!).render(<App />)
