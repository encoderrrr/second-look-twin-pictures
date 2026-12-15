// shot.mjs — headless-Chromium driver for Second Look.
//   node shot.mjs shots   capture the four frozen ?shot= scenes
//   node shot.mjs play    scripted playtest through scene one
// Node standard library only; talks CDP to the local Chromium build.

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';

const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium-1252/chrome-linux/chrome';
const PORT = 9377;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function serveGame() {
  const root = new URL('./game/', import.meta.url).pathname;
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
  const server = createServer((req, res) => {
    const path = req.url.split('?')[0];
    const file = join(root, path === '/' ? 'index.html' : path);
    try {
      const body = readFileSync(file);
      res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(404); res.end('not found'); }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function launch() {
  const chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--disable-dev-shm-usage', '--user-data-dir=/tmp/second-look-chrome-profile',
    `--remote-debugging-port=${PORT}`, '--window-size=1280,760',
    '--force-device-scale-factor=1', '--autoplay-policy=no-user-gesture-required', 'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) return chrome;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error('chromium did not start');
}

async function connect() {
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = list.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.onmessage = (msg) => {
    const data = JSON.parse(msg.data);
    if (data.id && pending.has(data.id)) { pending.get(data.id)(data); pending.delete(data.id); }
    if (data.method === 'Runtime.exceptionThrown') {
      errors.push('exception: ' + JSON.stringify(data.params.exceptionDetails).slice(0, 300));
    }
    if (data.method === 'Runtime.consoleAPICalled' && data.params.type === 'error') {
      errors.push('console: ' + JSON.stringify(data.params.args).slice(0, 300));
    }
    if (data.method === 'Network.loadingFailed') {
      errors.push('network: ' + JSON.stringify(data.params).slice(0, 200));
    }
  };
  const send = (method, params = {}) => new Promise((resolve) => {
    const msgId = ++id;
    pending.set(msgId, resolve);
    ws.send(JSON.stringify({ id: msgId, method, params }));
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1280, height: 720, deviceScaleFactor: 1, mobile: false,
  });
  const evaluate = async (expression) => {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.result && res.result.exceptionDetails) {
      throw new Error('evaluate failed: ' + JSON.stringify(res.result.exceptionDetails).slice(0, 400));
    }
    return res.result.result.value;
  };
  const goto = async (url) => { await send('Page.navigate', { url }); await sleep(1200); };
  const key = async (keyName, code) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: keyName, code });
    await sleep(60);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: keyName, code });
  };
  const click = async (x, y) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  };
  const screenshot = async () => {
    const res = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 });
    return Buffer.from(res.result.data, 'base64');
  };
  return { send, evaluate, goto, key, click, screenshot, errors, close: () => ws.close() };
}

async function takeShots(base) {
  const page = await connect();
  mkdirSync(new URL('./screenshots/', import.meta.url).pathname, { recursive: true });
  const scenes = [
    ['harbour', '1-harbour-hunt.jpg'],
    ['glasshouse', '2-glasshouse-hint.jpg'],
    ['workshop', '3-workshop-hunt.jpg'],
    ['market', '4-night-market-hint.jpg'],
  ];
  for (const [scene, file] of scenes) {
    await page.goto(`${base}/?shot=${scene}`);
    const state = await page.evaluate(
      'window.__secondLook.state.screen + " scene " + window.__secondLook.state.sceneIndex'
      + ' + " found " + window.__secondLook.state.found.size'
      + ' + " left " + (7 - window.__secondLook.state.found.size)');
    const bytes = await page.screenshot();
    writeFileSync(new URL(`./screenshots/${file}`, import.meta.url).pathname, bytes);
    console.log(file, bytes.length, 'bytes, state', state);
  }
  console.log('errors:', page.errors.length ? page.errors : 'none');
  page.close();
}

async function playtest(base) {
  const page = await connect();
  const ev = page.evaluate;
  await page.goto(`${base}/`);
  console.log('menu screen:', await ev('window.__secondLook.state.screen'));
  await page.click(640, 593); // START THE HUNT
  await sleep(350);
  console.log('after start:', await ev('window.__secondLook.state.screen'),
    'scene:', await ev('window.__secondLook.state.sceneIndex'),
    'timeLeft:', await ev('Math.round(window.__secondLook.state.timeLeft)'));
  // Click the sail emblem difference on the left panel (240,244 local).
  await page.click(24 + 240, 116 + 244);
  await sleep(250);
  console.log('after true click: found', await ev('window.__secondLook.state.found.size'),
    'score', await ev('window.__secondLook.state.score'),
    'toast', await ev('window.__secondLook.state.toast'));
  // Click empty sky on the right panel: a mistake.
  const timeBefore = await ev('window.__secondLook.state.timeLeft');
  await page.click(660 + 40, 116 + 40);
  await sleep(250);
  console.log('after wrong click: mistakes', await ev('window.__secondLook.state.mistakes'),
    'time lost ~', Math.round(timeBefore - await ev('window.__secondLook.state.timeLeft')),
    'score', await ev('window.__secondLook.state.score'));
  // Hint with the H key.
  await page.key('h', 'KeyH');
  await sleep(250);
  console.log('after hint: hintsLeft', await ev('window.__secondLook.state.hintsLeft'),
    'hintSpot', await ev('window.__secondLook.state.hintSpotId'));
  // Keyboard reticle: arrows move it, Tab swaps panel.
  await page.key('ArrowRight', 'ArrowRight');
  await page.key('Tab', 'Tab');
  await sleep(150);
  console.log('reticle:', await ev('JSON.stringify(window.__secondLook.state.reticle)'));
  // Find the remaining six differences by clicking their spots.
  const spots = [
    [508, 210], [356, 84], [96, 252], [420, 392], [120, 386], [306, 430],
  ];
  for (const [x, y] of spots) {
    await page.click(24 + x, 116 + y);
    await sleep(180);
  }
  console.log('after all finds: screen', await ev('window.__secondLook.state.screen'),
    'found', await ev('window.__secondLook.state.found.size'),
    'score', await ev('window.__secondLook.state.score'),
    'stars', await ev('JSON.stringify(window.__secondLook.state.stars)'),
    'unlocked', await ev('window.__secondLook.state.unlocked'));
  // Next scene, then pause and resume.
  await page.click(640, 527); // NEXT SCENE
  await sleep(300);
  console.log('scene two:', await ev('window.__secondLook.state.screen'),
    await ev('window.__secondLook.state.sceneIndex'),
    'found reset', await ev('window.__secondLook.state.found.size'));
  await page.key('p', 'KeyP');
  await sleep(150);
  console.log('paused:', await ev('window.__secondLook.state.paused'));
  await page.key('p', 'KeyP');
  await sleep(150);
  console.log('resumed, paused:', await ev('window.__secondLook.state.paused'));
  console.log('errors:', page.errors.length ? page.errors : 'none');
  page.close();
}

const server = await serveGame();
const base = `http://127.0.0.1:${server.address().port}`;
const chrome = await launch();
try {
  if (process.argv[2] === 'play') await playtest(base);
  else await takeShots(base);
} finally {
  chrome.kill();
  server.close();
}
