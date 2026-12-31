// ストア用の画面を、言語ごとに本物のゲームを動かして撮る： node tools/make-store-shots.mjs [ja,en,…]
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile, mkdir, rm } from 'node:fs/promises'; import { extname } from 'node:path'; import { text } from '../src/i18n.js';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
/** ゲームの言語 → Play Console の言語コード */
export const PLAY = { ja: 'ja-JP', en: 'en-US', es: 'es-ES', pt: 'pt-BR', de: 'de-DE', fr: 'fr-FR', it: 'it-IT', ko: 'ko-KR', 'zh-Hant': 'zh-TW', id: 'id', ru: 'ru-RU', vi: 'vi', tr: 'tr-TR', th: 'th', ar: 'ar', hi: 'hi-IN', bn: 'bn-BD', ur: 'ur', sw: 'sw', ta: 'ta-IN' };
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const srv = http.createServer(async (q, r) => { try { let p = q.url; if (p.endsWith('/')) p += 'index.html'; r.setHeader('content-type', types[extname(p)] || 'text/plain');  r.setHeader('access-control-allow-origin', '*'); r.end(await readFile('.' + p)); } catch { r.statusCode = 404; r.end(); } }).listen(0), at = p => `http://localhost:${srv.address().port}${p}`;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const l of (process.argv[2] || Object.keys(PLAY).join()).split(',')) {
  const t0 = Date.now(), dir = `docs/store/play/${PLAY[l]}`; if (process.argv[3] !== 'graphic') await rm(dir, { recursive: true, force: true }); await mkdir(dir + '/screenshots', { recursive: true });
  // フィーチャーグラフィック
  const g = await b.newPage({ viewport: { width: 1024, height: 500 } }), rtl = ['ar', 'ur'].includes(l), title = l === 'ja' ? 'パイナップル' : text[l].title;
  await g.setContent(`<!DOCTYPE html><html lang="${l}"><style>@font-face{font-family:T;src:url(${at('/assets/title.woff2')})}*{margin:0;box-sizing:border-box}body{width:1024px;height:500px;overflow:hidden;background:#06504f}img{position:absolute;width:1130px;top:-150px;${rtl ? 'left:-330px' : 'left:225px'}}
    div{position:absolute;inset:0;background:linear-gradient(${rtl ? 270 : 90}deg,#06504f 0 32%,#06504fcc 45%,#06504f00 60%)}h1{position:absolute;${rtl ? 'right' : 'left'}:64px;top:0;height:500px;width:450px;display:flex;align-items:center;font:${['ko', 'zh-Hant', 'ru', 'th', 'ar', 'hi', 'bn', 'ur', 'ta', 'vi'].includes(l) ? '900 62px/1.35 system-ui,"Noto Sans"' : '400 62px/1.2 T,system-ui'},sans-serif;color:#fff6d8;text-wrap:balance;${l === 'ja' ? 'white-space:nowrap;' : ''}text-shadow:0 5px 0 #053433}</style><img src="${at('/assets/app/render.png')}"><div></div><h1 dir="${rtl ? 'rtl' : 'ltr'}"><span>${title}</span></h1>`);
  await g.evaluate(async () => { await document.fonts.ready; await document.querySelector('img').decode(); const h = document.querySelector('h1'), s = h.firstChild; for (let z = 84; z > 30; z -= 2) { h.style.fontSize = z + 'px'; if (s.scrollWidth <= 450 && s.offsetHeight < 330) break; } });
  await g.screenshot({ path: dir + '/feature-graphic.png' }); await g.close();
  if (process.argv[3] === 'graphic') continue;
  const c = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale: l === 'zh-Hant' ? 'zh-TW' : l }), p = await c.newPage(); p.on('pageerror', e => { console.log('ERROR', l, e.message); process.exitCode = 1; });
  await p.goto(at(l === 'ja' ? '/' : `/${l}/`)); await p.waitForSelector('#start:enabled', { timeout: 60000 });
  await p.evaluate(() => { const c = document.getElementById('stage'), P = __pine, g = P.gl, R = g.render.bind(g), F = window.F = (k, x, y) => c.dispatchEvent(new PointerEvent(k, { pointerId: 7, clientX: x, clientY: y, bubbles: true }));
    window.still = v => { g.render = v ? () => {} : R; }; still(true); window.T = n => { for (let i = 0; i < n; i++) { P.tick(1 / 60); P.pass(1 / 60); } }; // 描かずに進める
    window.drag = (x, y, X, Y, n, up = true) => { F('pointerdown', x, y); for (let i = 1; i <= n; i++) { F('pointermove', x + (X - x) * i / n, y + (Y - y) * i / n); T(1); } if (up) { F('pointerup', X, Y); T(30); } };
    window.chain = (n, k, hold) => { const first = P.lineOf(n % k, k).filter(n => P.eyes[n].state === 0)[0]; if (first === undefined) return; P.turnTo(-P.eyes[first].theta); T(2); const a = P.eyeAt(first), q = P.eyeAt(first + k), d = Math.hypot(q.x - a.x, q.y - a.y) || 1; let x = a.x, y = a.y; F('pointerdown', x, y); T(1);
      for (let i = 0; i < 5; i++) { x += (q.x - a.x) / d * 5; y += (q.y - a.y) / d * 5; F('pointermove', x, y); T(1); }
      for (let i = 0; i < 900 && P.s.mode === 'carve'; i++) { const q = P.ahead(.07), s = P.s, dx = q.x - s.bx, dy = q.y - s.by, d = Math.hypot(dx, dy) || 1, t = Math.min(3, d); x += dx / d * t; y += dy / d * t; F('pointermove', x, y); T(1); }
      for (let i = 0; i < (hold || 20); i++) { x += 8 * (hold ? -.55 : 1); y += 5; F('pointermove', x, y); T(1); } if (hold) return; for (let i = 0; i < 300 && P.s.busy; i++) T(1); F('pointerup', x, y); T(10); }; });
  let n = 1; const shot = async (name, ms = 1400) => { await p.evaluate(() => { __pine.stir(9); }); await p.waitForTimeout(ms); await p.evaluate(() => { still(false); __pine.tick(1 / 60); still(true); }); await p.screenshot({ path: `${dir}/screenshots/${n++}-${name}.jpg`, type: 'jpeg', quality: 90 }); };
  await p.evaluate(() => { __pine.load(2, false); T(40); }); await shot('whole', 300);
  await p.evaluate(() => { drag(80, 180, 240, 182, 14); drag(80, 412, 240, 412, 14); if (__pine.s.phase !== 'skin') throw new Error('まだ切れていない'); drag(180, 150, 180, 470, 40); drag(180, 150, 180, 340, 24, false); }); await shot('peel', 100);
  await p.evaluate(() => { F('pointerup', 180, 340); __pine.load(2); chain(40, 8); T(120); }); await shot('golden');
  await p.evaluate(() => { const s = __pine.s; chain(s.gold[0], s.goldK, 24); }); await shot('chain', 100);
  await p.evaluate(() => { for (let i = 0; i < 300 && __pine.s.busy; i++) T(1); F('pointerup', 100, 500); T(20); });
  // 残りも、金の目を読みながら最後までむく
  for (let i = 0; i < 70; i++) {
    const s = await p.evaluate(() => { const s = __pine.s; return { left: s.left, n: s.golds.length, live: s.gold?.every(n => __pine.eyes[n].state === 0) }; }); if (!s.left) break;
    if (!s.live && s.n < 5 && s.left > 40) { await p.waitForTimeout(250); await p.evaluate(() => T(10)); continue; } // 次の金の目を待つ
    await p.evaluate(live => { const s = __pine.s; if (live) return chain(s.gold[0], s.goldK); const e = __pine.eyes.filter(e => e.state === 0)[0]; if (e) chain(e.n, 8); }, s.live);
  }
  const e = await p.evaluate(() => __pine.s); if (e.left) await p.evaluate(() => document.getElementById('done').click()); await p.waitForTimeout(1100);
  for (let i = 0; i < 60 && !(await p.evaluate(() => document.getElementById('count').textContent.length > 3)); i++) await p.evaluate(() => T(20)); await shot('swirl', 100);
  for (let i = 0; i < 40 && await p.evaluate(() => document.getElementById('result').hidden); i++) await p.evaluate(() => T(30)); await shot('result', 700);
  console.log(l, e.score, e.left, JSON.stringify(e.golds), e.percent, Math.round(e.time) + '秒', '／', Math.round((Date.now() - t0) / 1000), '秒で撮影'); await c.close();
}
await b.close(); srv.close();
