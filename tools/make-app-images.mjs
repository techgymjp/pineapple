// アプリのアイコン、起動画面、ストア用の画像を、本物の画面から作る： node tools/make-app-images.mjs <icon|ja|en>
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile, mkdir } from 'node:fs/promises'; import { extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), part = process.argv[2];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { let p = q.url; if (p.endsWith('/')) p += 'index.html'; r.setHeader('content-type', types[extname(p)] || 'text/plain'); r.end(await readFile('.' + p)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), icon = part === 'icon';
const p = await b.newPage({ viewport: icon ? { width: 1000, height: 1000 } : { width: 360, height: 640 }, deviceScaleFactor: icon ? 2 : 3, hasTouch: !icon, isMobile: !icon, locale: icon ? 'ja' : part }); p.on('pageerror', e => console.log('ERROR', e.message));
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForSelector('#start:enabled', { timeout: 60000 });
await p.evaluate(() => { const c = document.getElementById('stage'), P = __pine, R = P.gl.render.bind(P.gl); const F = window.F = (k, x, y) => c.dispatchEvent(new PointerEvent(k, { pointerId: 7, clientX: x, clientY: y, bubbles: true }));
  window.T = n => { const was = P.gl.render; P.gl.render = () => {}; for (let i = 0; i < n; i++) P.tick(1 / 60); P.gl.render = was; }; // 描かずに進める
  window.chain = (n, k, stop = 9999) => { const first = P.lineOf(n % k, k).filter(n => P.eyes[n].state === 0)[0]; P.turnTo(-P.eyes[first].theta); T(2); const a = P.eyeAt(first), q = P.eyeAt(first + k), d = Math.hypot(q.x - a.x, q.y - a.y); let x = a.x, y = a.y; F('pointerdown', x, y); T(1);
    for (let i = 0; i < 5; i++) { x += (q.x - a.x) / d * 5; y += (q.y - a.y) / d * 5; F('pointermove', x, y); T(1); }
    for (let i = 0; i < Math.min(700, stop) && P.s.mode === 'carve'; i++) { const q = P.ahead(.07), s = P.s, dx = q.x - s.bx, dy = q.y - s.by, d = Math.hypot(dx, dy) || 1, t = Math.min(4, d); x += dx / d * t; y += dy / d * t; F('pointermove', x, y); T(1); }
    if (stop < 9999) return; for (let i = 0; i < 20; i++) { x += 8; y += 6; F('pointermove', x, y); T(1); } for (let i = 0; i < 300 && P.s.busy; i++) T(1); F('pointerup', x, y); T(10); }; });
if (icon) {
  // 葉をつけたまま、正面の皮を帯にむいて、らせんの溝を見せる
  await p.evaluate(() => { document.querySelectorAll('#hud,#hint').forEach(e => { e.style.visibility = 'hidden'; }); __pine.load(0, false); document.querySelectorAll('#title').forEach(e => e.remove()); const P = __pine, f = P.families[0]; P.turnTo(.35);
    for (const th of [-.42, -.2, 0, .2]) P.groove.skinStrip(th - .35, 1.45, -1.45, .2, 0, .02);
    for (const l of [1, 4, 6]) for (const n of P.lineOf(l, 8)) { const e = P.eyes[n]; for (let i = -10; i <= 10; i++) { const th = e.theta + f.dTheta * i / 20, y = e.y + f.dy * i / 20; if (P.groove.rindAt(th, y) < .3) P.groove.stamp(th, y, .115, .14); } if (P.groove.rindAt(e.theta, e.y) < .3) { P.groove.stamp(e.theta, e.y, .1, .157); e.state = 2; e.pos.set(0, -50, 0); } }
    const g = P.gl, R = g.render.bind(g); g.render = (s, c) => { if (c.isPerspectiveCamera && c.zoom === 1) { c.zoom = .8; c.setViewOffset(1000, 1000, 0, -170, 1000, 1000); // 葉の先まで入れる
      } R(s, c); };
    P.stir(9); T(90); }); await p.waitForTimeout(500); await p.screenshot({ path: 'assets/app/render.png' });
} else {
  const dir = `docs/store/play/${part === 'ja' ? 'ja-JP' : 'en-US'}`; await mkdir(dir, { recursive: true }); let n = 1; const still = v => p.evaluate(v => { const g = __pine.gl; g.keep ||= g.render; g.render = v ? () => {} : g.keep; }, v);
  await still(true);
  // 描かずに2秒進めてから（輪が出そろう）、1回だけ描いて撮る
  const shot = async () => { await still(true); await p.evaluate(() => __pine.stir(9)); await p.waitForTimeout(2000); await still(false); await p.evaluate(() => __pine.tick(1 / 60)); await still(true); await p.screenshot({ path: `${dir}/phone-${n++}.png` }); };
  await p.evaluate(() => { __pine.load(0, false); T(40); }); await shot(); // 皮つき
  await p.evaluate(() => { const d = (x, y, X, Y, n, up = true) => { F('pointerdown', x, y); for (let i = 1; i <= n; i++) { F('pointermove', x + (X - x) * i / n, y + (Y - y) * i / n); T(1); } if (up) F('pointerup', X, Y); T(30); }; d(80, 180, 240, 182, 14); d(80, 412, 240, 412, 14); const h = 640; window.d = d; });
  await p.evaluate(() => { const P = __pine; if (P.s.phase === 'top') throw new Error('まだ切れていない'); d(180, 150, 180, 470, 40); F('pointerdown', 180, 150); for (let i = 1; i <= 24; i++) { F('pointermove', 180, 150 + i * 8); T(1); } }); await shot(); await p.evaluate(() => F('pointerup', 180, 342));
  await p.evaluate(() => { __pine.load(0); chain(40, 8); T(150); });  await shot(); // 金の目
  await p.evaluate(() => { const s = __pine.s; chain(s.gold[0], s.goldK); T(6); }); await shot();
  await p.evaluate(() => { const P = __pine; P.load(0); const f = P.families[0]; for (let l = 0; l < 8; l++) for (const n of P.lineOf(l, 8)) { const e = P.eyes[n]; for (let q = -10; q <= 10; q++) P.groove.stamp(e.theta + f.dTheta * q / 20, e.y + f.dy * q / 20, .115, .14); } P.finishTest(8); });
  await still(true); await p.waitForTimeout(1100); for (let i = 0; i < 40 && !(await p.evaluate(() => document.getElementById('count').textContent.length > 3)); i++) await p.evaluate(() => { for (let i = 0; i < 20; i++) __pine.tick(1 / 60); });
  await still(false); await p.evaluate(() => __pine.tick(1 / 60)); await still(true); await p.screenshot({ path: `${dir}/phone-${n}.png` });
}
await b.close(); srv.close();
