// 結果の画面が、いろいろな大きさで読めるかを見る： node tools/check-result.mjs <画像の保存先>
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), OUT = process.argv[2];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { let p = q.url; if (p.endsWith('/')) p += 'index.html'; r.setHeader('content-type', types[extname(p)] || 'text/plain'); r.end(await readFile('.' + p)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0; const ng = (...a) => { bad++; console.log('NG', ...a); };
for (const [l, w, h, banner, want] of [['ja', 320, 568, 0, 12], ['ja', 320, 568, 60, 9], ['ja', 390, 844, 0, 104], ['ja', 390, 844, 60, 10], ['ja', 432, 768, 0, 1], ['ja', 844, 390, 0, 104], ['ja', 844, 390, 60, 104], ['ar', 375, 667, 0, 12], ['de', 320, 568, 60, 12], ['ta', 844, 390, 0, 12]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: l }), p = await c.newPage(), name = `${l}-${w}x${h}-${banner}`; p.on('pageerror', e => ng(name, e.message));
  await p.goto(`http://localhost:${srv.address().port}/${l === 'ja' ? '' : l + '/'}`); await p.waitForSelector('#start:enabled', { timeout: 60000 });
  await p.evaluate(([n, k]) => { // 本物の目を n 個だけ残して終える
    const P = __pine, R = P.gl.render; P.gl.render = () => {}; if (k) document.documentElement.style.setProperty('--banner', k + 'px'); P.load(0); P.finishTest(8, n);
    for (let i = 0; i < 3000 && result.hidden; i++) P.tick(1 / 60); P.gl.render = R; }, [want, banner]);
  await p.waitForTimeout(700);
  const r = await p.evaluate(() => { const s = result, q = s.getBoundingClientRect(), vis = [count, rCount].filter(e => e.offsetParent !== null || (e === count && getComputedStyle(e).display !== 'none')).filter(e => getComputedStyle(e).visibility !== 'hidden');
    const lines = e => { const g = document.createRange(); g.selectNodeContents(e); return new Set([...g.getClientRects()].map(r => Math.round(r.top))).size; };
    return { hidden: s.hidden, top: q.top, bottom: innerHeight - q.bottom, scroll: s.scrollHeight - s.clientHeight, wide: s.scrollWidth - s.clientWidth, text: message.textContent, count: vis.map(e => e.id + ':' + e.textContent), over: count.style.visibility !== 'hidden' && count.offsetTop + count.offsetHeight > s.offsetTop, retry: lines(retry) }; });
  console.log(name, JSON.stringify(r));
  if (r.hidden || r.top < 0 || r.bottom < banner || r.wide > 0 || r.over || r.count.length !== 1) ng(name);
  if (l === 'ja' && (!r.text.includes(want + (want < 10 ? 'つ' : '個')) || r.retry !== 1)) ng(name, '文字');
  if (OUT) await p.screenshot({ path: `${OUT}/${name}.png` }); await c.close();
}
console.log(bad ? `問題 ${bad}件` : '全部OK'); await b.close(); srv.close();
