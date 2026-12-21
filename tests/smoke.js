import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'node:http'
import { readFile, readdir } from 'node:fs/promises'
import { extname } from 'node:path'
import { once } from 'node:events'
import { build } from '../scripts/build.js'
import { photos } from '../js/content.js'

const dir = await build()
const files = new Set((await readdir(dir, { recursive: true })).map(path => path.replaceAll('\\', '/')))
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
  '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' }
const server = createServer(async (req, res) => {
  const file = req.url.split('?')[0].slice(1) || 'index.html'
  const type = types[extname(file)]
  if (!files.has(file) || !type) return res.writeHead(404).end()
  res.writeHead(200, { 'Content-Type': type })
  res.end(await readFile(new URL(file, dir)))
})

const errors = []
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = `http://127.0.0.1:${server.address().port}/`

async function pageFor(width) {
  const page = await browser.newPage({
    viewport: { width, height: width > 800 ? 900 : 844 },
    reducedMotion: width < 500 ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(6000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', event => {
    if (event.type() === 'error') errors.push(event.text())
  })
  return page
}

async function fits(page) {
  await page.evaluate(() => document.fonts.ready)
  const overflow = await page.evaluate(() =>
    [...document.querySelectorAll('html, dialog[open], h1, #sceneTitle, .print, #letter')]
      .filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.tagName + node.id))
  assert.deepEqual(overflow, [], 'Overflow ' + page.viewportSize().width + ' ' + overflow)
}

async function recipient(page) {
  await page.goto(base + '?name=Penerima&age=25&title=Jalan+Pagi')
  assert.equal(await page.textContent('#to'), 'Untuk Penerima,')
  assert.equal(await page.isVisible('#create'), false)
  await fits(page)
  await page.click('header .sound')
  await page.waitForSelector('header [aria-pressed=true]')
  assert.equal(await page.evaluate(() => document.querySelector('audio').paused), false)
  await page.click('#start')
  await page.click('#viewer .sound')
  assert.ok(await page.evaluate(() => document.querySelector('audio').paused))
  await page.click('#toggle')
  assert.equal(await page.getAttribute('#toggle', 'aria-label'), 'Putar')
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.textContent('#sceneTitle'), photos[1].title)
  await page.keyboard.press('ArrowLeft')
  assert.equal(await page.textContent('#position'), '1 / 6')
  await page.keyboard.press('Escape')
  await page.click('#browse')
  await page.click('#right')
  await page.waitForFunction(() => document.querySelector('#strip').scrollLeft > 1)
  for (const i of [4, 5]) {
    await page.locator('#strip button').nth(i).click()
    assert.equal(await page.textContent('#sceneTitle'), photos[i].title)
    assert.equal(await page.getAttribute('#frame img', 'src'), photos[i].src)
    if (i === 4) await page.click('#exit')
  }
  await page.click('#next')
  assert.match(await page.textContent('#greeting'), /25, Penerima/)
  await fits(page)
  await page.click('#replay')
  assert.equal(await page.textContent('#position'), '1 / 6')
  assert.equal(await page.getAttribute('#toggle', 'aria-label'), 'Jeda')
  await page.click('#skip')
  await page.click('#return')
  assert.equal(await page.isVisible('#viewer'), false)
}

async function creator(page) {
  await page.goto(base)
  await page.click('#create')
  await fits(page)
  await page.fill('[name=name]', 'Tamu A & Tamu B')
  await page.fill('[name=letter]', 'Sampai jumpa! ❤')
  await page.locator('summary').first().click()
  await page.locator('.later').first().click()
  await page.click('details[open] .remove')
  await page.click('#add')
  await page.selectOption('details:last-child select', 'url')
  await page.fill('details:last-child .url', 'http://invalid.test')
  await page.fill('details:last-child .captionInput', 'Kamera lama')
  assert.equal(await page.evaluate(() => document.querySelector('form').checkValidity()), false)
  await page.selectOption('details:last-child select', 'pantai')
  await page.fill('details:last-child .captionInput', 'Pulang')
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => { throw new DOMException('denied', 'NotAllowedError') }
  })
  await page.click('[type=submit]')
  await page.waitForSelector('#fallback input')
  const link = await page.inputValue('#fallback input')
  assert.ok(link.startsWith(base + '#album='))
  await page.evaluate(() => {
    navigator.clipboard.writeText = async value => { window.copied = value }
  })
  await page.click('[type=submit]')
  await page.waitForFunction(() => document.querySelector('#feedback').textContent.includes('tersalin'))
  assert.equal(await page.evaluate(() => window.copied), link)
  const [preview] = await Promise.all([page.context().waitForEvent('page'), page.click('#preview')])
  await preview.waitForSelector('#cover img')
  assert.equal(preview.url(), link)
  await preview.close()
  await page.goto(link)
  await page.waitForFunction(() => document.querySelector('#to').textContent === 'Untuk Tamu A & Tamu B,')
  assert.equal(await page.textContent('#to'), 'Untuk Tamu A & Tamu B,')
  assert.equal(await page.textContent('#cover .caption'), photos[1].title)
  await page.click('#browse')
  assert.equal(page.url(), link)
  await page.locator('#strip button').last().click()
  assert.equal(await page.textContent('#sceneTitle'), 'Pulang')
  await page.click('#next')
  assert.equal(await page.textContent('#message'), 'Sampai jumpa! ❤')
  await fits(page)
}

async function timing(page) {
  await page.clock.install()
  await page.goto(base)
  await page.click('#start')
  await page.clock.fastForward(4000)
  await page.click('#toggle')
  await page.clock.fastForward(15000)
  assert.equal(await page.textContent('#position'), '1 / 6')
  await page.click('#toggle')
  await page.clock.fastForward(3500)
  assert.equal(await page.textContent('#position'), '2 / 6')
  await page.click('#exit')
  await page.clock.fastForward(10000)
  assert.equal(await page.isVisible('#viewer'), false)
  await page.click('#start')
  for (let i = 1; i <= photos.length; i++) {
    assert.equal(await page.textContent('#position'), i + ' / 6')
    await page.clock.fastForward(15000)
  }
  assert.equal(await page.isVisible('#letter'), true)
}

async function failures(page) {
  await page.route('**/pantai.webp', route => route.fulfill({ body: 'bad', contentType: 'image/webp' }))
  await page.route('**/*.mp3', route => route.fulfill({ body: 'bad', contentType: 'audio/mpeg' }))
  await page.goto(base + '?age=-999&name=%3Cb%3Ex%3C/b%3E&title=' + 'A'.repeat(160))
  await page.waitForSelector('#cover .missing')
  assert.equal(await page.textContent('#to'), 'Untuk <b>x</b>,')
  assert.equal(await page.locator('#to b').count(), 0)
  await fits(page)
  await page.click('header .sound')
  await page.waitForSelector('header [aria-label="Coba musik lagi"]')
  await page.click('#cover')
  await page.waitForSelector('#frame .missing')
  await page.click('#next')
  await page.waitForSelector('#frame img')
  await page.click('#skip')
  assert.doesNotMatch(await page.textContent('#greeting'), /-999/)
  await page.goto(base + '?broken#album=%')
  await page.waitForSelector('#notice')
  await page.goto(base + '?buat')
  await page.waitForSelector('#editor[open]')
  await fits(page)
}

try {
  for (const width of [1440, 390]) {
    const page = await pageFor(width)
    await recipient(page)
    await creator(page)
    await page.close()
    process.stdout.write(`OK ${width}px · penerima, pemutar, musik, editor, pratinjau, salin\n`)
  }
  const tablet = await pageFor(768)
  await timing(tablet)
  await tablet.close()
  process.stdout.write('OK 768px · jeda, sisa waktu, keluar, finale otomatis\n')
  const page = await pageFor(320)
  await failures(page)
  await page.close()
  assert.deepEqual(errors, [])
  process.stdout.write('OK 320px · media rusak, parameter invalid, tanpa error JS/konsol\n')
} finally {
  await browser.close()
  server.close()
}
