// 遊びの決まり：触れる → 道を選ぶ → 彫る → はがす → 1周する
import { CONFIG as C } from './config.js';
import { TAU, HALF, wrap, radiusAt, eyes as LAYOUT, families, pathError, surfaceDist, lineOf } from './lattice.js';
import { Groove, LITE } from './groove.js';
import { createStage, FLOOR } from './scene.js';
import * as snd from './sound.js';
import { LANGS, RTL, text, pick, pageTitle } from './i18n.js';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const store = { get(k) { try { return localStorage.getItem('pineapple.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('pineapple.' + k, v); } catch {} } };
const buzz = ms => { try { navigator.vibrate?.(ms); } catch {} };
const root = document.documentElement;
const ROOTED = 0, LOOSE = 1, PEELED = 2;

// ================================================================ 言語
let lang, t;
function setLang(l) {
  lang = l; t = text[l]; root.lang = l; root.dir = RTL.includes(l) ? 'rtl' : 'ltr';
  document.title = pageTitle(l);
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t[e.dataset.t]; });
  document.querySelectorAll('[data-a]').forEach(e => e.setAttribute('aria-label', t[e.dataset.a]));
  $('langOpen').textContent = LANGS.find(([c]) => c === l)[1];
  $('startText').textContent = loaded ? t.start : t.loading;
  $('pcHelp').textContent = LITE ? '' : t.pc; // スマホには、パソコンの操作を出さない
  $('optLang').value = l;
  refresh();
}

// ================================================================ 状態
const groove = new Groove();
const eyes = LAYOUT.map(e => ({ ...e, pos: null, prev: null, up: null }));
let loaded = false, stage, V3;
let phi = 0, phiTo = null, spin = 0, screen = 'title', left = C.eyeCount, chains = 0, mode = null, ropes = [], ropeNow = null;
let reveal = null, fade = 0, final = null, clock = 0, awake = 0, pale = false;
const stir = (s = .5) => { awake = Math.max(awake, clock + s); };
const fmt = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);

function newFruit() {
  groove.reset(); ropes = []; ropeNow = mode = reveal = final = null; left = C.eyeCount; chains = 0; fade = 0; phiTo = null; spin = 0;
  for (const e of eyes) Object.assign(e, { state: ROOTED, fam: null, weak: false, minD: 9, near: false, above: null, below: null, bornAt: -9, linkAt: -9 });
  if (stage) { stage.U.uFlow.value = -9; stage.knife.visible = false; }
  refresh(); stir(1);
}
function refresh() {
  if (!t) return;
  $('remain').textContent = fmt(t.remain, { n: left });
  let h = '';
  if (screen === 'play') {
    const ready = eyes.some(e => e.state === LOOSE && lineReady(e));
    if (mode?.type === 'touch' && !mode.loose) h = chains < 2 ? t.hTrace : '';
    else if (mode) h = mode.type === 'pull' && !ropeNow && chains < 2 ? t.hPull : '';
    else if (ready) h = chains < 3 ? t.hPull : '';
    else if (chains < 1) h = t.hTouch;
    else if (chains < 3) h = t.hTurn;
  }
  if ($('hint').textContent !== h) $('hint').textContent = h;
}
function show(s) { screen = s; document.body.dataset.screen = s; $('result').hidden = s !== 'result'; refresh(); stir(1); }

// ================================================================ 目のつながり
const lineReady = e => lineOf(e.n, e.fam.k).every(n => eyes[n].state === PEELED || (eyes[n].state === LOOSE && !eyes[n].weak));
function unlink(e) {
  if (e.above) { e.above.below = null; e.above = null; }
  if (e.below) { e.below.above = null; e.below = null; }
}
function tryLink(e, dir) {
  const f = e.fam;
  for (let i = 1, n = e.n + dir * f.k; n >= 0 && n < C.eyeCount; i++, n += dir * f.k) {
    const o = eyes[n];
    if (o.state === PEELED) continue;
    if (o.state !== LOOSE || o.fam !== f) return;
    if (!groove.joined(e, dir * i * f.dTheta, dir * i * f.dy, C.grooveDepth * C.linkMinDepth, C.weakWidth)) return;
    const lo = dir > 0 ? e : o, hi = dir > 0 ? o : e;
    if (lo.above || hi.below) return;
    lo.above = hi; hi.below = lo; lo.linkAt = clock; return;
  }
}
function chainOf(e) {
  while (e.below) e = e.below;
  const out = []; for (; e; e = e.above) out.push(e);
  return out;
}
function loosen(e, f, weak) {
  if (e.state === LOOSE) unlink(e);
  Object.assign(e, { state: LOOSE, fam: f, weak, bornAt: clock, near: false, minD: 9 });
  tryLink(e, 1); tryLink(e, -1);
  if (weak) snd.play('weak'); else { snd.play('eye', Math.min(23, chainOf(e).length - 1)); buzz(7); }
}

// ================================================================ 指
let ptr = null;
const at = ev => { const r = $('stage').getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
function nearestEye(h, radius) {
  let best = null, bd = radius;
  for (const e of eyes) if (e.state !== PEELED) { const d = surfaceDist(h.theta - phi, h.y, e.theta, e.y); if (d < bd) { bd = d; best = e; } }
  return best;
}
function down(ev) {
  if (screen !== 'play' || ptr || ev.button > 0) return;
  snd.wake(); ev.preventDefault();
  ptr = { id: ev.pointerId, ...at(ev) }; ptr.x0 = ptr.x; ptr.y0 = ptr.y;
  try { $('stage').setPointerCapture(ev.pointerId); } catch {}
  phiTo = null; spin = 0;
  const h = stage.surface(ptr.x, ptr.y), e = h.hit && nearestEye(h, C.pickRadius);
  if (!e) mode = { type: 'turn', x: ptr.x };
  else {
    const loose = e.state === LOOSE && !e.weak;
    mode = { type: 'touch', eye: e, loose };
    if (!loose) { reveal = { eye: e, reach: 0, fams: families, w: [1, 1, 1] }; snd.play('reveal'); buzz(5); }
  }
  refresh(); stir();
}
function move(ev) {
  if (!ptr || ev.pointerId !== ptr.id) return;
  Object.assign(ptr, at(ev)); stir();
  if (mode?.type === 'touch') decide();
}
function up(ev) {
  if (!ptr || ev.pointerId !== ptr.id) return;
  snd.wake(); ptr = null;
  if (mode?.type === 'carve') endCarve();
  if (ropeNow) { ropeNow.held = false; ropeNow = null; }
  mode = null; snd.carve(0); stage.knife.visible = false; refresh(); stir(2);
}

/** 画面の上での、道の向き */
function screenDir(e, f, sign) {
  const a = stage.toScreen(e.theta + phi, e.y), ax = a.x, ay = a.y, k = .5 * sign, b = stage.toScreen(e.theta + phi + f.dTheta * k, e.y + f.dy * k);
  const l = Math.hypot(b.x - ax, b.y - ay) || 1; return { x: (b.x - ax) / l, y: (b.y - ay) / l };
}
function decide() {
  const dx = ptr.x - ptr.x0, dy = ptr.y - ptr.y0, d = Math.hypot(dx, dy), e = mode.eye;
  if (d < 5) return;
  if (mode.loose) {
    if (d < C.decidePx) return;
    // まだ彫っていない目の方へ動かしたら続きを彫る。それ以外は引っぱる
    for (const s of [1, -1]) {
      // その先に、残った目か浅い目が1つでもあるか
      let n = e.n + s * e.fam.k; while (eyes[n] && (eyes[n].state === PEELED || (eyes[n].state === LOOSE && !eyes[n].weak))) n += s * e.fam.k;
      if (!eyes[n]) continue;
      const v = screenDir(e, e.fam, s);
      if ((v.x * dx + v.y * dy) / d > .82) { reveal = { eye: e, reach: 9, fams: families, w: families.map(f => +(f === e.fam)) }; return beginCarve(e, e.fam, v); }
    }
    return armPull(chainOf(e), e);
  }
  let best = -2, bf, bv;
  for (const f of families) for (const s of [1, -1]) { const v = screenDir(e, f, s), c = (v.x * dx + v.y * dy) / d; if (c > best) { best = c; bf = f; bv = v; } }
  reveal.w = families.map(f => f === bf ? 1 : .35);
  if (d >= C.decidePx) beginCarve(e, bf, bv);
}

// ================================================================ 彫る
function beginCarve(e, f, dir) {
  const s = stage.toScreen(e.theta + phi, e.y);
  reveal.w = families.map(o => o === f ? 1 : 0);
  mode = { type: 'carve', eye: e, f, dir, ox: s.x - ptr.x0, oy: s.y - ptr.y0, x: s.x, y: s.y, extra: s.x - hold(s.x), theta: e.theta, h: e.y, speed: 0, off: false, touched: new Set() };
  cutAt(e.theta, e.y, 1); refresh();
}
/** 指が横へ離れても、刃は正面から離れない */
function hold(x) {
  const c = innerWidth / 2, u = (x - c) / stage.pxPerUnit, a = Math.abs(u), k = C.frontHold;
  return a <= k ? x : c + Math.sign(u) * stage.pxPerUnit * (k + .15 * (1 - Math.exp((k - a) / .15)));
}
function carveStep(dt) {
  const m = mode, f = m.f, travel = Math.hypot(ptr.x - ptr.x0, ptr.y - ptr.y0), k = smooth(0, 90, travel);
  // 端の方から彫り始めた時は、実を回して刃を正面へ運ぶ
  const w0 = stage.surface(m.x, m.y).theta, ease = m.extra * (1 - Math.exp(-5 * dt)); m.extra -= ease; m.x -= ease;
  phi += stage.surface(m.x, m.y).theta - w0;
  const tx = hold(ptr.x + m.ox * (1 - k) + m.dir.x * C.bladeLeadPx * k) + m.extra, ty = ptr.y + m.oy * (1 - k) + m.dir.y * C.bladeLeadPx * k;
  const a = 1 - Math.exp(-dt / C.fingerSmooth), gx = (tx - m.x) * a, gy = (ty - m.y) * a;
  const steps = Math.max(1, Math.ceil(Math.hypot(gx, gy) / (stage.pxPerUnit * .04)));
  const slice = clamp(realDt, .001, .25) / steps; let h; // 速さは実際の時間で測る（遅い端末でも同じ判定にする）
  for (let i = 0; i < steps && mode === m; i++) {
    m.x += gx / steps; m.y += gy / steps;
    h = stage.surface(m.x, m.y);
    const y = clamp(h.y, -HALF - .05, HALF + .05), adv = f.slope * (y - m.h);
    // 指が正面から離れるほど、指のかわりに実が回って進む
    const ahead = h.theta * Math.sign(adv);
    phi -= adv * smooth(-.25, C.frontAngle, ahead);
    let th = h.theta - phi, ds = surfaceDist(th, y, m.theta, m.h);
    const err = pathError(th, y, m.eye, f);
    if (Math.abs(err) < .6) { const fix = err * (1 - Math.exp(-ds / C.settle)); phi += fix; th -= fix; }
    ds = surfaceDist(th, y, m.theta, m.h);
    m.speed += (ds / slice - m.speed) * (1 - Math.exp(-slice / .07));
    m.off = Math.abs(pathError(th, y, m.eye, f)) * f.sin > C.weakWidth * .8;
    const deep = 1 - .72 * smooth(C.fastSpeed, C.tooFastSpeed, m.speed);
    const n = Math.max(1, Math.ceil(ds / .028)), dT = wrap(th - m.theta), t0 = m.theta, y0 = m.h;
    for (let j = 1; j <= n && mode === m; j++) cutAt(t0 + dT * j / n, y0 + (y - y0) * j / n, deep);
    m.theta = th; m.h = y;
  }
  snd.carve(m.speed, m.off);
  if (mode !== m) return;
  if (h) { place(tmp, h.theta, m.h, -.05); stage.knife.position.copy(tmp); stage.knife.visible = true; }
  if (m.speed > .5) drip(tmp, m.off ? 2 : 1, dt);
}
function cutAt(theta, y, deep) {
  const m = mode, f = m.f;
  groove.stamp(theta, y, C.grooveHalfWidth * (m.off ? 1.15 : 1), C.grooveDepth * deep * (m.off ? C.gouge : 1));
  for (const e of eyes) {
    if (Math.abs(e.y - y) > .3 || e.state === PEELED || (e.state === LOOSE && !e.weak)) continue;
    const mine = (e.n - m.eye.n) % f.k === 0, d = surfaceDist(theta, y, e.theta, e.y);
    if (d < C.hitWidth * (mine ? 1 : .55) && deep > .55) loosen(e, f, false);
    else if (mine && e.state === ROOTED) {
      if (d < C.weakWidth) { e.near = true; m.touched.add(e); }
      else if (e.near && d > C.weakWidth + .03) loosen(e, f, true);
    }
  }
  // 1本つながったら、指を離さずそのまま引ける
  if (m.eye.state === LOOSE && m.eye.fam === f && lineReady(m.eye)) {
    const chain = chainOf(m.eye);
    if (Math.abs(chain[0].y - y) < .2 || Math.abs(chain.at(-1).y - y) < .2) { endCarve(); armPull(chain, null, y); }
  }
}
function endCarve() {
  for (const e of mode.touched) if (e.state === ROOTED && e.near) loosen(e, mode.f, true);
  snd.carve(0); stage.knife.visible = false; reveal = null;
}

// ================================================================ はがす
function armPull(chain, from, y = 0) {
  // つかんだ所に近い端から、はがれる
  const nearTop = from ? chain.indexOf(from) >= chain.length / 2 : Math.abs(chain.at(-1).y - y) < Math.abs(chain[0].y - y);
  if (nearTop) chain.reverse();
  mode = { type: 'pull', chain, x: ptr.x, y: ptr.y }; reveal = null; refresh(); stir();
}
function pullStep() {
  const d = Math.hypot(ptr.x - mode.x, ptr.y - mode.y) / stage.pxPerUnit;
  mode.tension = clamp(d / C.pullStart, 0, 1);
  if (d < C.pullStart || ropeNow) return;
  const c = mode.chain;
  ropeNow = { ids: c, p: 0, acc: 1, held: true, done: false, head: c[0].pos.clone(), age: 0, side: ropes.length % 2 ? 1 : -1, x: mode.x, y: mode.y };
  ropes.push(ropeNow); chains++; phiTo = null; refresh();
}
function peelStep(r, dt) {
  const n = r.ids.length;
  if (r.held && ptr) stage.onPlane(ptr.x, ptr.y, 1.75, tmp);
  else tmp.set(r.side * (.5 + (ropes.indexOf(r) % 4) * .16), -.2, 2);
  if (!r.done || r.held) r.head.lerp(tmp, 1 - Math.exp(-14 * dt));
  if (r.done) return;
  const pull = r.held && ptr ? clamp(Math.hypot(ptr.x - r.x, ptr.y - r.y) / stage.pxPerUnit / 1.6, 0, 1) : .5;
  r.acc += dt * (C.peelSlow + (C.peelFast - C.peelSlow) * pull) * smooth(-.1, .35, r.age);
  while (r.acc >= 1 && !r.done) {
    r.acc--; const e = r.ids[r.p];
    if (e.weak) { // 浅い所で切れる。その目は、実に残る
      unlink(e); Object.assign(e, { state: ROOTED, weak: false, fam: null, near: false }); snd.play('snap'); buzz(25); finishRope(r); break;
    }
    e.state = PEELED; left--; r.p++;
    groove.stamp(e.theta, e.y, .1, C.grooveDepth * 1.12);
    snd.play('peel', Math.min(23, r.p - 1)); buzz(5); drip(e.pos, 6, 1);
    $('remain').textContent = fmt(t.remain, { n: left });
    if (r.p === n) { snd.play('free'); buzz(18); finishRope(r); }
  }
  // はがれる所が正面に来るように、実が回る
  if (!r.done) phi += wrap(-r.ids[r.p].theta - phi) * (1 - Math.exp(-9 * dt));
}
function finishRope(r) {
  r.done = true; r.doneAt = clock; r.size = r.p;
  // 切れた先は、別の鎖として実に残る
  const rest = r.ids[r.p]; if (rest && r.p) { const last = r.ids[r.p - 1]; if (last.above === rest) { last.above = rest.below = null; } else if (last.below === rest) { last.below = rest.above = null; } }
  r.ids = r.ids.slice(0, r.p);
  if (left === 0) finale(); else if (r.p) faceRest();
  refresh();
}
/** 目が多く残っている所を、正面へ向ける */
function faceRest() {
  let best = -9, to = phi;
  for (let i = -18; i < 18; i++) {
    const p = phi + i * TAU / 36; let s = 0;
    for (const e of eyes) if (e.state !== PEELED) s += Math.max(0, Math.cos(e.theta + p)) ** 2;
    s -= Math.abs(i) * .25; if (s > best) { best = s; to = p; }
  }
  phiTo = to;
}

// 鎖の動き（ひもの計算）
function ropePhysics(r, dt) {
  const L = r.ids, n = r.done ? L.length : r.p, sub = 2, h = Math.min(dt, .033) / sub;
  r.age += dt;
  if (!n || (r.done && !r.held && (r.restAt ??= clock) + 3.2 < clock)) return;
  if (r.held) r.restAt = undefined;
  stir(.2);
  for (let s = 0; s < sub; s++) {
    for (let i = 0; i < n; i++) {
      const e = L[i], x = e.pos.x, y = e.pos.y, z = e.pos.z;
      const low = y < FLOOR + .1 ? .6 : .985;
      e.pos.x += (x - e.prev.x) * low; e.pos.y += (y - e.prev.y) * .985 - 15 * h * h; e.pos.z += (z - e.prev.z) * low; e.prev.set(x, y, z);
    }
    const pinHead = !r.done || r.held;
    for (let k = 0; k < (LITE ? 5 : 8); k++) {
      if (pinHead) L[0].pos.copy(r.head);
      for (let i = 0; i < n - 1; i++) join(L[i], L[i + 1], i === 0 && pinHead ? 0 : 1, 1);
      if (!r.done && L[n]) join(L[n - 1], L[n], n === 1 ? 0 : 1, 0);
      for (let i = 0; i < n; i++) {
        const p = L[i].pos; if (p.y < FLOOR + .1) p.y = FLOOR + .1;
        if (r.done && !r.held) p.x += (clamp(p.x, -1.25, 1.25) - p.x) * .12; // 台の上の、見える所に積もる
        const q = Math.hypot(p.x, p.z), min = p.y < FLOOR + .3 ? 1.5 : 1.17;
        if (q < min && Math.abs(p.y) < HALF + .1) { p.x *= min / q; p.z *= min / q; }
      }
    }
  }
}
function join(a, b, wa, wb) {
  if (wa + wb === 0) return;
  const rest = Math.min(.375, a.fam ? Math.hypot(a.fam.dTheta, a.fam.dy) : .37);
  tmp2.subVectors(b.pos, a.pos); const d = tmp2.length() || 1e-4, k = (d - rest) / d / (wa + wb);
  a.pos.addScaledVector(tmp2, k * wa); b.pos.addScaledVector(tmp2, -k * wb);
}

// ================================================================ おわり
function finale() {
  if (final) return;
  let to = 0;
  if (left) { faceRest(); to = wrap(phiTo - phi); phiTo = null; }
  final = { at: clock + (left ? .2 : .9), from: null, turn: TAU + to, sounded: false };
  reveal = null;
  setTimeout(() => { if (final && screen === 'play') { ptr = null; mode = null; if (ropeNow) { ropeNow.held = false; ropeNow = null; } show('final'); } }, left ? 0 : 900);
}
function finalStep() {
  const q = (clock - final.at) / C.finalSpinSeconds; stir();
  if (q < 0) return;
  if (final.from === null) { final.from = phi; snd.play('finale'); }
  const s = clamp(q, 0, 1); phi = final.from + final.turn * (s * s * (3 - 2 * s));
  stage.U.uFlow.value = -HALF - .3 + (2 * HALF + 2) * s;
  if (q >= 1) { const l = left; final = null; stage.U.uFlow.value = -9; result(l); }
}
function result(n) {
  const words = n ? fmt(n === 1 ? t.left[0] : t.left.at(-1), { n }) : t.clean;
  // 日本語は、読点の所だけで折り返す
  $('message').replaceChildren(...(lang === 'ja' ? words.split(/(?<=、)/) : [words]).map(w => { const s = document.createElement('span'); s.textContent = w; return s; }));
  $('rFlesh').textContent = percent() + '%'; $('rMissed').textContent = n;
  show('result');
}
const percent = () => Math.round(groove.remaining * 100);

// ================================================================ 画面へ反映
let tmp, tmp2, vx, vy, vz, mat, col;
const drops = []; let dropAt = 0;
function drip(p, n, dt) {
  if (dt < 1 && Math.random() > dt * 40) return;
  for (let i = 0; i < n; i++) drops[dropAt++ % 40] = { p: p.clone(), v: new V3((Math.random() - .5) * 2, Math.random() * 1.8 + .4, 1 + Math.random() * 1.4), life: .7 };
}
function place(out, theta, y, lift) { const r = radiusAt(y) + lift; return out.set(Math.sin(theta) * r, y, Math.cos(theta) * r); }

function pose(dt) {
  const { eyeMesh, plugMesh, blobMesh, linkMesh, dropMesh, U } = stage, zero = 1e-5;
  // 光る道
  if (reveal) { reveal.reach += dt * 5.5; fade = Math.min(1, fade + dt * 9); U.uPathY.value.setScalar(reveal.eye.y); } else fade = Math.max(0, fade - dt * 5);
  if (fade > 0) stir(.1);
  U.uDim.value = fade * (mode?.type === 'carve' ? .1 : .3); U.uPale.value = +pale;
  if (reveal) { U.uReach.value = reveal.reach; families.forEach((f, i) => { const q = U.uPath.value[i]; q.set(reveal.eye.theta, reveal.eye.y, f.slope, q.w + (reveal.w[i] - q.w) * (1 - Math.exp(-14 * dt))); }); }
  else for (const q of U.uPath.value) q.w = Math.min(q.w, fade);

  const ready = !mode || mode.type === 'pull';
  for (const e of eyes) {
    let s = 1;
    if (e.state !== PEELED) {
      const th = e.theta + phi, age = clock - e.bornAt; let lift = 0;
      if (e.state === LOOSE) {
        lift = (e.weak ? .025 : .06) * (1 + 1.6 * Math.exp(-age * 7) * Math.cos(age * 26)) * Math.min(1, age * 14);
        if (age < 1) stir(.1);
        // 引ける端は、小さくゆれて知らせる
        if (ready && (!e.above || !e.below) && chains < 3 && lineReady(e)) { lift += .035 * (1 + Math.sin(clock * 7)); stir(.1); }
        if (mode?.type === 'pull' && !ropeNow) { const i = mode.chain.indexOf(e); if (i >= 0) lift += .16 * (mode.tension || 0) * Math.max(0, 1 - i / 3); }
      }
      if (!e.pos) { e.pos = new V3(); e.prev = new V3(); e.up = new V3(); }
      place(e.pos, th, e.y, lift); e.prev.copy(e.pos);
      e.up.set(Math.sin(th), (radiusAt(e.y - .01) - radiusAt(e.y + .01)) / .02, Math.cos(th)).normalize();
      vz.set(Math.cos(th), 0, -Math.sin(th));
      if (e.weak) { e.up.addScaledVector(vz, .35).normalize(); }
      vx.crossVectors(vz, e.up).normalize(); vz.crossVectors(e.up, vx);
      s = 1 - .12 * Math.abs(e.y / HALF) ** 4;
    } else {
      vx.set(0, .5, 1).sub(e.up).multiplyScalar(Math.min(1, dt * 3)); e.up.add(vx).normalize();
      vz.set(1, 0, 0).addScaledVector(e.up, -e.up.x).normalize(); vx.crossVectors(vz, e.up);
    }
    // 1つずつ向きと大きさを変える
    const c = Math.cos(e.n * 1.7), q = Math.sin(e.n * 1.7); tmp.copy(vz).multiplyScalar(c).addScaledVector(vx, q); vx.multiplyScalar(c).addScaledVector(vz, -q);
    const size = s * (.92 + .16 * ((e.n * .618) % 1));
    mat.makeBasis(tmp, e.up, vx).scale(tmp2.setScalar(size)); mat.setPosition(e.pos); eyeMesh.setMatrixAt(e.n, mat);
    if (e.state === ROOTED) mat.makeScale(zero, zero, zero); plugMesh.setMatrixAt(e.n, mat);
    // 台に落ちる影。高いほど、うすく広く
    const high = e.pos.y - stage.TABLE - .1;
    if (e.state === PEELED && high < 1.6) { const w = .34 + high * .25; mat.makeScale(w, 1, w); mat.setPosition(e.pos.x - stage.SUN.x / stage.SUN.y * (high + .08), stage.TABLE + .006 - high * .001, e.pos.z - stage.SUN.z / stage.SUN.y * (high + .08)); } else mat.makeScale(zero, zero, zero);
    blobMesh.setMatrixAt(e.n, mat);
    let g = 0;
    if (reveal && e.state === ROOTED) reveal.fams.forEach((f, i) => { if ((e.n - reveal.eye.n) % f.k === 0 && Math.abs(e.y - reveal.eye.y) < reveal.reach) g = Math.max(g, reveal.w[i]); });
    e.glow = (e.glow || 0) + (g - (e.glow || 0)) * (1 - Math.exp(-16 * dt));
    const b = 1 + e.glow * 2.2, dim = 1 - U.uDim.value * (1 - e.glow); col.setRGB(b * dim, b * .9 * dim, b * .7 * dim); eyeMesh.setColorAt(e.n, col);
  }
  for (const a of eyes) {
    const b = a.above;
    if (!b) { mat.makeScale(zero, zero, zero); linkMesh.setMatrixAt(a.n, mat); continue; }
    vx.subVectors(b.pos, a.pos); const l = vx.length() || 1e-4; vx.divideScalar(l);
    vy.addVectors(a.up, b.up); vy.addScaledVector(vx, -vy.dot(vx)).normalize(); vz.crossVectors(vx, vy);
    const w = Math.min(1, .3 + (clock - a.linkAt) * 6); mat.makeBasis(vx, vy, vz).scale(tmp2.set(l, w, w)); mat.setPosition(a.pos); linkMesh.setMatrixAt(a.n, mat);
  }
  for (let i = 0; i < 40; i++) {
    const d = drops[i]; let s = zero;
    if (d && d.life > 0) { d.life -= dt; d.v.y -= 9 * dt; d.p.addScaledVector(d.v, dt); s = Math.max(zero, d.life * 1.3); stir(.1); }
    mat.makeScale(s, s, s); if (d) mat.setPosition(d.p); dropMesh.setMatrixAt(i, mat);
  }
}

// ================================================================ 毎コマ
let last = 0, drawn = 0, realDt = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000, dt = clamp(raw, .001, .05); last = now; clock += dt;
  if (screen === 'title') { if (LITE && now - drawn < 30) return; phi += dt * .22; stir(.1); } // 題名の画面は、ゆっくり回す
  if (clock > awake) return; // 動いていない時は描かない（電池と発熱のため）
  const step2 = screen === 'title' ? Math.min(.05, (now - drawn) / 1000) : dt; drawn = now;
  if (screen !== 'title') stage.watchSpeed(raw);
  tick(step2, raw);
}
function tick(dt, real = dt) {
  realDt = real;
  if (ptr && mode) {
    if (mode.type === 'carve') { carveStep(dt); stir(.3); }
    else if (mode.type === 'pull') { pullStep(); stir(.3); }
    else if (mode.type === 'turn') { const d = (ptr.x - mode.x) / stage.pxPerUnit; mode.x = ptr.x; phi += d; spin = spin * .6 + d / dt * .4; stir(.3); }
  } else if (Math.abs(spin) > .02) { phi += spin * dt; spin *= Math.exp(-3.5 * dt); stir(.1); }
  if (phiTo !== null) { const d = phiTo - phi; phi += d * (1 - Math.exp(-4.5 * dt)); stir(.1); if (Math.abs(d) < .004) phiTo = null; }
  if (final) finalStep();
  for (const r of ropes) { peelStep(r, dt); ropePhysics(r, dt); }
  pose(dt);
  stage.uploadGroove(groove); stage.render(phi);
}

// ================================================================ ボタン
function toast(s) { const e = $('toast'); e.textContent = s; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 1600); }
function openBox(id) { $(id).showModal(); }
function wire() {
  const cv = $('stage');
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  let sized; addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(() => { stage.resize(); stir(); }, 120); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) snd.hush(); else { snd.wake(); stir(); } });
  const turn = d => { if (screen === 'play' && !ptr) { phiTo = (phiTo ?? phi) + d; stir(); } };
  addEventListener('wheel', e => { if (!document.querySelector('dialog[open]')) turn(-(e.deltaY || e.deltaX) * .0025); }, { passive: true });
  addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowLeft') turn(-.4); if (e.key === 'ArrowRight') turn(.4); });
  document.querySelectorAll('.close').forEach(b => b.onclick = () => b.closest('dialog').close());
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  $('start').onclick = () => { snd.wake(); newFruit(); show('play'); };
  $('how').onclick = () => openBox('howBox');
  $('langOpen').onclick = $('gear').onclick = () => { document.querySelector('#setBox .row').hidden = screen === 'title'; openBox('setBox'); };
  $('done').onclick = () => { snd.wake(); if (!final && !ropes.some(r => !r.done)) finale(); };
  $('again').onclick = $('restart').onclick = () => { snd.wake(); $('setBox').close(); newFruit(); show('play'); };
  $('home').onclick = () => { $('setBox').close(); newFruit(); show('title'); };
  $('optSound').onchange = e => { snd.setSound(e.target.checked); store.set('sound', +e.target.checked); };
  $('optPale').onchange = e => { setPale(e.target.checked); store.set('pale', +pale); };
  $('optLang').onchange = e => { store.set('lang', e.target.value); setLang(e.target.value); };
  $('share').onclick = share;
}
function setPale(v) { pale = v; stage.setPale(v); stir(); }
async function share() {
  const url = 'https://techgymjp.github.io/pineapple/' + (lang === 'ja' ? '' : lang + '/');
  const words = fmt(t.shareText, { p: percent(), n: left }) + ' #techgym';
  if (LITE && navigator.share) { try { await navigator.share({ text: words, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  open('https://x.com/intent/post?text=' + encodeURIComponent(words) + '&url=' + encodeURIComponent(url), '_blank', 'noopener');
}

// ================================================================ 始まり
async function boot() {
  $('optLang').append(...LANGS.map(([c, n]) => new Option(n, c)));
  // 言語つきのURLはその言語。最初のURLは、前に選んだ言語か、端末の言語
  setLang(root.hasAttribute('data-auto') ? (text[store.get('lang')] ? store.get('lang') : pick(navigator.languages || [navigator.language])) : root.lang);
  await new Promise(r => requestAnimationFrame(() => setTimeout(r))); // 先に題名を見せる
  try { stage = createStage($('stage')); } catch (e) { console.error(e); $('startText').textContent = t.noGL; return; }
  V3 = stage.THREE.Vector3; [tmp, tmp2, vx, vy, vz] = Array.from({ length: 5 }, () => new V3()); mat = new stage.THREE.Matrix4(); col = new stage.THREE.Color();
  if (store.get('sound') === '0') { $('optSound').checked = false; snd.setSound(false); }
  newFruit(); stage.resize(); wire();
  if (store.get('pale') === '1') { $('optPale').checked = true; setPale(true); }
  tick(.016);
  await snd.prepare(p => { $('bar').style.transform = `scaleX(${p})`; });
  loaded = true; $('start').disabled = false; $('startText').textContent = t.start;
  requestAnimationFrame(n => { last = drawn = n; frame(n); });
}
// 自動で遊んで確かめるための窓口（tools/play.mjs）
window.__pine = {
  get s() { return { screen, left, chains, phi, mode: mode?.type, off: mode?.off, speed: mode?.speed, percent: percent(), weak: eyes.filter(e => e.weak).length, loose: eyes.filter(e => e.state === LOOSE).length, ratio: stage.ratio, busy: ropes.some(r => !r.done), bx: mode?.x, by: mode?.y }; },
  eyeAt: n => { const e = eyes[n], p = stage.toScreen(e.theta + phi, e.y); return { x: p.x, y: p.y, front: Math.cos(e.theta + phi), state: e.state, wx: Math.sin(e.theta + phi) }; },
  ahead: (dy) => { const m = mode, y = m.h + dy, th = m.eye.theta + m.f.slope * (y - m.eye.y); const p = stage.toScreen(th + phi, clamp(y, -HALF, HALF)); return { x: p.x, y: p.y }; },
  turnTo: v => { phi = v; stir(); }, groove, eyes, lineOf, families, stir, tick, get gl() { return stage.renderer; },
};
boot();
