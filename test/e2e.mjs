// Runs the shared test set T1–T8 through the real UI in Chrome and saves screenshots.
// Usage: node test/e2e.mjs  (serves the folder on http://127.0.0.1:8765)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const OUT = join(ROOT, 'evidence', 'screenshots');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^\/+/, '');
  try {
    const body = await readFile(join(ROOT, path || 'index.html'));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path || '.html')] || 'text/plain' });
    res.end(body);
  } catch { res.writeHead(404); res.end('not found'); }
}).listen(8765, '127.0.0.1');

const CASES = [
  { id: 'T1', name: 'valid free interval', start: '15:00', duration: '60', blocked: false, expect: 'AVAILABLE' },
  { id: 'T2', name: 'overlap with existing booking', start: '10:30', duration: '60', blocked: false, expect: 'OVERLAP' },
  { id: 'T3', name: 'blocked room', start: '15:00', duration: '60', blocked: true, expect: 'ROOM_BLOCKED' },
  { id: 'T4', name: 'duration = 0', start: '15:00', duration: '0', blocked: false, expect: 'INVALID_DURATION' },
  { id: 'T5', name: 'duration = 121', start: '15:00', duration: '121', blocked: false, expect: 'INVALID_DURATION' },
  { id: 'T6', name: 'past start time', start: '08:00', duration: '30', blocked: false, expect: 'PAST_START' },
  { id: 'T7', name: 'adjacent non-overlapping interval', start: '11:00', duration: '120', blocked: false, expect: 'AVAILABLE' },
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const lines = [];
let passed = 0;

async function run(viewport, suffix) {
  const page = await browser.newPage({ viewport });
  const dialogs = [];
  const consoleErrors = [];
  page.on('dialog', (d) => { dialogs.push(d.message()); d.dismiss(); });
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  await page.goto('http://127.0.0.1:8765/index.html');
  const bookingsBefore = await page.locator('#bookings').innerText();

  for (const c of CASES) {
    await page.fill('#start', c.start);
    await page.fill('#duration', c.duration);
    await page.setChecked('#blocked', c.blocked);
    await page.click('#check');
    const reason = await page.locator('#result').getAttribute('data-reason');
    const message = await page.locator('#result-message').innerText();
    const ok = reason === c.expect;
    if (suffix === 'desktop') {
      if (ok) passed++;
      lines.push(`${c.id} | ${c.name} | input ${c.start} + ${c.duration} min${c.blocked ? ', blocked' : ''} | expected ${c.expect} | observed ${reason}: "${message}" | ${ok ? 'PASS' : 'FAIL'}`);
      await page.screenshot({ path: join(OUT, `${c.id}-${suffix}.png`), fullPage: true });
    }
  }
  if (suffix === 'narrow') {
    await page.screenshot({ path: join(OUT, `narrow-375px-T7.png`), fullPage: true });
  }

  const bookingsAfter = await page.locator('#bookings').innerText();
  const t8 = bookingsBefore === bookingsAfter;
  if (suffix === 'desktop') {
    if (t8) passed++;
    lines.push(`T8 | booking data unchanged after checks | bookings list before vs after 7 checks | expected identical | observed ${t8 ? 'identical' : 'CHANGED'} | ${t8 ? 'PASS' : 'FAIL'}`);
    lines.push(`Console errors: ${consoleErrors.length}; dialogs: ${dialogs.length}`);
  }
  await page.close();
}

await run({ width: 1280, height: 900 }, 'desktop');
await run({ width: 375, height: 812 }, 'narrow');

// Narrow layout check: no horizontal scroll at 375 px
const p = await browser.newPage({ viewport: { width: 375, height: 812 } });
await p.goto('http://127.0.0.1:8765/index.html?start=10:30&duration=60&check=1');
const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
lines.push(`Narrow screen 375 px: horizontal overflow = ${overflow}`);
await p.close();

lines.unshift(`UI tests passed: ${passed} / 8 (Chrome ${browser.version()}, ${new Date().toISOString()})`);
await writeFile(join(ROOT, 'evidence', 'logs', '03-e2e-ui-tests.txt'), lines.join('\n') + '\n');
console.log(lines.join('\n'));
await browser.close();
server.close();
process.exit(passed === 8 ? 0 : 1);
