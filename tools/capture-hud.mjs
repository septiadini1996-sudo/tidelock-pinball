// Capture the HUD-variant comparison frames (Cio's 8-point spec):
// both variants x the four spec moments (multiball, furnace
// jackpot, furnace-order mode, manifest/result), three captures
// each with identical PNG bytes required, JPEGs into report/ at
// full size plus 1024- and 512-wide judge-eye copies. The dossier
// screenshots/ folder is never touched by this tool.
//
// Run: node tools/capture-hud.mjs

import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  fileURLToPath,
} from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;
const PORT_HTTP = 8900 + 17;
const PORT_CDP = 9200 + 37;
const SIZE_LIMIT = 250 * 1024;
const TMP = '/tmp/tidelock-hud-cap';
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
const sha = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 12);

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} exited ${code}: ${err.slice(-400)}`))));
  });
}

async function waitHttp(url, tries = 60) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error(`no answer from ${url}`);
}

async function jpegEncode(pngPath, outPath, scale) {
  for (const q of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) {
    const args = ['-y', '-loglevel', 'error', '-i', pngPath];
    if (scale) args.push('-vf', `scale=${scale}:-2`);
    args.push('-q:v', `${q}`, outPath);
    await run('ffmpeg', args);
    if (fs.statSync(outPath).size <= SIZE_LIMIT) break;
  }
  return fs.statSync(outPath).size;
}

async function main() {
  const server = spawn('node', ['serve.ts', '--port', `${PORT_HTTP}`], { cwd: ROOT, stdio: 'ignore' });
  const chrome = spawn(CHROME, [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    `--remote-debugging-port=${PORT_CDP}`,
    '--user-data-dir=/tmp/tidelock-hud-profile',
    '--window-size=1280,720',
    '--force-device-scale-factor=1',
    '--hide-scrollbars',
    '--mute-audio',
    '--enable-unsafe-swiftshader',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    'about:blank',
  ], { stdio: 'ignore' });
  try {
    await waitHttp(`http://127.0.0.1:${PORT_HTTP}/index.html`);
    const version = await (await waitHttp(`http://127.0.0.1:${PORT_CDP}/json/version`)).json();
    const ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((res, rej) => {
      ws.addEventListener('open', res, { once: true });
      ws.addEventListener('error', rej, { once: true });
    });
    let nextId = 1;
    const pending = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
    const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
      const id = nextId;
      nextId += 1;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const page = (method, params) => send(method, params, sessionId);
    await page('Page.enable');
    await page('Runtime.enable');

    const moments = [
      ['1-multiball', 'mb'],
      ['2-jackpot', 'jp'],
      ['3-order', 'order'],
      ['4-result', 'result'],
    ];
    // Variant D's first frame is the repaired cover itself
    // (Cio's flipper/drain/ball critique), then jackpot, order
    // and the slim manifest.
    const momentsD = [
      ['1-cover', 'cover'],
      ['2-jackpot', 'jp'],
      ['3-order', 'order'],
      ['4-result', 'result'],
    ];
    const jobs = [];
    const variants = process.argv.slice(2).length ? process.argv.slice(2) : ['A', 'B', 'C'];
    for (const variant of variants) {
      if (variant === 'I4') {
        // Variant I.4: H cover/order, the Last Ferry boarding
        // frame replacing the jackpot frame, sailed manifest.
        const i4Jobs = [
          { file: 'vI4-1-cover.jpg', query: '?shot=cover&seed=7&hud=H' },
          { file: 'vI4-2-lastferry.jpg', query: '?scene=lastferry&seed=7&hud=H' },
          { file: 'vI4-3-order.jpg', query: '?shot=order&seed=7&hud=H' },
          { file: 'vI4-4-result.jpg', query: '?scene=lastferry-result&seed=7&hud=H' },
        ];
        jobs.push(...i4Jobs);
        continue;
      }
      for (const [label, shot] of (variant === 'D' || variant === 'E' || variant === 'F' || variant === 'G' || variant === 'H') ? momentsD : moments) {
        jobs.push({ file: `v${variant}-${label}.jpg`, query: `?shot=${shot}&seed=7&hud=${variant}` });
      }
    }

    for (const job of jobs) {
      const url = `http://127.0.0.1:${PORT_HTTP}/index.html${job.query}`;
      const hashes = [];
      let png = null;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        await page('Page.navigate', { url });
        let ready = false;
        for (let i = 0; i < 150 && !ready; i += 1) {
          const res = await page('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
          ready = res.result && res.result.value === true;
          if (!ready) await sleep(200);
        }
        if (!ready) throw new Error(`${job.file}: __shotReady never set`);
        await sleep(120);
        const shot = await page('Page.captureScreenshot', { format: 'png', fromSurface: true });
        png = Buffer.from(shot.data, 'base64');
        hashes.push(sha(png));
      }
      const deterministic = hashes.every((h) => h === hashes[0]);
      const pngPath = path.join(TMP, job.file.replace(/\.jpg$/, '.png'));
      fs.writeFileSync(pngPath, png);
      const base = job.file.replace(/\.jpg$/, '');
      const size = await jpegEncode(pngPath, path.join(ROOT, 'report', job.file));
      let scaled = '';
      for (const w of [1024, 512]) {
        const s = await jpegEncode(pngPath, path.join(ROOT, 'report', `${base}-${w}.jpg`), w);
        scaled += ` ${w}px=${s}B`;
      }
      console.log(`${job.file}: png ${png.length}B sha=${hashes.join('/')} deterministic=${deterministic} jpeg=${size}B${scaled}`);
      if (!deterministic) process.exitCode = 1;
      if (size > SIZE_LIMIT) process.exitCode = 1;
    }
  } finally {
    chrome.kill();
    server.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
