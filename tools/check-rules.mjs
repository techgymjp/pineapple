// 失敗した時の決まりとシェアを確かめる： node tools/check-rules.mjs
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname } from 'node:path'; import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { let p = q.url; if (p.endsWith('/')) p += 'index.html'; r.setHeader('content-type', types[extname(p)] || 'text/plain'); r.end(await readFile('.' + p)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 700 }, locale: 'en-US' }); p.on('pageerror', e => { console.log('ERROR', e.message); process.exitCode = 1; });
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForSelector('#start:enabled'); await p.click('#start'); await p.evaluate(() => { __pine.load(0); __pine.gl.setPixelRatio(.5); }); // 描く点を減らして速くする。皮がむけた所から
const S = () => p.evaluate(() => __pine.s), E = n => p.evaluate(n => __pine.eyeAt(n), n), wait = ms => p.waitForTimeout(ms);
const idle = async () => { for (let i = 0; i < 60 && (await S()).busy; i++) await wait(60); };
// 1 急な道（差21）を途中まで、ていねいに彫る
await p.evaluate(() => __pine.turnTo(-__pine.eyes[66].theta)); await wait(200);
const drag = async (n, m, steps) => { const a = await E(n), c = await E(m); await p.mouse.move(a.x, a.y); await p.mouse.down(); await wait(80); for (let i = 1; i <= steps; i++) { await p.mouse.move(a.x + (c.x - a.x) * i / steps, a.y + (c.y - a.y) * i / steps); await wait(25); } await wait(150); await p.mouse.up(); await wait(200); };
await drag(45, 108, 40); let s = await S(); console.log('途中まで', s); assert.ok(s.loose >= 3); assert.equal(s.left, 150);
// 2 途中の1つを「浅い」にして引くと、そこで切れて、その目は残る
const run = await p.evaluate(() => { const l = __pine.eyes.filter(e => e.state === 1); l[2].weak = true; return l.map(e => e.n); });
const g = await E(run[0]); await p.mouse.move(g.x, g.y); await p.mouse.down(); for (let i = 1; i < 14; i++) { await p.mouse.move(g.x + i * 9, g.y + i * 5); await wait(25); } await wait(200); await idle(); await p.mouse.up(); await wait(300);
s = await S(); console.log('切れた後', s, run); assert.equal(s.left, 148); assert.equal((await E(run[2])).state, 0); assert.equal(s.loose, run.length - 3);
// 3 とても速くなぞると、浅くなる
await p.evaluate(() => __pine.turnTo(-__pine.eyes[60].theta)); await wait(200); 
// 描画の速さに左右されないように、1コマ1/60秒で進める
const stroke = frames => p.evaluate(frames => {
  const draw = __pine.gl.render; __pine.gl.render = () => {}; // 描かずに進める
  const c = document.getElementById('stage'), a = __pine.eyeAt(18), b = __pine.eyeAt(144), fire = (k, x, y) => c.dispatchEvent(new PointerEvent(k, { pointerId: 7, clientX: x, clientY: y, bubbles: true }));
  fire('pointerdown', a.x, a.y); __pine.tick(1 / 60);
  for (let i = 1; i <= frames; i++) { fire('pointermove', a.x + (b.x - a.x) * i / frames, a.y + (b.y - a.y) * i / frames); __pine.tick(1 / 60); }
  for (let i = 0; i < 12; i++) __pine.tick(1 / 60); fire('pointerup', b.x, b.y); __pine.gl.render = draw;
}, frames);
await stroke(6); s = await S(); console.log('速すぎ', s.weak, s.loose); assert.ok(s.weak > 0);
await stroke(110); s = await S(); const again = await p.evaluate(() => __pine.lineOf(18, 21).filter(n => __pine.eyes[n].weak).length); console.log('ゆっくり彫り直す', again, s.loose); assert.equal(again, 0); // なぞり直した道に、浅い目が残らない
// 4 実の外をなぞると回る
await wait(1500); const before = (await S()).phi; await p.mouse.move(60, 640); await p.mouse.down(); await p.mouse.move(200, 640, { steps: 6 }); await wait(100); await p.mouse.up(); s = await S(); assert.ok(s.phi - before > .3); console.log('回る OK');
// 5 薄い色、終わり、シェア
await p.click('#gear'); await p.check('#optPale'); await p.click('#setBox .close'); await wait(300); if (process.argv[2]) await p.screenshot({ path: process.argv[2] + '/pale.png' });
await p.evaluate(() => import('./src/config.js').then(m => { m.CONFIG.finalSpinSeconds = 1; m.CONFIG.openSeconds = m.CONFIG.countSeconds = .4; })); await p.click('#done'); await p.waitForSelector('#result:not([hidden])', { timeout: 30000 }); console.log(await p.innerText('#message'));
await p.context().route(/x\.com|twitter\.com/, r => r.fulfill({ body: 'ok' }));
const [pop] = await Promise.all([p.context().waitForEvent('page'), p.click('#share')]); await wait(300);
const u = new URL(pop.url()); console.log(u.searchParams.get('text'), u.searchParams.get('url')); assert.match(u.searchParams.get('text'), /#techgym/); assert.equal(u.searchParams.get('url'), 'https://techgymjp.github.io/pineapple/en/');
await p.click('#again'); await wait(300); s = await S(); assert.equal(s.left, 100); assert.equal(s.kind, 'small'); assert.equal(s.phase, 'top'); assert.equal(s.percent, 100); console.log('全部OK'); await b.close(); srv.close();
