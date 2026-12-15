// Screenshot a running wwwaiyan site with headless Chrome and report overflow and console errors.
// Usage:
//   node shot.mjs --url http://localhost:4173 [--out ./shots] [--theme dark|light] [--reduce]
//                 [--size desktop|mobile] [--stops '[0,"#services",2.5]']
// Stops: a number scrolls that many viewport heights; a string scrolls to that CSS selector.
// Env CHROME overrides the browser path. Needs Node 22+ (global WebSocket and fetch).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => {
    if (a.startsWith('--')) acc.push([a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]);
    return acc;
  }, []),
);
const url = args.url || 'http://localhost:4173/';
const out = args.out || './shots';
const theme = args.theme === 'light' ? 'light' : 'dark';
const size = args.size === 'mobile' ? 'mobile' : 'desktop';
const reduce = !!args.reduce;
const stops = JSON.parse(args.stops || '[0]');
const [W, H] = size === 'mobile' ? [390, 844] : [1440, 900];

const candidates = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);
const chrome = candidates.find((p) => existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME=/path/to/chrome');

mkdirSync(out, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'wys-shot-'));
const port = 9300 + Math.floor(Math.random() * 500);
const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Wait for Chrome to exit before deleting its profile, or the delete races with Chrome's last writes.
const done = (code) => {
  proc.once('exit', () => {
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* temp dir, the OS cleans it up */ }
    process.exit(code);
  });
  proc.kill();
};

let ws;
for (let i = 0; i < 60 && !ws; i++) {
  try {
    const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
    if (page) {
      ws = new WebSocket(page.webSocketDebuggerUrl);
      break;
    }
  } catch { /* browser still starting */ }
  await sleep(250);
}
if (!ws) { console.error('Could not connect to Chrome'); done(1); }
// Attach the open handler right away (or skip if already open), so the event can't be missed.
if (ws.readyState !== WebSocket.OPEN) await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
setTimeout(() => { console.error('Timed out'); done(1); }, 120000).unref();

let id = 0;
const pending = {};
const problems = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending[m.id]) { pending[m.id](m.result); delete pending[m.id]; return; }
  if (m.method === 'Runtime.exceptionThrown') problems.push('exception: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.push('console.error: ' + m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: size === 'mobile' });
if (reduce) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('theme','${theme}')}catch(e){}` });
await send('Page.navigate', { url });
await sleep(Number(process.env.WAIT || 3500));

// An empty #root means the app did not render (server down, blank page, crash): fail loudly, never report ok.
const rendered = await ev(`!!document.getElementById('root')?.childElementCount`);
if (!rendered) { console.log(`EMPTY PAGE: nothing rendered at ${url} (is the server running?)`); done(2); }
const sw = await ev('document.documentElement.scrollWidth');
const cw = await ev('document.documentElement.clientWidth');
console.log(`${size} ${theme}${reduce ? ' reduced-motion' : ''}: scrollWidth ${sw}, clientWidth ${cw} ${sw > cw ? 'OVERFLOW' : 'ok'}`);

for (const stop of stops) {
  const top = typeof stop === 'string'
    ? await ev(`(document.querySelector(${JSON.stringify(stop)})?.getBoundingClientRect().top ?? 0) + scrollY`)
    : stop * H;
  await ev(`window.scrollTo({ top: ${top}, behavior: 'instant' })`);
  await sleep(1200);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  const file = join(out, `${size}-${theme}${reduce ? '-reduce' : ''}-${String(stop).replace(/[^a-z0-9.]/gi, '') || 'top'}.png`);
  writeFileSync(file, Buffer.from(shot.data, 'base64'));
  console.log('saved', file);
}

if (problems.length) console.log('PROBLEMS:\n  ' + [...new Set(problems)].join('\n  '));
done(sw > cw || problems.some((p) => p.startsWith('exception')) ? 2 : 0);
