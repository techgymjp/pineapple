// 20言語で、文字がはみ出していないかを見る： node tools/check-text.mjs <画像の保存先>
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname } from 'node:path';
import { LANGS } from '../src/i18n.js';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'); const OUT = process.argv[2];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { let p = q.url; if (p.endsWith('/')) p += 'index.html'; r.setHeader('content-type', types[extname(p)] || 'text/plain'); r.end(await readFile('.' + p)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const c = await b.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true, locale: 'xx' });
let bad = 0;
await Promise.all([0, 1].map(async w => {
  for (const [l] of LANGS.filter(([l]) => !process.argv[3] || process.argv[3].split(',').includes(l)).filter((_, i) => i % 2 === w)) {
    const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log(l, e.message); }); p.on('response', r => { if (r.status() >= 400) { bad++; console.log(l, r.url(), r.status()); } });
    await p.goto(`http://localhost:${srv.address().port}/${l === 'ja' ? '' : l + '/'}`); await p.waitForSelector('#start:enabled', { timeout: 90000 }); await p.evaluate(() => { __pine.gl.render = () => {}; }); // 文字だけを見るので、実は描かない
    if (l === 'ja') await p.evaluate(() => { document.getElementById('optLang').value = 'ja'; document.getElementById('optLang').dispatchEvent(new Event('change')); });
    const over = () => p.evaluate(() => [...document.querySelectorAll('h1,h2,button,li,p,dt,dd,label,#remain,#count')].filter(e => e.offsetParent && (e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map(e => e.id || e.textContent));
    const see = async n => { const o = await over(); if (o.length) { bad++; console.log(l, n, o); } if (OUT) await p.screenshot({ path: `${OUT}/${l}-${n}.png` }); };
    await see('title'); await p.evaluate(() => how.click()); await see('how');
    if (await p.evaluate(() => pcHelp.textContent)) { bad++; console.log(l, 'スマホにPCの説明'); }
    await p.evaluate(() => { howBox.close(); setBox.showModal(); }); await see('settings');
    const { text } = await import('../src/i18n.js'); await p.evaluate(t => { setBox.close(); document.body.dataset.screen = 'final'; count.textContent = t.count.replace('{n}', 34); }, text[l]); await see('count'); await p.evaluate(t => { document.body.dataset.screen = 'play'; hint.textContent = t.hGold; goals.hidden = false; goals.innerHTML = ['No. 12', `★ ${t.flesh} 86%+`, `★ ${t.missed} 0`, `★ ${t.gold} 4+`].map(v => `<span>${v}</span>`).join(''); }, text[l]); await see('cut'); await p.evaluate(() => { count.textContent = ''; });
    await p.evaluate(t => { setBox.close(); document.body.dataset.screen = 'play'; remain.textContent = t.remain.replace('{n}', 320); score.textContent = '128,450'; window.time.textContent = '12:34'; goals.hidden = true; hint.textContent = t.hTurn; }, text[l]); await see('play');
    await p.evaluate(t => { document.body.dataset.screen = 'result'; result.hidden = false; message.textContent = t.left.at(-1).replace('{n}', 12); rFlesh.textContent = '90%'; rMissed.textContent = 12; rGold.textContent = 5; for (const [i, g] of [[rFlesh, '86%+'], [rMissed, '0'], [rGold, '4+']]) { i.parentNode.dataset.goal = g; i.parentNode.classList.add('star'); } rScore.innerHTML = `<strong>128,450</strong><small>${t.record}</small>`; rTime.textContent = `${t.time} 12:34  ${t.record}`; }, text[l]); await see('result');
    await p.close();
  }
}));
console.log(bad ? `問題 ${bad}件` : '20言語とも、はみ出しなし'); await b.close(); srv.close();
