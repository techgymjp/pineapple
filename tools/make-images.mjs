// OGP画像とアイコンを、本物の画面から作る： node tools/make-images.mjs
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { let p = q.url; if (p.endsWith('/')) p += 'index.html'; r.setHeader('content-type', types[extname(p)] || 'text/plain'); r.end(await readFile('.' + p)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, locale: 'ja' });
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForSelector('#start:enabled', { timeout: 60000 });
await p.evaluate(() => {
  document.getElementById('start').click();
  const P = __pine; P.load(0); const f = P.families[0];
  for (const line of [0, 5, 2, 7, 4]) for (const n of P.lineOf(line, 8)) {
    const e = P.eyes[n];
    for (let i = -8; i <= 8; i++) if ((n >= 8 || i >= 0) && (n + 8 < 150 || i <= 0)) P.groove.stamp(e.theta + f.dTheta * i / 16, e.y + f.dy * i / 16, .115, .14);
    P.groove.stamp(e.theta, e.y, .1, .157); e.state = 2; e.pos.set(0, -50, 0);
  }
  document.querySelector('#hud').style.display = document.querySelector('#hint').style.display = 'none';
  P.turnTo(-P.eyes[1].theta); P.stir(9);
});
await p.waitForTimeout(700);
const a = await p.evaluate(() => __pine.eyeAt(1)), c = await p.evaluate(() => __pine.eyeAt(9));
let x = a.x, y = a.y; await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(100);
const l = Math.hypot(c.x - x, c.y - y); for (let i = 0; i < 6; i++) { x += (c.x - a.x) / l * 5; y += (c.y - a.y) / l * 5; await p.mouse.move(x, y); }
for (let i = 0; i < 150; i++) { const q = await p.evaluate(() => __pine.s.mode === 'carve' ? { a: __pine.ahead(.16), s: __pine.s } : 0); if (!q) break; const dx = q.a.x - q.s.bx, dy = q.a.y - q.s.by, d = Math.hypot(dx, dy) || 1, k = Math.min(18, d); x += dx / d * k; y += dy / d * k; await p.mouse.move(x, y); await p.waitForTimeout(30); }
for (let i = 0; i < 10; i++) { x += 22; y += 12; await p.mouse.move(x, y); await p.waitForTimeout(30); }
for (let i = 0; i < 100 && (await p.evaluate(() => __pine.s.busy)); i++) await p.waitForTimeout(50);
await p.waitForTimeout(900); await p.screenshot({ path: 'assets/ogp.jpg', type: 'jpeg', quality: 88 });
await p.setViewportSize({ width: 180, height: 180 }); await p.setContent((await readFile('assets/icon.svg', 'utf8')).replace('<svg', '<style>body{margin:0}</style><svg width=180 height=180').replace('rx="14" fill="#0d', 'fill="#0d'));
await p.screenshot({ path: 'assets/icon-180.png' }); await b.close(); srv.close();
