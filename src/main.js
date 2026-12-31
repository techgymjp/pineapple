// 遊びの決まり：葉と底を切る → 皮をむく → 目に触れて道を選ぶ → 彫る → はがす → 1周して渦に開く
// 手でちぎる実は、つまむ → 引き抜く だけ
import { CONFIG as C } from './config.js';
import { TAU, HALF, wrap, radiusAt, eyes as LAYOUT, families, kind, G, setFruit, along, pathError, surfaceDist, lineOf } from './lattice.js';
import { Groove, LITE } from './groove.js';
import { createStage, FLOOR, CAP, discAt } from './scene.js';
import * as snd from './sound.js';
import { ads, native, plugin } from './ads.js';
import { LANGS, RTL, text, pick, pageTitle } from './i18n.js';

const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const store = { get(k) { try { return localStorage.getItem('pineapple.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('pineapple.' + k, v); } catch {} } };
const buzz = ms => { try { navigator.vibrate?.(ms); } catch {} };
const root = document.documentElement;
const ROOTED = 0, LOOSE = 1, PEELED = 2;

// ================================================================ 言語
let lang, t, lastStars = 0;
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
let eyes = LAYOUT.map(e => ({ ...e }));
let loaded = false, stage, V3;
let phi = 0, phiTo = null, spin = 0, screen = 'title', left = eyes.length, chains = 0, mode = null, ropes = [], ropeNow = null;
let guideMode = 'auto', skill = 0, misses = 0, reads = 0; // 光る道の出し方と、慣れの度合い
// phase：'top' 葉と底を切る、'skin' 皮をむく、'carve' 彫ってはがす、'pluck' ちぎる
let phase = 'carve', no = 0, plucking = false, best = 0, used = {}, caps = [], lift = 0, open = 0, tilt = 0, chips = [], pickNo = 0;
// 点と目標。gold=今の金の目（番号の組）、golds=これまでの成否
let daily = '', time = 0, timing = false, score = 0, combo = 0, gold = null, golds = [], rng = Math.random, goal = null, shownScore = 0;
let snap = null, undo = null, redos = 0, goldWait = 0, redoWait = 0; // 金の目のやり直し（アプリだけ）
let reveal = null, fade = 0, final = null, clock = 0, awake = 0, pale = false;
const stir = (s = .5) => { awake = Math.max(awake, clock + s); };
const fmt = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);

/** 今の慣れに合った、光る道の出し方 */
function guideNow() {
  const g = C.guides;
  if (guideMode === 'on') return g[0];
  const best = guideMode === 'off' ? g.at(-1) : g.findLast(o => skill >= o.from);
  return guideMode === 'auto' && misses >= C.helpAfterMisses ? { ...best, show: Math.max(best.show, g[1].show) } : best;
}
const reading = () => guideNow().show === 0;
const seeded = a => () => { a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/** この実で星をもらう条件 */
const goalNow = () => { const k = daily ? 3 : no; return { flesh: Math.min(C.goalFlesh + k, C.goalFleshMax), gold: Math.min(C.goldRounds, C.goalGold + Math.floor(k / 4)), size: k < 3 ? 3 : 4 }; };
const starsNow = () => [percent() >= goal.flesh, left === 0, golds.filter(Boolean).length >= goal.gold];

// ================================================================ 金の目：全部を1本でつなげる道を読む
/** 次の組を出す。まだ全部の目が残っている道から選ぶ */
function nextGold() {
  gold = null; if (golds.length >= C.goldRounds) return refresh();
  const all = [];
  for (const f of families) for (let l = 0; l < f.k; l++) {
    let run = []; const flush = () => { if (run.length >= goal.size + 1) all.push(run); run = []; };
    for (const n of lineOf(l, f.k)) { if (eyes[n].state === ROOTED) run.push(n); else flush(); } flush();
  }
  if (!all.length) return refresh();
  // 前と違う向きの道を選びやすくする
  const k = f => f[1] - f[0], last = golds.k, pool = all.filter(f => k(f) !== last), run = (pool.length ? pool : all)[Math.floor(rng() * (pool.length || all.length))];
  // つながりが見えすぎないように、1つおきに置く。ただし正面から見える範囲に収める
  const gap = run.length >= goal.size * 2 && Math.abs(families.find(f => f.k === k(run)).dTheta) * goal.size * 2 < 2 ? 2 : 1, span = (goal.size - 1) * gap, at = Math.floor(rng() * (run.length - span));
  golds.k = k(run); gold = { ids: Array.from({ length: goal.size }, (_, i) => run[at + i * gap]), at: clock };
  const mid = eyes[gold.ids[gold.ids.length >> 1]]; if (mode?.type !== 'turn') phiTo = phi + wrap(-mid.theta - phi); snd.play('reveal'); // 指で回している時は、じゃましない
  refresh(); stir(1);
  if (ads.available) snap = keep();
}
/** 金の目が出た時の様子を、まるごと取っておく */
const keep = () => ({ depth: groove.depth.slice(), rind: groove.rind.slice(), removed: groove.removed, skin: groove.skin, score, combo, golds: [...golds], k: golds.k, ids: gold.ids, left, chains, best, used: { ...used }, time, misses, phi: phiTo ?? phi, ropes: [...ropes],
  eyes: eyes.map(e => ({ state: e.state, fam: e.fam, weak: e.weak, minD: e.minD, near: e.near, just: e.just, bornAt: e.bornAt, linkAt: e.linkAt, old: e.old, above: e.above?.n, below: e.below?.n })) });
/** 取っておいた様子に戻す。同じ金の目に、もう一度いどめる */
function restore(s) {
  clearTimeout(goldWait); ptr = mode = reveal = ropeNow = null; spin = 0;
  groove.depth.set(s.depth); groove.rind.set(s.rind); groove.removed = s.removed; groove.skin = s.skin; groove.all();
  ({ score, combo, left, chains, best, time, misses } = s); used = { ...s.used }; ropes = [...s.ropes]; golds = [...s.golds]; golds.k = s.k;
  s.eyes.forEach((q, n) => Object.assign(eyes[n], q, { above: eyes[q.above] ?? null, below: eyes[q.below] ?? null }));
  gold = { ids: s.ids, at: clock }; snap = s; phiTo = phi + wrap(s.phi - phi); snd.play('reveal'); refresh(); stir(2);
}
function hideRedo() { clearTimeout(redoWait); undo = null; $('redo').hidden = true; }
function offerRedo() {
  hideRedo(); if (!snap || redos >= C.redoMax || !ads.canReward) return; undo = snap;
  redoWait = setTimeout(() => { if (screen !== 'play' || final || !ads.canReward) return hideRedo(); $('redo').hidden = false; redoWait = setTimeout(hideRedo, C.redoShow * 1000); }, C.redoWait * 1000);
}
async function redo() {
  const s = undo, no1 = no; hideRedo(); if (!s) return;
  if (await ads.reward() && screen === 'play' && !final && no === no1) { restore(s); redos++; }
}

/** 鎖が取れた時に、金の目がそろっていたかを見る */
function judgeGold(r) {
  if (gold?.done) return false; // 取ったばかり。次の金の目が出るまでは、数えない
  if (gold) {
    const got = gold.ids.filter(n => r.ids.some(e => e.n === n)).length, gone = gold.ids.some(n => eyes[n].state === PEELED);
    if (got === gold.ids.length) { gold.done = true; golds.push(true); let run = 0; for (let i = golds.length - 1; i >= 0 && golds[i]; i--) run++; addScore(C.goldPoints * run, r.head, true); snd.play('gold'); buzz(40); drip(r.head, 12, 1); hideRedo(); goldWait = setTimeout(() => gold && !final && nextGold(), 700); return true; }
    if (gone) { golds.push(false); offerRedo(); nextGold(); return true; }
    return false;
  }
  if (!golds.length && phase === 'carve') { nextGold(); return true; }
  return false;
}
const clockText = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** 最初に触れた時から、最後の1つを取るまで。設定や遊び方を開いている間は止まる */
function countTime(dt) {
  if (!timing || final || ads.showing || screen !== 'play' || document.querySelector('dialog[open]')) return;
  time += Math.min(dt, 1); const s = clockText(time); if ($('time').textContent !== s) $('time').textContent = s;
}
function addScore(n, at, big) {
  score += n; tmp2.copy(at).project(stage.camera);
  pop('+' + n, (tmp2.x + 1) / 2 * innerWidth, (1 - tmp2.y) / 2 * innerHeight, big ? 'big' : ''); refresh();
}
function pop(text, x, y, cls = '') {
  const e = document.createElement('b'); e.textContent = text; e.className = cls; e.style.left = clamp(x, cls === 'big' ? 90 : 60, innerWidth - (cls === 'big' ? 90 : 60)) + 'px'; e.style.top = clamp(y, 120, innerHeight - 130) + 'px';
  $('pops').append(e); setTimeout(() => e.remove(), 1100);
}

/** 今の番号の実を、むく前の姿で置く。skip は確かめる時だけ使う */
function newFruit(skip = false) {
  const day = daily ? [...daily].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) : 0; rng = daily ? seeded(day) : Math.random;
  const id = plucking ? 'pluck' + (no % 2 ? '-m' : '') : C.order[daily ? Math.floor(rng() * C.order.length) : no < C.order.length ? no : 1 + (no - 1) % (C.order.length - 1)], [name, m] = id.split('-');
  const twist = daily ? rng() : .3; setFruit(name, !!m, twist); if (stage) stage.setFruit(id + twist);
  snap = undo = null; redos = 0; clearTimeout(goldWait); hideRedo();
  time = 0; timing = false; $('time').textContent = '';
  score = shownScore = combo = 0; gold = null; golds = []; goal = goalNow();
  eyes = LAYOUT.map(e => ({ ...e, pos: V3 && new V3(), prev: V3 && new V3(), up: V3 && new V3() }));
  phase = kind.pluck ? 'pluck' : skip ? 'carve' : 'top'; groove.reset(phase !== 'carve'); if (kind.pluck) groove.makeCells();
  caps = [1, -1].map(dir => ({ dir, on: phase === 'top' || (kind.pluck && dir > 0), x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, turn: 0 }));
  ropes = []; ropeNow = mode = reveal = final = null; left = eyes.length; chains = best = 0; used = {}; chips = []; fade = open = tilt = 0; lift = phase === 'top' ? .27 : 0; phiTo = null; spin = 0; pickNo = 0;
  for (const e of eyes) Object.assign(e, { state: ROOTED, fam: null, weak: false, minD: 9, near: false, above: null, below: null, bornAt: -9, linkAt: -9 });
  if (stage) { stage.U.uFlow.value = -9; stage.U.uCount.value.w = 0; stage.knife.visible = false; }
  $('count').textContent = ''; $('count').style.visibility = ''; refresh(); stir(1);
}
function refresh() {
  if (!t) return;
  $('remain').textContent = phase === 'top' || phase === 'skin' ? '' : fmt(t.remain, { n: left });
  $('done').hidden = phase === 'top' || phase === 'skin';
  const early = phase === 'top' || phase === 'skin', game = !kind.pluck && screen === 'play';
  $('score').textContent = early || kind.pluck ? '' : score.toLocaleString('en');
  $('golds').replaceChildren(...(early || kind.pluck ? [] : Array.from({ length: C.goldRounds }, (_, i) => { const e = document.createElement('i'); e.className = golds[i] === true ? 'on' : golds[i] === false ? 'off' : i === golds.length && gold ? 'now' : ''; return e; })));
  $('goals').hidden = !(early && game);
  if (goal && early) $('goals').replaceChildren(...[daily || `No. ${no + 1}`, `★ ${t.flesh} ${goal.flesh}%+`, `★ ${t.missed} 0`, `★ ${t.gold} ${goal.gold}+`].map(v => { const e = document.createElement('span'); e.textContent = v; return e; }));
  let h = '';
  if (screen === 'play' && phase !== 'carve') h = phase === 'top' ? t.hCut : phase === 'skin' ? t.hSkin : eyes.length - left < 3 ? t.hPluck : '';
  else if (screen === 'play') {
    const ready = eyes.some(e => e.state === LOOSE && lineReady(e));
    if (mode?.type === 'touch' && !mode.loose) h = reading() ? (reads < 2 ? t.hRead : '') : chains < 2 ? t.hTrace : '';
    else if (mode) h = mode.type === 'pull' && !ropeNow && chains < 2 ? t.hPull : '';
    else if (ready) h = chains < 3 ? t.hPull : '';
    else if (gold && !golds.includes(true)) h = t.hGold;
    else if (chains < 1) h = t.hTouch;
    else if (chains < 3) h = t.hTurn;
  }
  if ($('hint').textContent !== h) $('hint').textContent = h;
}
const banner = () => ads.banner(screen === 'title' || screen === 'result' || !!document.querySelector('dialog[open]'));
function show(s) { screen = s; document.body.dataset.screen = s; $('result').hidden = s !== 'result'; if (s !== 'play') hideRedo(); banner(); refresh(); stir(1); }

// ================================================================ 目のつながり
const lineReady = e => lineOf(e.n, e.fam.k).every(n => eyes[n].state === PEELED || (eyes[n].state === LOOSE && !eyes[n].weak));
function unlink(e) {
  if (e.above) { e.above.below = null; e.above = null; }
  if (e.below) { e.below.above = null; e.below = null; }
}
function tryLink(e, dir) {
  const f = e.fam;
  for (let i = 1, n = e.n + dir * f.k; n >= 0 && n < eyes.length; i++, n += dir * f.k) {
    const o = eyes[n];
    if (o.state === PEELED) continue;
    if (o.state !== LOOSE || o.fam !== f) return;
    if (!groove.joined(e, along(f, e.y, o.y), o.y - e.y, G.grooveDepth * C.linkMinDepth, G.weakWidth)) return;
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
  if (screen === 'final' && final) { final.rate = 3; return; } // さわると、早送り
  if (screen !== 'play' || ptr || ev.button > 0) return;
  snd.wake(); ev.preventDefault();
  ptr = { id: ev.pointerId, ...at(ev) }; ptr.x0 = ptr.x; ptr.y0 = ptr.y;
  try { $('stage').setPointerCapture(ev.pointerId); } catch {}
  phiTo = null; spin = 0; timing = true;
  if (phase === 'top') return startCut();
  const h = phase === 'skin' ? rindAim() : stage.surface(ptr.x, ptr.y);
  if (phase === 'skin' && h) { mode = { type: 'skin', theta: h.theta, y: h.y > HALF - .35 ? HALF : h.y < -HALF + .3 ? -HALF : h.y, x: ptr.x, sy: ptr.y, speed: 4, cut: 0 }; refresh(); return stir(); }
  const e = phase !== 'skin' && h.hit && nearestEye(h, phase === 'pluck' ? .4 : G.pickRadius);
  if (e && phase === 'pluck') { mode = { type: 'pick', eye: e, x: ptr.x, y: ptr.y, tension: 0 }; snd.play('weak'); buzz(5); return stir(); }
  if (!e) mode = { type: 'turn', x: ptr.x };
  else {
    const loose = e.state === LOOSE && !e.weak;
    mode = { type: 'touch', eye: e, loose };
    if (!loose) { const g = guideNow(); reveal = { eye: e, reach: 0, fams: families, w: [1, 1, 1], show: g.show, vis: g.show > 0 ? 1 : 0 }; mode.guide = g; if (g.show) snd.play('reveal'); buzz(5); }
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
  if (mode?.type === 'skin') endSkin();
  if (ropeNow) {
    if (mode?.type === 'held') { const e = ropeNow.ids[0]; e.prev.set(e.pos.x - (Math.random() - .5) * .07, e.pos.y - .02, e.pos.z - Math.random() * .03); } // つぶは、少しずつ違う所へ転がる
    ropeNow.held = false; ropeNow = null;
  }
  mode = null; snd.carve(0); stage.knife.visible = false; refresh(); stir(2);
}

/** 画面の上での、道の向き */
function screenDir(e, f, sign) {
  const a = stage.toScreen(e.theta + phi, e.y), ax = a.x, ay = a.y, k = .5 * sign, b = stage.toScreen(e.theta + phi + along(f, e.y, e.y + f.dy * k), e.y + f.dy * k);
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
      if ((v.x * dx + v.y * dy) / d > .82) { const g = guideNow(); reveal = { eye: e, reach: 9, fams: families, w: families.map(f => +(f === e.fam)), show: g.show, vis: g.show > 0 ? 1 : 0 }; mode.guide = g; return beginCarve(e, e.fam, v); }
    }
    return armPull(chainOf(e), e);
  }
  let best = -2, bf, bv;
  for (const f of families) for (const s of [1, -1]) { const v = screenDir(e, f, s), c = (v.x * dx + v.y * dy) / d; if (c > best) { best = c; bf = f; bv = v; } }
  reveal.w = families.map(f => f === bf ? 1 : .35);
  if (d >= C.decidePx) beginCarve(e, bf, bv);
}

// ================================================================ 葉と底を切る
function startCut() {
  // 近い方の切り口をねらう。横に、実の幅の半分ほど動かせば切れる
  const c = caps.filter(o => o.on).map(o => ({ o, y: stage.toScreen(0, o.dir * HALF).y - lift * stage.pxPerUnit })).sort((a, b) => Math.abs(a.y - ptr.y) - Math.abs(b.y - ptr.y))[0];
  mode = { type: 'cut', cap: c.o, line: c.y, x: ptr.x, p: 0 }; stir();
}
function cutStep() {
  const m = mode, u = stage.pxPerUnit, near = Math.abs(ptr.y - m.line) < u * .7;
  if (!near) m.x = ptr.x;
  m.p = clamp(Math.abs(ptr.x - m.x) / (u * .8), 0, 1);
  stage.onPlane(ptr.x, near ? m.line : ptr.y, 1, stage.knife.position); stage.knife.visible = true; snd.carve(near ? m.p * 4 : 0, true);
  if (m.p >= 1) { flyCap(m.cap, Math.sign(ptr.x - m.x)); stage.knife.visible = false; mode = null; if (!caps.some(o => o.on)) { phase = 'skin'; } refresh(); }
}
function flyCap(c, side) {
  Object.assign(c, { on: false, vx: side * 3.4, vy: c.dir > 0 ? 2.6 : .4, vz: 2.2, turn: -side * 5, y: 0 }); snd.carve(0); snd.play('zaku'); buzz(30); place(tmp, 0, c.dir * HALF, 0); drip(tmp, 9, 1); stir(2);
}

// ================================================================ 皮をむく
/** 指の下の皮。実の上や下の外からなぞり始めても、むけるようにする */
function rindAim() {
  const h = stage.surface(ptr.x, ptr.y), x = (ptr.x - innerWidth / 2) / stage.pxPerUnit; if (h.hit) return h;
  if (Math.abs(x) > .95) return null;
  return { theta: Math.asin(x), y: ptr.y < stage.toScreen(0, 0).y ? HALF : -HALF };
}
function skinStep(dt) {
  const m = mode, h = rindAim() || { theta: m.theta, y: m.y }, y = h.y > HALF - .14 ? HALF : h.y < -HALF + .22 ? -HALF : h.y, d = Math.abs(y - m.y);
  m.speed += (d / clamp(realDt, .001, .25) - m.speed) * (1 - Math.exp(-dt / .09)); m.theta += (h.theta - m.theta) * (1 - Math.exp(-12 * dt));
  if (d > .004) {
    // 速いと緑が残り、とても遅いと実まで厚くむける
    const cut = groove.skinStrip(m.theta - phi, m.y, y, C.peelWidth * Math.min(1, .8 + m.cut), .7 * smooth(C.peelFast * .7, C.peelFast * 1.4, m.speed), .03 * smooth(C.peelSlow, C.peelSlow * .35, m.speed));
    m.cut += d; m.chip = (m.chip || 0) + (cut ? d : 0); m.y = y;
    if (m.chip > .24) { m.chip = 0; place(tmp, m.theta, y, .08); chips.push({ p: tmp.clone(), v: new V3(Math.sin(m.theta) * 1.2 + (Math.random() - .5), .5, 1.5), a: m.theta, r: 0, w: (Math.random() - .5) * 9, life: 1.6 }); if (chips.length > 26) chips.shift(); }
    if (cut && Math.random() < .3) { place(tmp, m.theta, y, 0); drip(tmp, 1, 1); }
  }
  snd.carve(d > .004 ? m.speed * .8 : 0, true);
  place(stage.knife.position, m.theta, y, .02); stage.knife.visible = true;
  if (groove.skin < C.peelEnough) endSkin(); else if (m.cut > .9 && (y <= -HALF + .12 || y >= HALF - .12)) { nextRind(); m.cut = 0; }
}
function endSkin() {
  snd.carve(0); stage.knife.visible = false; mode = null;
  if (groove.skin < C.peelEnough) { groove.clearRind(); phase = 'carve'; snd.play('free'); buzz(18); phiTo = null; if (no || daily) nextGold(); } else nextRind();
  refresh(); stir();
}
/** 皮が残っている所を、正面へ回す。むいた帯のすぐとなりを選び、細い残りを作らない */
function nextRind() {
  const N = 120, col = [], half = Math.round(C.peelWidth * .82 / TAU * N), all = [];
  for (let i = 0; i < N; i++) { let n = 0; for (let j = 0; j < 14; j++) n += groove.rindAt((i + .5) / N * TAU, -HALF + (j + .5) / 14 * 2 * HALF); col.push(n); }
  for (let i = 0; i < N; i++) { let n = 0; for (let a = -half; a <= half; a++) n += col[(i + a + N) % N]; all.push({ n, d: wrap(-(i + .5) / N * TAU - phi) }); }
  const max = Math.max(...all.map(o => o.n)); phiTo = phi + all.filter(o => o.n >= max * .93).sort((a, b) => Math.abs(a.d) - Math.abs(b.d))[0].d;
}

// ================================================================ ちぎる
function pickStep() {
  const m = mode, e = m.eye; m.tension = clamp(Math.hypot(ptr.x - m.x, ptr.y - m.y) / stage.pxPerUnit / .4, 0, 1);
  if (m.tension < 1) return;
  e.state = PEELED; e.no = pickNo++; left--; groove.pluck(e, C.pluckDepth); snd.play('poko' + e.n % 5); buzz(22); drip(e.pos, 7, 1);
  ropeNow = { ids: [e], p: 1, acc: 0, held: true, done: true, head: e.pos.clone(), age: 0, side: 1, x: m.x, y: m.y }; ropes.push(ropeNow); if (ropes.length > 16) ropes.shift();
  mode = { type: 'held' }; phiTo = null; if (!left) finale(); else faceRest(); refresh();
}

/** 葉、底、落ちる皮を置く */
function poseParts(dt) {
  for (const c of caps) {
    const g = c.dir > 0 ? stage.crown : stage.base; g.visible = c.on || c.y > -6 && c.vz > 0;
    if (!g.visible) continue;
    if (c.on) { c.a = phi; g.rotation.set(0, phi, mode?.type === 'cut' && mode.cap === c ? .05 * mode.p : 0); g.position.set(0, c.dir * HALF + lift, 0); continue; }
    c.vy -= 9 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; g.rotation.z += c.turn * dt; g.position.set(c.x, c.dir * HALF + c.y + .27, c.z); stir(.1);
  }
  if (phase !== 'top' && !final && screen !== 'result' && lift > 0) { lift = Math.max(0, lift - dt * 2.4); if (!lift) { snd.play('thud'); buzz(12); } stir(.1); }
  for (let i = 0; i < 26; i++) {
    const c = chips[i]; if (!c || c.life <= 0) { mat.makeScale(1e-5, 1e-5, 1e-5); stage.chipMesh.setMatrixAt(i, mat); continue; }
    c.life -= dt; c.v.y -= 8 * dt; c.p.addScaledVector(c.v, dt); c.r += c.w * dt; if (c.p.y < FLOOR && c.v.y < 0) { c.p.y = FLOOR; c.v.set(0, 0, 0); c.w = 0; }
    vy.set(Math.sin(c.r) * .4, Math.cos(c.r), Math.sin(c.r)).normalize(); vz.set(Math.sin(c.a), 0, Math.cos(c.a)); vx.crossVectors(vy, vz).normalize(); vz.crossVectors(vx, vy);
    const q = Math.min(1, c.life * 3); mat.makeBasis(vx, vy, vz).scale(tmp2.setScalar(q)); mat.setPosition(c.p); stage.chipMesh.setMatrixAt(i, mat); stir(.1);
  }
}

// ================================================================ 彫る
function beginCarve(e, f, dir) {
  const s = stage.toScreen(e.theta + phi, e.y);
  reveal.w = families.map(o => o === f ? 1 : 0);
  const guide = mode.guide;
  mode = { type: 'carve', guide, slack: s.x - hold(s.x, 0), opened: false, world: e.theta + phi, run: 0, bad: 0, seed: Math.random() * 99, eye: e, f, dir, ox: s.x - ptr.x0, oy: s.y - ptr.y0, x: s.x, y: s.y, extra: s.x - hold(s.x, 0), theta: e.theta, h: e.y, speed: 0, off: false, touched: new Set() };
  cutAt(e.theta, e.y, 1); refresh();
}
/** 指が横へ離れても、刃は正面から離れない */
function hold(x, slack) {
  const c = innerWidth / 2, k = C.frontHold * stage.pxPerUnit;
  return clamp(x - slack, c - k, c + k);
}
function carveStep(dt) {
  const m = mode, f = m.f, travel = Math.hypot(ptr.x - ptr.x0, ptr.y - ptr.y0), k = smooth(0, 90, travel);
  // 端の方から彫り始めた時は、実を回して刃を正面へ運ぶ
  const w0 = stage.surface(m.x, m.y).theta, ease = m.extra * (1 - Math.exp(-5 * dt)); m.extra -= ease; m.x -= ease;
  const turned = stage.surface(m.x, m.y).theta - w0; phi += turned; m.world += turned;
  // 行き過ぎた分は覚えておき、指を戻したらすぐ刃も戻るようにする
  const wish = ptr.x + m.ox * (1 - k) + m.dir.x * C.bladeLeadPx * k, held = hold(wish, m.slack), shove = (wish - held - m.slack) / stage.pxPerUnit * m.guide.push; m.slack = wish - held;
  const tx = held + m.extra, ty = ptr.y + m.oy * (1 - k) + m.dir.y * C.bladeLeadPx * k;
  const a = 1 - Math.exp(-dt / C.fingerSmooth), gx = (tx - m.x) * a, gy = (ty - m.y) * a;
  const steps = Math.max(1, Math.ceil(Math.hypot(gx, gy) / (stage.pxPerUnit * .04)));
  const slice = clamp(realDt, .001, .25) / steps; let h; // 速さは実際の時間で測る（遅い端末でも同じ判定にする）
  for (let i = 0; i < steps && mode === m; i++) {
    m.x += gx / steps; m.y += gy / steps; phi -= shove / steps;
    h = stage.surface(m.x, m.y);
    const y = clamp(h.y, -HALF - .05, HALF + .05), adv = along(f, m.h, y);
    // 指が正面から離れるほど、指のかわりに実が回って進む
    const ahead = h.theta * Math.sign(adv);
    // 彫り始めは、指が自分で横へ進んだ分を引く（引かないと二重に進んで行き過ぎる）
    const own = m.opened ? 0 : clamp((h.theta - m.world) * Math.sign(adv), 0, Math.abs(adv)) * Math.sign(adv);
    m.world = h.theta; if (m.guide.drift && (Math.abs(m.slack) > 1 || m.run > 1.8)) m.opened = true; // 光がない時は、ここから先は自分で合わせる
    phi -= (adv - own) * smooth(-.25, C.frontAngle, ahead);
    let th = h.theta - phi, ds = surfaceDist(th, y, m.theta, m.h);
    const err = pathError(th, y, m.eye, f);
    m.run += ds;
    // 光る道がない時は、刃が少しずつ流れる。目を見て、指で合わせる
    const flow = m.guide.drift * Math.min(1, m.run) * (Math.sin(m.run * 1.15 + m.seed) + .5 * Math.sin(m.run * .47 + m.seed * 2.3)) / 1.2 * G.s * ds / f.sin / radiusAt(y);
    const fix = (Math.abs(err) < .6 ? err * (1 - Math.exp(-ds / (m.guide.settle * Math.min(1, G.s) * (kind.bend ? .4 : 1)))) : 0) + flow; phi += fix; th -= fix;
    ds = surfaceDist(th, y, m.theta, m.h);
    m.speed += (ds / slice - m.speed) * (1 - Math.exp(-slice / .07));
    m.off = Math.abs(pathError(th, y, m.eye, f)) * f.sin > G.weakWidth * .8;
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
  groove.stamp(theta, y, G.grooveHalfWidth * (m.off ? 1.15 : 1), G.grooveDepth * deep * (m.off ? C.gouge : 1));
  for (const e of eyes) {
    if (Math.abs(e.y - y) > .3 || e.state === PEELED || (e.state === LOOSE && !e.weak)) continue;
    const mine = (e.n - m.eye.n) % f.k === 0, d = surfaceDist(theta, y, e.theta, e.y);
    if (d < G.hitWidth * (mine ? 1 : .55) && deep > .55) { loosen(e, f, false); m.fresh = { e, d }; }
    else if (mine && e.state === ROOTED) {
      if (d < G.weakWidth) { e.near = true; m.touched.add(e); }
      else if (e.near && d > G.weakWidth + .03) loosen(e, f, true);
    }
  }
  // 目の真ん中を通れたかは、通り過ぎてから決まる
  if (m.fresh) {
    const { e } = m.fresh, d = surfaceDist(theta, y, e.theta, e.y); m.fresh.d = Math.min(m.fresh.d, d);
    if (d > m.fresh.d + .015 * G.s) { e.just = m.fresh.d < G.hitWidth * C.justWidth; m.fresh = null; if (e.just) { combo++; if (combo > 2) { const p = stage.toScreen(e.theta + phi, e.y); pop('×' + combo, p.x - 34, p.y - 34, 'mini'); } } else combo = 0; }
  }
  // 1本つながったら、指を離さずそのまま引ける
  if (m.eye.state === LOOSE && m.eye.fam === f && lineReady(m.eye)) {
    const chain = chainOf(m.eye);
    if (Math.abs(chain[0].y - y) < .2 || Math.abs(chain.at(-1).y - y) < .2) { endCarve(); armPull(chain, null, y); }
  }
}
function endCarve() {
  const m = mode;
  for (const e of mode.touched) if (e.state === ROOTED && e.near) loosen(e, mode.f, true);
  // しくじりが続いたら、次に触れた時だけ道を光らせる
  const bad = [...m.touched].some(e => e.weak) || m.run > .5 && lineOf(m.eye.n, m.f.k).some(n => { const e = eyes[n]; return e.state === ROOTED && (e.y - m.eye.y) * (e.y - m.h) < 0; });
  if (m.fresh) { m.fresh.e.just = m.fresh.d < G.hitWidth * C.justWidth; m.fresh = null; }
  if (bad) combo = 0;
  if (m.run > .5) { misses = bad ? misses + 1 : 0; if (!bad && !m.guide.show) reads++; }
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
  r.acc += dt * (C.chainSlow + (C.chainFast - C.chainSlow) * pull) * smooth(-.1, .35, r.age);
  while (r.acc >= 1 && !r.done) {
    r.acc--; const e = r.ids[r.p];
    if (e.weak) { // 浅い所で切れる。その目は、実に残る
      unlink(e); Object.assign(e, { state: ROOTED, weak: false, fam: null, near: false }); snd.play('snap'); buzz(25); finishRope(r); break;
    }
    e.state = PEELED; e.no = chains; left--; r.p++; used[e.fam.k] = (used[e.fam.k] || 0) + 1;
    groove.stamp(e.theta, e.y, .1 * G.s, G.grooveDepth * 1.12);
    snd.play('peel', Math.min(23, r.p - 1)); buzz(5); drip(e.pos, 6, 1);
    $('remain').textContent = fmt(t.remain, { n: left });
    if (r.p === n) { snd.play('free'); buzz(18); finishRope(r); }
  }
  // はがれる所が正面に来るように、実が回る
  if (!r.done) phi += wrap(-r.ids[r.p].theta - phi) * (1 - Math.exp(-9 * dt));
}
function finishRope(r) {
  r.done = true; r.doneAt = clock; r.size = r.p; best = Math.max(best, r.p);
  if (r.p >= C.chainCounts) { skill++; store.set('skill', skill); }
  // 切れた先は、別の鎖として実に残る
  const rest = r.ids[r.p]; if (rest && r.p) { const last = r.ids[r.p - 1]; if (last.above === rest) { last.above = rest.below = null; } else if (last.below === rest) { last.below = rest.above = null; } }
  r.ids = r.ids.slice(0, r.p);
  if (r.p) addScore(r.ids.reduce((a, e, i) => a + C.eyePoints * (i + 1) * (e.just ? 2 : 1), 0), r.head); // 長い鎖ほど、1つの目が高くなる
  const led = r.p && judgeGold(r);
  if (left === 0) finale(); else if (r.p && !led) { if (gold && gold.ids.every(n => eyes[n].state === ROOTED)) phiTo = phi + wrap(-eyes[gold.ids[gold.ids.length >> 1]].theta - phi); else faceRest(); }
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
  final = { q: left ? -.2 : -.9, rate: 1, from: null, turn: TAU + to, k: 0, shown: 0 };
  reveal = null;
  setTimeout(() => { if (final && screen === 'play') { ptr = null; mode = null; if (ropeNow) { ropeNow.held = false; ropeNow = null; } show('final'); } }, left ? 0 : 900);
}
/** 数える道：いちばん多くはがした向き。1本もはがしていなければ数えない */
const countK = () => kind.pluck ? (left < eyes.length ? families[1].k : 0) : +Object.keys(used).sort((a, b) => used[b] - used[a])[0] || 0;
function finalStep(dt) {
  const f = final, U = stage.U; f.q += dt * f.rate; stir();
  if (f.q < 0) return;
  if (f.from === null) { f.from = phi; snd.play('finale'); f.k = countK(); const c = caps[0]; if (c.on) flyCap(c, 1); }
  const s = clamp(f.q / C.finalSpinSeconds, 0, 1); phi = f.from + f.turn * (s * s * (3 - 2 * s));
  U.uFlow.value = -HALF - .3 + (2 * HALF + 2) * s;
  // 側面が開いて、真上から見た渦になる
  open = smooth(C.finalSpinSeconds, C.finalSpinSeconds + C.openSeconds, f.q); tilt = open * 1.4; lift = open * .36;
  const n = (f.q - C.finalSpinSeconds - C.openSeconds) / C.countSeconds;
  if (n > 0 && f.k) { // 道を1本ずつ光らせて数える
    const e = eyes[0], fam = families.find(o => o.k === f.k), c = Math.min(f.k, n * f.k); U.uCount.value.set(f.k, fam.slope, c, 1); U.uCountAt.value.set(e.theta, e.y);
    if (Math.ceil(c) > f.shown) { f.shown = Math.ceil(c); $('count').textContent = f.shown; snd.play('eye', Math.min(23, f.shown - 1)); }
    if (n >= 1 && !f.said) { f.said = true; $('count').textContent = fmt(t.count, { n: f.k }); snd.play('free'); buzz(20); }
  }
  if (n >= (f.k ? 1.35 : .1)) { const l = left; final = null; U.uFlow.value = -9; result(l); }
}
function result(n) {
  const words = n ? fmt(n < (lang === 'ja' ? 10 : 2) ? t.left[0] : t.left.at(-1), { n }) : t.clean;
  // 日本語は、読点の所だけで折り返す
  $('message').replaceChildren(...(lang === 'ja' ? words.split(/(?<=、)/) : [words]).map(w => { const s = document.createElement('span'); s.textContent = w; return s; }));
  $('rFlesh').textContent = percent() + '%'; $('rMissed').textContent = n;
  const plain = !!kind.pluck; $('rGold').parentNode.hidden = $('rScore').hidden = plain; $('result').classList.toggle('plain', plain); lastStars = 0;
  if (!plain) {
    if (!n) score += C.cleanPoints + Math.round(Math.max(0, C.parBase + C.parEye * eyes.length - time)) * C.timePoints; score += percent() * C.fleshPoints; refresh();
    const stars = starsNow(); lastStars = stars.filter(Boolean).length; $('rGold').textContent = golds.filter(Boolean).length;
    [['rFlesh', goal.flesh + '%+'], ['rMissed', '0'], ['rGold', goal.gold + '+']].forEach(([id, g], i) => { const d = $(id).parentNode; d.classList.toggle('star', stars[i]); d.dataset.goal = g; });
    const key = daily ? 'day.' + daily : 'best.' + no, old = +store.get(key) || 0, record = score > old; if (record) store.set(key, score);
    if (!daily) store.set('star.' + no, Math.max(lastStars, +store.get('star.' + no) || 0));
    $('rScore').replaceChildren(Object.assign(document.createElement('strong'), { textContent: score.toLocaleString('en') }), Object.assign(document.createElement('small'), { textContent: record && old ? t.record : old ? `${t.best} ${Math.max(old, score).toLocaleString('en')}` : t.score }));
    stage && lastStars === 3 && snd.play('gold');
  }
  // タイムの自己ベストは、目を全部取った時だけ、実の種類ごとに残す
  const tk = 'time.' + kind.name, was = +store.get(tk) || 0, sec = Math.floor(time), faster = !n && (!was || sec < was); if (faster) store.set(tk, sec);
  $('rTime').textContent = `${t.time} ${clockText(time)}` + (faster && was ? `  ${t.record}` : was ? `  (${t.best} ${clockText(was)})` : '') + (redos ? `  ${t.redo} ${redos}` : '');
  show('result'); fitCount();
}
/** 本数が結果の紙に隠れる時は、紙の中に出す */
function fitCount() {
  const c = $('count'), r = $('rCount'); if (screen !== 'result') return;
  r.hidden = true; c.style.visibility = ''; if (!c.textContent || c.offsetTop + c.offsetHeight <= $('result').offsetTop) return;
  r.textContent = c.textContent; r.hidden = false; c.style.visibility = 'hidden';
}
addEventListener('resize', fitCount);
const percent = () => Math.round(groove.remaining * 100);

// ================================================================ 画面へ反映
let tmp, tmp2, vx, vy, vz, vn, mat, turned, col;
const drops = []; let dropAt = 0, seen = 0;
function drip(p, n, dt) {
  if (dt < 1 && Math.random() > dt * 40) return;
  for (let i = 0; i < n; i++) drops[dropAt++ % 40] = { p: p.clone(), v: new V3((Math.random() - .5) * 2, Math.random() * 1.8 + .4, 1 + Math.random() * 1.4), life: .7 };
}
function place(out, theta, y, up) {
  let r = radiusAt(y) + up, h = y;
  if (open) { const a = open * Math.PI / 2, d = discAt(y); r = radiusAt(y) * (1 - open) + d * open + up * Math.cos(a); h = y * (1 - open) + up * Math.sin(a); }
  return lean(out.set(Math.sin(theta) * r, h, Math.cos(theta) * r), lift);
}
/** 渦に開く時、実をこちらへ倒す */
function lean(v, up = 0) { const c = Math.cos(tilt), q = Math.sin(tilt), y = v.y, z = v.z; v.y = y * c - z * q + up; v.z = y * q + z * c; return v; }

function pose(dt) {
  const { eyeMesh, plugMesh, blobMesh, linkMesh, dropMesh, U } = stage, zero = 1e-5;
  // 光る道
  if (reveal && reveal.show !== Infinity) { reveal.age = (reveal.age || 0) + dt; if (reveal.age > reveal.show) reveal.vis = Math.max(0, reveal.vis - dt * 2.2); stir(.1); }
  if (reveal) { reveal.reach += dt * 5.5; fade = Math.min(1, fade + dt * 9); U.uPathY.value.setScalar(reveal.eye.y); } else fade = Math.max(0, fade - dt * 5);
  if (fade > 0) stir(.1);
  U.uDim.value = fade * (seen = reveal ? reveal.vis : Math.min(seen, fade)) * (mode?.type === 'carve' ? .1 : .3); U.uPale.value = +pale;
  if (reveal) { U.uReach.value = reveal.reach; families.forEach((f, i) => { const q = U.uPath.value[i]; q.set(reveal.eye.theta, reveal.eye.y, f.slope, q.w + (reveal.w[i] * reveal.vis - q.w) * (1 - Math.exp(-14 * dt))); }); }
  else for (const q of U.uPath.value) q.w = Math.min(q.w, fade);

  const ready = !mode || mode.type === 'pull';
  for (const e of eyes) {
    let s = 1;
    if (e.state !== PEELED) {
      const th = e.theta + phi, age = clock - e.bornAt; let up = 0;
      if (e.state === LOOSE) {
        up = (e.weak ? .025 : .06) * (1 + 1.6 * Math.exp(-age * 7) * Math.cos(age * 26)) * Math.min(1, age * 14);
        if (age < 1) stir(.1);
        // 引ける端は、小さくゆれて知らせる
        if (ready && (!e.above || !e.below) && chains < 3 && lineReady(e)) { up += .035 * (1 + Math.sin(clock * 7)); stir(.1); }
        if (mode?.type === 'pull' && !ropeNow) { const i = mode.chain.indexOf(e); if (i >= 0) up += .16 * (mode.tension || 0) * Math.max(0, 1 - i / 3); }
      }
      if (mode?.type === 'pick' && mode.eye === e) up = .04 + .2 * mode.tension;
      place(e.pos, th, e.y, up); e.prev.copy(e.pos);
      e.up.set(Math.sin(th), (radiusAt(e.y - .01) - radiusAt(e.y + .01)) / .02, Math.cos(th)).normalize();
      if (open) { const a = open * Math.PI / 2, c = Math.cos(a); lean(e.up.set(Math.sin(th) * c, Math.sin(a), Math.cos(th) * c)); }
      vz.set(Math.cos(th), 0, -Math.sin(th));
      if (e.weak) { e.up.addScaledVector(vz, .35).normalize(); }
      vx.crossVectors(vz, e.up).normalize(); vz.crossVectors(e.up, vx);
      s = (1 - .12 * Math.abs(e.y / HALF) ** 4) * (1 - open + open * discAt(e.y));
    } else {
      (kind.pluck ? vx.set(Math.cos(e.n * 2.4) * .95, .42, Math.sin(e.n * 2.4) * .35 - .1) : vx.set(0, .5, 1)).sub(e.up).multiplyScalar(Math.min(1, dt * 3)); e.up.add(vx).normalize();
      vz.set(1, 0, 0).addScaledVector(e.up, -e.up.x).normalize(); vx.crossVectors(vz, e.up);
    }
    // 古い鎖は小さくなって消える（台の上が埋まらないように）
    e.old = e.state === PEELED && !kind.pluck && chains - e.no >= C.keepChains ? Math.max(1e-4, (e.old ?? 1) - dt * 1.5) : 1; s *= e.old; if (e.old < 1 && e.old > .001) stir(.1);
    // 1つずつ向きと大きさを変える
    const angle = kind.pluck ? 0 : e.n * 1.7, c = Math.cos(angle), q = Math.sin(angle); tmp.copy(vz).multiplyScalar(c).addScaledVector(vx, q); vx.multiplyScalar(c).addScaledVector(vz, -q);
    const size = s * G.s * (.92 + .16 * ((e.n * .618) % 1)), hidden = kind.pluck || (e.state === ROOTED && groove.skin > 0 && groove.rindAt(e.theta, e.y) > .5); // 皮の下の目は見えない
    mat.makeBasis(tmp, e.up, vx).scale(tmp2.setScalar(size)); mat.setPosition(e.pos); turned.copy(mat);
    if (kind.pluck) { // ちぎったつぶ。古いものから、うすれて消える
      const old = e.state === PEELED ? clamp(1 - (pickNo - e.no - 12) / 3, zero, 1) : mode?.type === 'pick' && mode.eye === e ? 1 : zero;
      mat.makeBasis(vx, e.up, vz).scale(tmp2.setScalar(old)); mat.setPosition(e.pos); stage.pieceMesh.setMatrixAt(e.n, mat);
    }
    if (hidden) mat.makeScale(zero, zero, zero);
    eyeMesh.setMatrixAt(e.n, mat);
    const thorn = hidden && e.state === ROOTED && !(mode?.type === 'pick' && mode.eye === e);
    if (thorn) { // 上を向いた苞の先。1つずつ少し傾ける
      vn.crossVectors(e.up, vz); const k = ((e.n * .618) % 1 - .5) * .5; tmp.copy(vz).addScaledVector(vn, k).normalize(); vn.crossVectors(e.up, tmp);
      mat.makeBasis(tmp, vn, e.up).scale(tmp2.setScalar(s * G.s * (.85 + .3 * ((e.n * .414) % 1)))); mat.setPosition(tmp.copy(e.pos).addScaledVector(e.up, .068 * s));
    } else mat.makeScale(zero, zero, zero);
    stage.bractMesh.setMatrixAt(e.n, mat);
    if (e.state === ROOTED || kind.pluck) mat.makeScale(zero, zero, zero); else mat.copy(turned); plugMesh.setMatrixAt(e.n, mat);
    // 台に落ちる影。高いほど、うすく広く
    const high = e.pos.y - stage.TABLE - .1;
    if (e.state === PEELED && high < 1.6) { const w = (.34 + high * .25) * (kind.pluck ? 1.5 * clamp(1 - (pickNo - e.no - 12) / 3, zero, 1) : G.s * e.old); mat.makeScale(w, 1, w); mat.setPosition(e.pos.x - stage.SUN.x / stage.SUN.y * (high + .08), stage.TABLE + .006 - high * .001, e.pos.z - stage.SUN.z / stage.SUN.y * (high + .08)); } else mat.makeScale(zero, zero, zero);
    blobMesh.setMatrixAt(e.n, mat);
    let g = 0;
    if (reveal && e.state === ROOTED) reveal.fams.forEach((f, i) => { if ((e.n - reveal.eye.n) % f.k === 0 && Math.abs(e.y - reveal.eye.y) < reveal.reach) g = Math.max(g, reveal.w[i] * reveal.vis); });
    if (reveal && e === reveal.eye && e.state === ROOTED) g = Math.max(g, .8); // 触れた目だけは、いつも光る
    e.glow = (e.glow || 0) + (g - (e.glow || 0)) * (1 - Math.exp(-16 * dt));
    const lit = gold && !final && gold.ids.includes(e.n) ? 2.6 : 0, b = 1 + e.glow * 2.2 + lit, dim = 1 - U.uDim.value * (1 - e.glow); col.setRGB(b * dim, b * (lit ? .8 : .9) * dim, b * (lit ? .3 : .7) * dim); eyeMesh.setColorAt(e.n, col);
  }
  for (const a of eyes) {
    const b = a.above;
    if (!b) { mat.makeScale(zero, zero, zero); linkMesh.setMatrixAt(a.n, mat); continue; }
    vx.subVectors(b.pos, a.pos); const l = vx.length() || 1e-4; vx.divideScalar(l);
    vy.addVectors(a.up, b.up); vy.addScaledVector(vx, -vy.dot(vx)).normalize(); vz.crossVectors(vx, vy);
    const w = Math.min(1, .3 + (clock - a.linkAt) * 6) * a.old; mat.makeBasis(vx, vy, vz).scale(tmp2.set(l, w * G.s, w * G.s)); mat.setPosition(a.pos); linkMesh.setMatrixAt(a.n, mat);
  }
  U.uSkin.value = +(kind.pluck || phase === 'top' || phase === 'skin'); stage.bractMesh.visible = !!U.uSkin.value; stage.chipMesh.visible = chips.some(c => c.life > 0); linkMesh.visible = plugMesh.visible = !kind.pluck; stage.pieceMesh.visible = !!kind.pluck;
  poseParts(dt);
  for (let i = 0; i < 4; i++) { // 金の目の輪
    const e = gold && !final && screen === 'play' && eyes[gold.ids[i]];
    if (!e || e.state === PEELED && !ropeNow) mat.makeScale(zero, zero, zero);
    else { const a = clock - gold.at - i * .16, q = a < 0 ? zero : G.s * (1 + .9 * Math.exp(-a * 5) + .07 * Math.sin(clock * 5)); vz.set(0, 1, 0).addScaledVector(e.up, -e.up.y).normalize(); vx.crossVectors(vz, e.up); mat.makeBasis(vx, vz, e.up).scale(tmp2.setScalar(q)); mat.setPosition(tmp.copy(e.pos).addScaledVector(e.up, .02)); stir(.1); }
    stage.ringMesh.setMatrixAt(i, mat);
  }
  if (shownScore !== score && screen === 'play') { shownScore = Math.abs(score - shownScore) < 4 ? score : shownScore + (score - shownScore) * .2; $('score').textContent = phase === 'carve' ? Math.round(shownScore).toLocaleString('en') : ''; stir(.1); }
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
  const raw = (now - last) / 1000, dt = clamp(raw, .001, .05); last = now; clock += dt; countTime(raw);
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
    else if (mode.type === 'cut') { cutStep(); stir(.3); }
    else if (mode.type === 'skin') { skinStep(dt); stir(.3); }
    else if (mode.type === 'pick') { pickStep(); stir(.3); }
    else if (mode.type === 'held') stir(.3);
    else if (mode.type === 'pull') { pullStep(); stir(.3); }
    else if (mode.type === 'turn') { const d = (ptr.x - mode.x) / stage.pxPerUnit; mode.x = ptr.x; phi += d; spin = spin * .6 + d / dt * .4; stir(.3); }
  } else if (Math.abs(spin) > .02) { phi += spin * dt; spin *= Math.exp(-3.5 * dt); stir(.1); }
  if (phiTo !== null) { const d = phiTo - phi; phi += d * (1 - Math.exp(-4.5 * dt)); stir(.1); if (Math.abs(d) < .004) phiTo = null; }
  if (final) finalStep(dt);
  for (const r of ropes) { peelStep(r, dt); ropePhysics(r, dt); }
  pose(dt);
  stage.uploadGroove(groove); stage.render(phi, open, tilt, lift);
}

// ================================================================ ボタン
function toast(s) { const e = $('toast'); e.textContent = s; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 1600); }
function openBox(id) { $(id).returnValue = ''; $(id).showModal(); $(id).scrollTop = 0; banner(); } // 長い時も、上から読めるように
function wire() {
  const cv = $('stage');
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  let sized; addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(() => { stage.resize(); stir(); }, 120); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { snd.hush(); if (native && !ads.showing && screen === 'play' && !document.querySelector('dialog[open]')) openBox('setBox'); } else if (!ads.showing) { snd.wake(); stir(); } });
  const turn = d => { if (screen === 'play' && !ptr) { phiTo = (phiTo ?? phi) + d; stir(); } };
  addEventListener('wheel', e => { if (!document.querySelector('dialog[open]')) turn(-(e.deltaY || e.deltaX) * .0025); }, { passive: true });
  addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; if (e.key === 'ArrowLeft') turn(-.4); if (e.key === 'ArrowRight') turn(.4); });
  document.querySelectorAll('.close').forEach(b => b.onclick = () => b.closest('dialog').close());
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  // 設定を閉じて遊びに戻る時（始めからむく・題名へ、の時は、そちらで広告を出す）
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', () => { banner(); if (d.id === 'setBox' && screen === 'play' && d.returnValue !== 'go') ads.between(stir); }));
  const leave = f => { snd.wake(); $('setBox').close('go'); ads.between(f); };
  const begin = (v, day = '') => leave(() => { plucking = v; daily = day; newFruit(); show('play'); });
  $('daily').onclick = () => begin(false, today()); $('retry').onclick = () => begin(plucking, daily);
  $('start').onclick = () => begin(false); $('pluck').onclick = () => begin(true);
  $('how').onclick = () => openBox('howBox');
  $('langOpen').onclick = $('gear').onclick = () => { document.querySelector('#setBox .row').hidden = screen === 'title'; openBox('setBox'); };
  $('done').onclick = () => { snd.wake(); if (!final && !ropes.some(r => !r.done)) finale(); };
  $('restart').onclick = () => begin(plucking, daily);
  $('again').onclick = () => { if (ads.showing) return; if (!daily) { no++; store.set('no', no); } begin(plucking); }; // 次の実は、大きさや形、巻く向きが変わる
  $('home').onclick = () => leave(() => { plucking = false; daily = ''; newFruit(true); show('title'); total(); });
  $('redo').onclick = redo; if (native) wireApp(); banner();
  total();
  $('optSound').onchange = e => { snd.setSound(e.target.checked); store.set('sound', +e.target.checked); };
  $('optPale').onchange = e => { setPale(e.target.checked); store.set('pale', +pale); };
  $('optGuide').onchange = e => { guideMode = e.target.value; misses = 0; store.set('guide', guideMode); refresh(); };
  $('optLang').onchange = e => { store.set('lang', e.target.value); setLang(e.target.value); };
  $('share').onclick = share;
}
/** スマホアプリだけ：戻るボタン、版の番号、プライバシーポリシー */
function wireApp() {
  $('appInfo').hidden = false; $('version').textContent = globalThis.APP_VERSION || ''; $('adSet').onclick = () => ads.openPrivacy();
  $('langOpen').addEventListener('click', appInfo); $('gear').addEventListener('click', appInfo);
  plugin('App')?.addListener('backButton', () => {
    if (ads.showing) return; const d = document.querySelector('dialog[open]');
    if (d) d.close(); else if (screen === 'play') $('gear').click(); else if (screen !== 'final') plugin('App').exitApp();
  });
}
function appInfo() { $('privacy').href = 'https://techgym.jp/privacy-policy' + (lang === 'ja' ? '/' : '-en/'); $('adSet').hidden = !ads.privacy; }
/** 題名の下に、集めた星の数を出す */
function total() { let n = 0; for (let i = 0; i <= no; i++) n += +store.get('star.' + i) || 0; $('stars').textContent = n ? '★ ' + n : ''; }
function setPale(v) { pale = v; stage.setPale(v); stir(); }
async function share() {
  const url = 'https://techgymjp.github.io/pineapple/' + (lang === 'ja' ? '' : lang + '/');
  const words = (kind.pluck ? fmt(t.sharePluck, { n: eyes.length - left }) : (daily ? `${t.daily} ${daily}\n` : '') + `${'★'.repeat(lastStars)}${'☆'.repeat(3 - lastStars)} ${t.score}: ${score}  ${t.time}: ${clockText(time)}${redos ? `  ${t.redo}: ${redos}` : ''}\n` + fmt(t.shareText, { p: percent(), n: left }) + (best ? ` ${t.chain}: ${best}` : '')) + ' #techgym';
  const S = plugin('Share'); if (S) { try { await S.share({ text: words, url }); } catch {} return; }
  if (LITE && navigator.share) { try { await navigator.share({ text: words, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  window.open('https://x.com/intent/post?text=' + encodeURIComponent(words) + '&url=' + encodeURIComponent(url), '_blank', 'noopener');
}

// ================================================================ 始まり
async function boot() {
  $('optLang').append(...LANGS.map(([c, n]) => new Option(n, c)));
  // 言語つきのURLはその言語。最初のURLは、前に選んだ言語か、端末の言語
  setLang(root.hasAttribute('data-auto') ? (text[store.get('lang')] ? store.get('lang') : pick(navigator.languages || [navigator.language])) : root.lang);
  await new Promise(r => requestAnimationFrame(() => setTimeout(r))); // 先に題名を見せる
  try { stage = createStage($('stage')); } catch (e) { console.error(e); $('startText').textContent = t.noGL; return; }
  V3 = stage.THREE.Vector3; [tmp, tmp2, vx, vy, vz, vn] = Array.from({ length: 6 }, () => new V3()); mat = new stage.THREE.Matrix4(); turned = new stage.THREE.Matrix4(); col = new stage.THREE.Color();
  if (store.get('sound') === '0') { $('optSound').checked = false; snd.setSound(false); }
  skill = +store.get('skill') || 0; if (['on', 'off'].includes(store.get('guide'))) $('optGuide').value = guideMode = store.get('guide');
  no = +store.get('no') || 0; newFruit(true); stage.resize(); wire();
  if (store.get('pale') === '1') { $('optPale').checked = true; setPale(true); }
  tick(.016);
  await snd.prepare(p => { $('bar').style.transform = `scaleX(${p})`; });
  loaded = true; $('start').disabled = $('pluck').disabled = $('daily').disabled = false; $('startText').textContent = t.start;
  requestAnimationFrame(n => { last = drawn = n; frame(n); });
}
// @web-only-start（アプリには入れない）
// 自動で遊んで確かめるための窓口（tools/play.mjs）
window.__pine = {
  get s() { return { screen, left, chains, phi, mode: mode?.type, off: mode?.off, speed: mode?.speed, h: mode?.h, percent: percent(), skill, misses, phase, no, best, score, time, combo, gold: gold?.ids, golds: [...golds], goldK: golds.k, daily, kind: kind.name, skin: groove.skin, k: countK(), vis: reveal?.vis, err: mode?.type === 'carve' ? pathError(mode.theta, mode.h, mode.eye, mode.f) * mode.f.sin : 0, weak: eyes.filter(e => e.weak).length, loose: eyes.filter(e => e.state === LOOSE).length, ratio: stage.ratio, busy: ropes.some(r => !r.done), bx: mode?.x, by: mode?.y }; },
  eyeAt: n => { const e = eyes[n], p = stage.toScreen(e.theta + phi, e.y); return { x: p.x, y: p.y, front: Math.cos(e.theta + phi), state: e.state, wx: Math.sin(e.theta + phi) }; },
  ahead: (dy) => { const m = mode, y = m.h + dy, th = m.eye.theta + along(m.f, m.eye.y, y); const p = stage.toScreen(th + phi, clamp(y, -HALF, HALF)); return { x: p.x, y: p.y }; },
  /** 全部はがした後の姿にして、終わりの場面へ進む（tools/look.mjs） */
  finishTest: (k, keep = 0) => { for (const e of eyes.slice(keep)) e.state = PEELED; used = { [k]: left - keep }; best = 19; left = keep; finale(); },
  turnTo: v => { phi = v; stir(); }, groove, get eyes() { return eyes; }, lineOf, get families() { return families; }, stir, tick,
  /** 番号の実を出す。skip なら、皮がむけた所から */
  ads, get redos() { return redos; }, pass: s => { if (timing && !final) time += s; },
  load: (n, skip = true, pluck = false) => { no = n; plucking = pluck; daily = ''; newFruit(skip); show('play'); }, setSkill: v => { skill = v; misses = 0; }, get gl() { return stage.renderer; },
};
// @web-only-end
boot();
