import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const executablePath = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const base = process.env.SHIELDX_BASE_URL || 'http://127.0.0.1:5173'
const browser = await chromium.launch({ executablePath, headless: true })
const page = await browser.newPage({ acceptDownloads: true, viewport: { width: 1280, height: 800 } })

try {
  await page.goto(base)
  await page.getByRole('heading', { name: 'Make a safer next move.' }).waitFor()
  await page.getByRole('navigation').getByRole('button', { name: 'Scam Scanner' }).click()
  await page.route('**/api/v1/scam/analyze', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ category: 'phishing', risk_level: 'high', risk_score: null, summary: 'The message asks for payment.', warning_signs: [{ evidence: 'Send a fee', reason: 'Requests payment.' }], manipulation_tactics: ['urgency'], recommended_actions: ['Verify through an official channel.'], verification_limitations: ['Sender was not verified.'] }),
  }))
  await page.getByLabel('Text to analyze').fill('Send a fee today')
  await page.getByRole('button', { name: 'Analyze text' }).click()
  await page.getByText('The message asks for payment.').waitFor()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download incident summary' }).click()
  const download = await downloadPromise
  assert.equal(download.suggestedFilename(), 'shieldx-scan-summary.json')
  const report = JSON.parse(await readFile(await download.path(), 'utf8'))
  assert.equal(report.user_supplied_content, 'Send a fee today')
  assert.ok(report.analysis.verification_limitations.length)
  await page.getByRole('button', { name: 'Save category and risk on this device' }).click()
  await page.getByText('Local scan history').waitFor()
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('shieldx-scan-history-v1') || '[]')[0].category), 'phishing')
  await page.getByRole('button', { name: 'Clear local history' }).click()
  assert.equal(await page.evaluate(() => localStorage.getItem('shieldx-scan-history-v1')), null)

  await page.getByRole('navigation').getByRole('button', { name: 'Scam Journey' }).click()
  await page.getByRole('button', { name: 'Add message' }).click()
  await page.getByLabel('Message m1 text').fill('Hello')
  await page.getByLabel('Message m2 text').fill('Send money')
  await page.getByLabel('Message m3 text').fill('Act now')
  await page.getByRole('button', { name: 'Move m3 up' }).click()
  const ids = await page.locator('.message-item textarea').evaluateAll(elements => elements.map(el => el.getAttribute('aria-label')))
  assert.deepEqual(ids, ['Message m1 text', 'Message m3 text', 'Message m2 text'])
  let postedIds = []
  await page.route('**/api/v1/journey/analyze', async route => {
    postedIds = JSON.parse(route.request().postData() || '{}').messages.map(message => message.id)
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ summary: 'Possible progression', message_assessments: [{ message_id: 'm1', summary: 'Greeting', warning_evidence: [] }, { message_id: 'm3', summary: 'Urgency', warning_evidence: ['Act now'] }, { message_id: 'm2', summary: 'Payment request', warning_evidence: ['Send money'] }], stages: [{ stage: 'urgency or fear', message_ids: ['m3'], evidence: 'Act now', explanation: 'Asks for immediate action.' }], limitations: ['Sender not verified.'] }) })
  })
  await page.getByRole('button', { name: 'Analyze journey' }).click()
  await page.getByRole('heading', { name: 'Possible progression' }).waitFor()
  assert.deepEqual(postedIds, ['m1', 'm3', 'm2'])

  await page.getByRole('navigation').getByRole('button', { name: 'UPI & QR Guardian' }).click()
  await page.route('**/api/v1/upi/analyze', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ decoded: 'https://example.com', payload_type: 'unsupported', upi_fields: null, payment_direction_explanation: 'This is not a supported UPI payment code.', warnings: ['Never share a PIN.'], limitations: ['No beneficiary verified.'] }) }))
  await page.locator('input[type=file]').setInputFiles({ name: 'qr.png', mimeType: 'image/png', buffer: Buffer.from('synthetic-test-image') })
  await page.getByRole('button', { name: 'Inspect QR' }).click()
  await page.getByText('https://example.com').waitFor()

  await page.getByRole('navigation').getByRole('button', { name: 'Emergency Help' }).click()
  await page.route('**/api/v1/emergency/assess', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ actions: ['Contact your bank.'], official_resources: [{ name: 'Helpline', value: '1930' }], disclaimer: 'No recovery guarantee.' }) }))
  await page.getByRole('button', { name: 'Show next steps' }).click()
  await page.getByText('Contact your bank.').waitFor()

  await page.setViewportSize({ width: 390, height: 844 })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true)
  console.log('Browser smoke passed: navigation, scan, report, history, journey, QR, emergency, mobile width')
} finally {
  await browser.close()
}
