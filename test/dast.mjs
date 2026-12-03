// Safe manual-style runtime checks (DAST perspective) against the LOCAL app only.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  if (p.includes('..')) { res.writeHead(400); return res.end(); }
  try { res.end(await readFile(join(ROOT, p))); } catch { res.writeHead(404); res.end(); }
}).listen(8767, '127.0.0.1');

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const out = [];
const PAYLOADS = [
  '<img src=x onerror=alert(1)>',
  '"><script>alert(2)</script>',
  'javascript:alert(3)',
  "' OR 1=1 --",
];

for (const payload of PAYLOADS) {
  for (const via of ['form', 'url']) {
    const page = await browser.newPage();
    const dialogs = [];
    page.on('dialog', (d) => { dialogs.push(d.message()); d.dismiss(); });
    if (via === 'form') {
      await page.goto('http://127.0.0.1:8767/index.html');
      // Bypass maxlength on purpose, as an attacker would.
      await page.evaluate((v) => { document.getElementById('start').value = v; document.getElementById('duration').value = v; }, payload);
      await page.click('#check');
    } else {
      await page.goto('http://127.0.0.1:8767/index.html?start=' + encodeURIComponent(payload) + '&duration=60&check=1');
    }
    await page.waitForTimeout(300);
    const reason = await page.locator('#result').getAttribute('data-reason');
    const injected = await page.locator('#result img, #result script').count();
    const shown = await page.locator('#result-message').innerText();
    out.push(`${via.padEnd(4)} | payload ${JSON.stringify(payload)} | reasonCode ${reason} | injected elements ${injected} | dialogs ${dialogs.length} | message "${shown}"`);
    await page.close();
  }
}

// CSP present and inline script blocked
const page = await browser.newPage();
const cspErrors = [];
page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) cspErrors.push(m.text()); });
await page.goto('http://127.0.0.1:8767/index.html');
const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
const inlineRan = await page.evaluate(() => {
  window.__inline = false;
  const s = document.createElement('script');
  s.textContent = 'window.__inline = true';
  document.body.appendChild(s);
  return window.__inline;
});
out.push(`CSP meta: ${csp}`);
out.push(`Injected inline <script> executed: ${inlineRan} (CSP violations reported: ${cspErrors.length})`);
await page.close();

await browser.close();
server.close();
await writeFile(join(ROOT, 'evidence', 'logs', '05-security-dast.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
