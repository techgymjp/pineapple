// 光る道がない時、読む人と読まない人で差が出るかを測る： node tools/check-read.mjs
import { createRequire } from 'node:module'; import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname } from 'node:path';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { try { let p = q.url; if (p.endsWith('/')) p += 'index.html'; r.setHeader('content-type', types[extname(p)] || 'text/plain'); r.end(await readFile('.' + p)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: 'ja' }); p.on('pageerror', e => console.log('ERROR', e.message));
await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForSelector('#start:enabled', { timeout: 60000 }); await p.click('#start'); const KIND = +process.argv[2] || 0, MODES = process.argv[3] ? [process.argv[3]] : ['on', 'auto', 'off']; // 実の番号（config.js の order）
// 描画だけ止めて、1コマ1/60秒で進める。steer=0は、縦に動かすだけの人。1は、0.2秒遅れでずれに気づいて直す人
await p.evaluate(() => { __pine.gl.render = () => {}; });
for (const mode of MODES) for (const steer of [0, 1]) {
  const out = await p.evaluate(([mode, steer, KIND]) => {
    const c = document.getElementById('stage'), g = document.getElementById('optGuide'), P = __pine, res = {}; P.load(KIND); g.value = mode; g.dispatchEvent(new Event('change'));
    if (mode === 'auto') P.setSkill(3);
    const fire = (k, x, y) => c.dispatchEvent(new PointerEvent(k, { pointerId: 7, clientX: x, clientY: y, bubbles: true }));
    for (const f of P.families) { let good = 0, all = 0;
      for (let line = 0; line < 8; line++) { P.load(KIND); if (mode === 'auto') P.setSkill(3);
        const n = line, m = n + f.k, L = P.lineOf(n, f.k); P.turnTo(-P.eyes[n].theta); P.tick(1 / 60);
        const a = P.eyeAt(n), q = P.eyeAt(m), l = Math.hypot(q.x - a.x, q.y - a.y), ux = (q.x - a.x) / l, uy = (q.y - a.y) / l; let x = a.x, y = a.y; const seen = [];
        fire('pointerdown', x, y); P.tick(1 / 60); for (let i = 0; i < 12; i++) { x += ux * 4; y += uy * 4; fire('pointermove', x, y); P.tick(1 / 60); }
        for (let i = 0; i < 400 && P.s.mode === 'carve' && P.s.by > 205; i++) { y -= Math.abs(f.slope) > 2 ? 1.6 : 3; seen.push(P.s.err); const e = seen[seen.length - 13] || 0; if (steer) x -= Math.max(-1.5, Math.min(1.5, e * 14)); fire('pointermove', x, y); P.tick(1 / 60); }
        const lost = L.filter(n => !(P.eyes[n].state > 0 && !P.eyes[n].weak)); if (mode === 'on' && !steer && lost.length) (res.lost ||= []).push(lost.join('/'));
        good += P.eyes.filter(e => L.includes(e.n) && e.state > 0 && !e.weak).length; all += L.length; fire('pointerup', x, y); }
      res[f.k] = Math.round(good / all * 100) + '%'; }
    return res; }, [mode, steer, KIND]);
  console.log(KIND, { on: 'いつも光る', auto: 'すぐ消える', off: '光らない' }[mode], steer ? '読む人　' : '読まない人', 'きれいに浮いた目', JSON.stringify(out));
}
await b.close(); srv.close();
