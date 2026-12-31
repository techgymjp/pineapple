// 葉を切る → 皮をむく → 彫ってはがす → 渦と数、と、ちぎる実を最後まで進める： node tools/check-stages.mjs <実の番号|pluck> [画像の保存先]
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname } from 'node:path'; import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }, who = process.argv[2] || '0', out = process.argv[3];
const srv = http.createServer(async (q, r) => { try { let p = q.url; if (p.endsWith('/')) p += 'index.html'; r.setHeader('content-type', types[extname(p)] || 'text/plain'); r.end(await readFile('.' + p)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ja' }); p.on('pageerror', e => { console.log('ERROR', e.message); process.exitCode = 1; });
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForSelector('#start:enabled', { timeout: 60000 });
const shot = async n => { if (out) await p.screenshot({ path: `${out}/${who}-${n}.png` }); }, S = () => p.evaluate(() => __pine.s);
await p.evaluate(who => { // 1コマ1/60秒で進める。描くのは最後の1コマだけ
  const c = document.getElementById('stage'), P = __pine, R = P.gl.render.bind(P.gl), quiet = v => { P.gl.render = v ? () => {} : R; };
  window.F = (k, x, y) => c.dispatchEvent(new PointerEvent(k, { pointerId: 7, clientX: x, clientY: y, bubbles: true }));
  window.T = n => { quiet(true); for (let i = 1; i < n; i++) P.tick(1 / 60); quiet(false); P.tick(1 / 60); };
  window.Q = n => { quiet(true); for (let i = 0; i < n; i++) P.tick(1 / 60); quiet(false); };
  window.drag = (x, y, X, Y, n) => { F('pointerdown', x, y); quiet(true); for (let i = 1; i <= n; i++) { F('pointermove', x + (X - x) * i / n, y + (Y - y) * i / n); P.tick(1 / 60); } quiet(false); F('pointerup', X, Y); };
  document.getElementById(who === 'pluck' ? 'pluck' : 'start').click(); if (who !== 'pluck') P.load(+who, false); T(2); const g = document.getElementById('optGuide'); g.value = 'on'; g.dispatchEvent(new Event('change')); }, who); // 道は光らせたまま
await shot('start');
if (who === 'pluck') {
  for (let i = 0; i < 9 && (await S()).left; i++) await p.evaluate(() => { for (let i = 0; i < 9 && __pine.s.left; i++) { T(40); const e = __pine.eyes.filter(e => e.state === 0).map(e => __pine.eyeAt(e.n)).sort((a, b) => b.front - a.front)[0]; drag(e.x, e.y, e.x + (i % 2 ? 90 : -90), 660, 14); } });
  await shot('plucked');
} else {
  await p.evaluate(() => { drag(90, 190, 260, 195, 14); T(30); drag(90, 560, 260, 560, 14); T(30); }); assert.equal((await S()).phase, 'skin'); await shot('cut');
  let n = 0; for (; n < 30 && (await S()).phase === 'skin'; n++) { await p.evaluate(() => { drag(195, 205, 195, 625, 40); T(45); }); if (n === 3) await shot('skin'); }
  const s = await S(); console.log(who, s.kind, '皮をむく回数', n, '残った実', s.percent); assert.equal(s.phase, 'carve'); assert.ok(n < 16); assert.ok(s.percent >= 98);
  // いちばんゆるい道を全部、目のとおりに彫り、端を引いてはがす
  const r = await p.evaluate(() => { const P = __pine, f = P.families[0]; let bad = 0;
    for (let l = 0; l < f.k && P.s.left; l++) { const L = P.lineOf(l, f.k); P.turnTo(-P.eyes[l].theta); Q(2); const a = P.eyeAt(l); let x = a.x, y = a.y; F('pointerdown', x, y); Q(1);
      { const e = P.eyes[l], q = P.eyeAt(l + f.k), d = Math.hypot(q.x - x, q.y - y); for (let i = 0; i < 5; i++) { x += (q.x - a.x) / d * 5; y += (q.y - a.y) / d * 5; F('pointermove', x, y); Q(1); } }
      for (let i = 0; i < 700 && P.s.mode === 'carve'; i++) { const q = P.ahead(.07), s = P.s, dx = q.x - s.bx, dy = q.y - s.by, d = Math.hypot(dx, dy) || 1, t = Math.min(5, d); x += dx / d * t; y += dy / d * t; F('pointermove', x, y); Q(1); }
      for (let i = 0; i < 20; i++) { x += 8; y += 6; F('pointermove', x, y); Q(1); } for (let i = 0; i < 300 && P.s.busy; i++) Q(1); F('pointerup', x, y); Q(10); bad += L.filter(n => P.eyes[n].state !== 2).length; }
    return bad; }); await shot('carved');
  const e = await S(); console.log(who, e.kind, '取り残し', r, '残り', e.left, 'いちばん長い鎖', e.best, '残った実', e.percent); assert.ok(e.left <= e.k);
}
const s = await S(); if (s.left) await p.click('#done');
await p.evaluate(() => T(420)); await shot('open'); await p.evaluate(() => T(330)); await p.waitForSelector('#result:not([hidden])', { timeout: 5000 });
const e = await S(); console.log(who, await p.innerText('#count'), '|', (await p.innerText('#result')).replace(/\s+/g, ' ')); assert.ok((await p.innerText('#count')).startsWith(String(e.k))); await p.waitForTimeout(500); await shot('result');
await b.close(); srv.close();
