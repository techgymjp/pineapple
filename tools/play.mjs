// 本物の画面を自動で遊んで確かめる： node tools/play.mjs <差8|13|21> <画像の保存先> [--quit]
import { createRequire } from 'node:module';
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const K = +process.argv[2] || 8, OUT = process.argv[3] || '.', LANG = process.env.PLAY_LANG || 'ja-JP';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { let p = q.url.split('?')[0]; if (p.endsWith('/')) p += 'index.html'; r.setHeader('content-type', types[extname(p)] || 'text/plain'); r.end(await readFile('.' + p)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const base = `http://localhost:${srv.address().port}/`;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pc = !!process.env.PC;
const page = await b.newPage({ viewport: pc ? { width: 1100, height: 760 } : { width: 390, height: 844 }, hasTouch: !pc, isMobile: !pc, deviceScaleFactor: 1, locale: LANG });
page.on('console', m => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log('console:', m.text()));
page.on('pageerror', e => console.log('ERROR', e.message));
await page.goto(base); await page.waitForSelector('#start:enabled'); await page.waitForTimeout(500);
await page.screenshot({ path: OUT + '/title.png' });
if (process.env.GUIDE) await page.evaluate(v => { const e = document.getElementById('optGuide'); e.value = v; e.dispatchEvent(new Event('change')); }, process.env.GUIDE);
await page.click('#start'); await page.evaluate(() => __pine.load(0)); await page.waitForTimeout(400);
const S = () => page.evaluate(() => __pine.s), J = +process.env.JITTER || 0;
let shots = 0; const shot = async n => { if (shots < 14) { shots++; await page.screenshot({ path: `${OUT}/${n}.png` }); } };
const max = +process.env.LINES || K;
for (let line = 0; line < max; line++) {
  // 道の一番下の目を正面へ回し、触れてから道にそって動かす
  await page.evaluate(n => __pine.turnTo(-__pine.eyes[n].theta), line); await page.waitForTimeout(120);
  const s = await page.evaluate(n => __pine.eyeAt(n), line), t = await page.evaluate(([n, k]) => __pine.eyeAt(n + k), [line, K]);
  await page.mouse.move(s.x, s.y); await page.mouse.down(); await page.waitForTimeout(line ? 60 : 500); if (!line) await shot('touch');
  let x = s.x, y = s.y; const l = Math.hypot(t.x - s.x, t.y - s.y);
  for (let i = 1; i < 6; i++) { x += (t.x - s.x) / l * 5; y += (t.y - s.y) / l * 5; await page.mouse.move(x, y); }
  for (let i = 0; i < 400; i++) {
    const a = await page.evaluate(() => __pine.s.mode === 'carve' ? { a: __pine.ahead(.09), s: __pine.s } : null); if (!a) break;
    const lead = { x: a.a.x - a.s.bx, y: a.a.y - a.s.by }, d = Math.hypot(lead.x, lead.y) || 1, st = Math.min(14, d);
    x += lead.x / d * st + (Math.random() - .5) * J; y += lead.y / d * st + (Math.random() - .5) * J;
    // 刃が道からずれたら、指で直す
    await page.mouse.move(x, y); await page.waitForTimeout(16);
    if (!line && i === 14) await shot('carve');
  }
  const before = await S();
  if (!line) await shot('armed');
  for (let i = 0; i < 12; i++) { x += 9; y += (y > 420 ? -14 : 14); await page.mouse.move(x, y); await page.waitForTimeout(16); }
  if (!line) { await page.waitForTimeout(500); await shot('peel'); }
  for (let i = 0; i < 100 && (await S()).busy; i++) await page.waitForTimeout(60);
  if (!line) await shot('peeled');
  await page.mouse.up(); await page.waitForTimeout(300);
  console.log(line, JSON.stringify({ before: before.mode, loose: before.loose, weak: before.weak }), '->', JSON.stringify(await S()));
  if (line === Math.floor(max / 2)) { await page.waitForTimeout(600); await shot('half'); }
}
if ((await S()).left) await page.click('#done');
await page.waitForTimeout(3500); await shot('final');
await page.waitForSelector('#result:not([hidden])', { timeout: 60000 }); await page.waitForTimeout(700); await shot('result');
console.log(await page.innerText('#result'), JSON.stringify(await S()));
await b.close(); srv.close();
