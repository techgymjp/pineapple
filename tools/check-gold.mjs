// 金の目、点、タイムを確かめる： node tools/check-gold.mjs <画像の保存先>
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname } from 'node:path'; import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), out = process.argv[2];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { let p = q.url; if (p.endsWith('/')) p += 'index.html'; r.setHeader('content-type', types[extname(p)] || 'text/plain'); r.end(await readFile('.' + p)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ja' }); p.on('pageerror', e => { console.log('ERROR', e.message); process.exitCode = 1; });
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForSelector('#start:enabled', { timeout: 60000 });
const S = () => p.evaluate(() => __pine.s), shot = async n => out && p.screenshot({ path: `${out}/gold-${n}.png` });
await shot('title');
// 今日の1個は、何度始めても同じ実
await p.click('#daily'); const d1 = await p.evaluate(() => [__pine.s.kind, __pine.eyes[9].theta]); await shot('daily');
await p.click('#gear'); await p.click('#restart'); assert.deepEqual(await p.evaluate(() => [__pine.s.kind, __pine.eyes[9].theta]), d1);
await p.evaluate(() => { __pine.load(0); const c = document.getElementById('stage'), P = __pine, R = P.gl.render.bind(P.gl);
  const F = (k, x, y) => c.dispatchEvent(new PointerEvent(k, { pointerId: 7, clientX: x, clientY: y, bubbles: true }));
  window.T = n => { P.gl.render = () => {}; for (let i = 0; i < n; i++) P.tick(1 / 60); P.gl.render = R; };
  /** 目nから、本数kの道を、上下どちらかの端まで彫って、そのまま引き抜く */
  window.chain = (n, k) => { const f = P.families.find(f => f.k === k), line = P.lineOf(n % k, k).filter(n => P.eyes[n].state === 0), first = line[0];
    P.turnTo(-P.eyes[first].theta); T(2); const a = P.eyeAt(first), q = P.eyeAt(first + k), d = Math.hypot(q.x - a.x, q.y - a.y); let x = a.x, y = a.y; F('pointerdown', x, y); T(1);
    for (let i = 0; i < 5; i++) { x += (q.x - a.x) / d * 5; y += (q.y - a.y) / d * 5; F('pointermove', x, y); T(1); }
    for (let i = 0; i < 700 && P.s.mode === 'carve'; i++) { const q = P.ahead(.07), s = P.s, dx = q.x - s.bx, dy = q.y - s.by, d = Math.hypot(dx, dy) || 1, t = Math.min(5, d); x += dx / d * t; y += dy / d * t; F('pointermove', x, y); T(1); }
    for (let i = 0; i < 20; i++) { x += 8; y += 6; F('pointermove', x, y); T(1); } for (let i = 0; i < 300 && P.s.busy; i++) T(1); F('pointerup', x, y); T(10); return `${line.length}個のうち残り ${line.filter(n => P.eyes[n].state !== 2).length}`; };
});
console.log('1本目', await p.evaluate(() => chain(40, 8))); let s = await S(); console.log(s.score, s.gold, s.goldK, s.chains); assert.ok(s.gold?.length === 3, '1本取ったら金の目が出る'); await p.waitForTimeout(1600); await shot("now");
// 正しい道で取ると成功、違う道で取ると失敗
const before = s.score; console.log('正しい道', await p.evaluate(([n, k]) => chain(n, k), [s.gold[0], s.goldK])); s = await S(); console.log(s.score, s.golds, s.chains); assert.equal(s.golds[0], true); assert.ok(s.score >= before + 1000); await shot('got');
await p.waitForTimeout(1200); s = await S(); assert.ok(s.gold); const other = [8, 13, 21].find(k => k !== s.goldK);
console.log('違う道', await p.evaluate(([n, k]) => chain(n, k), [s.gold[1], other])); s = await S(); console.log(s.score, s.golds); assert.equal(s.golds[1], false);
// タイム：設定を開いている間は止まる
await p.click('#gear'); const t1 = (await S()).time; await p.waitForTimeout(1200); assert.equal((await S()).time, t1); await p.click('#setBox .close'); await p.waitForTimeout(900); assert.ok((await S()).time > t1);
await p.evaluate(() => { __pine.finishTest(8); }); for (let i = 0; i < 40 && await p.evaluate(() => result.hidden); i++) { await p.evaluate(() => T(60)); await p.waitForTimeout(50); } await p.waitForTimeout(500); await shot('result');
console.log(await p.evaluate(() => [rScore.textContent, rTime.textContent, localStorage.length, JSON.stringify(localStorage)])); assert.match(await p.evaluate(() => rTime.textContent), /\d:\d\d/); console.log('全部OK'); await b.close(); srv.close();
