// 果肉・目・木などの模様を、始まる前に1回だけ計算で作る（画像ファイルは使わない）。
import * as THREE from '../vendor/three.module.min.js';
import { TAU, HALF, radiusAt, eyes, virtualEye } from './lattice.js';

let seed = 77;
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/** 端がつながるノイズ。w,h は格子の数 */
export function tileNoise(w, h) {
  const g = Float32Array.from({ length: w * h }, rnd);
  return (u, v) => {
    const x = (u - Math.floor(u)) * w, y = (v - Math.floor(v)) * h, i = Math.floor(x), j = Math.floor(y);
    const fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const at = (a, b) => g[(b % h) * w + a % w];
    return mix(mix(at(i, j), at(i + 1, j), sx), mix(at(i, j + 1), at(i + 1, j + 1), sx), sy);
  };
}
function tex(data, w, h, repeatY) {
  const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = repeatY ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const b8 = v => Math.max(0, Math.min(255, Math.round(v * 255)));

/** 実の表面：RG=凹凸の傾き、B=目のまわりの茶色いしみ、A=色むら */
export function fleshMap(W, H) {
  const F = new Float32Array(W * H).fill(9), cx = TAU / W, cy = 2 * HALF / H, R = .26;
  for (const e of eyes) {
    const r = radiusAt(e.y), ir = Math.ceil(R / r / cx), jr = Math.ceil(R / cy), ci = Math.round(e.theta / cx), cj = Math.round((e.y + HALF) / cy);
    for (let j = Math.max(0, cj - jr); j <= Math.min(H - 1, cj + jr); j++) for (let i = ci - ir; i <= ci + ir; i++) {
      const d = Math.hypot((i * cx - e.theta) * r, (j + .5) * cy - HALF - e.y), k = j * W + ((i % W) + W) % W;
      if (d < F[k]) F[k] = d;
    }
  }
  const n1 = tileNoise(9, 5), n2 = tileNoise(26, 12), n3 = tileNoise(90, 40), wob = tileNoise(12, 4);
  // 皮を落とした時の、縦長の平らな面
  const cuts = [0]; while (cuts.at(-1) < .95) cuts.push(cuts.at(-1) + .05 + rnd() * .025); cuts[cuts.length - 1] = 1;
  const h = new Float32Array(W * H), data = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = i / W, v = j / H, k = j * W + i;
    let a = u + (wob(u, v) - .5) * .018; a -= Math.floor(a);
    let c = 0; while (cuts[c + 1] < a) c++;
    const mid = (cuts[c] + cuts[c + 1]) / 2, x = (a - mid) * TAU, half = (cuts[c + 1] - cuts[c]) / 2 * TAU;
    h[k] = (x * x - half * half) * .32 + .02 * smooth(.04, .15, F[k]) + (n1(u, v) - .5) * .03 + (n2(u, v) - .5) * .014 + (n3(u, v) - .5) * .004;
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, u = i / W, v = j / H;
    const gx = (h[j * W + (i + 1) % W] - h[j * W + (i + W - 1) % W]) / (2 * cx);
    const gy = (h[Math.min(H - 1, j + 1) * W + i] - h[Math.max(0, j - 1) * W + i]) / (2 * cy);
    data[k * 4] = b8(gx * .8 + .5); data[k * 4 + 1] = b8(gy * .8 + .5);
    data[k * 4 + 2] = b8(smooth(.17, .06, F[k] + (n3(u, v) - .5) * .06 + (n2(u, v) - .5) * .05));
    data[k * 4 + 3] = b8(n1(u + .3, v) * .5 + n2(u, v + .4) * .35 + n3(u, v) * .15);
  }
  return tex(data, W, H, false);
}
/** 皮の模様：RGB=色、A=高さ。
 *  pts=つぶの中心、radius(v)=その高さの半径、pos(v)=たての位置、c=つぶの半分の幅、green(v)=緑の度合い */
function paintRind(W, H, pts, { radius, pos, c, green }) {
  const F = new Float32Array(W * H).fill(9), S = F.slice(), P = new Int16Array(W * H).fill(-1), cx = TAU / W, R = c * 2.3;
  const ys = Array.from({ length: H }, (_, j) => pos((j + .5) / H)), rs = Array.from({ length: H }, (_, j) => Math.max(.05, radius((j + .5) / H)));
  pts.forEach((p, q) => { for (let j = 0; j < H; j++) {
    const dy = ys[j] - p.y; if (Math.abs(dy) > R) continue;
    const ir = Math.min(W >> 1, Math.ceil(R / rs[j] / cx)), ci = Math.round(p.theta / cx);
    for (let i = ci - ir; i < ci + ir; i++) { const d = Math.hypot((i * cx - p.theta) * rs[j], dy), k = j * W + ((i % W) + W) % W; if (d < F[k]) { S[k] = F[k]; F[k] = d; P[k] = q; } else if (d < S[k]) S[k] = d; }
  } });
  const n1 = tileNoise(9, 5), n2 = tileNoise(70, 32), n3 = tileNoise(190, 90), line = tileNoise(260, 14), data = new Uint8Array(W * H * 4), look = pts.map(() => [rnd(), rnd(), rnd()]);
  const col = [0, 0, 0], to = (r, g, b, t) => { col[0] += (r - col[0]) * t; col[1] += (g - col[1]) * t; col[2] += (b - col[2]) * t; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, p = pts[P[k]]; if (!p) continue;
    const [q1, q2, q3] = look[P[k]], U = i / W, V = j / H, a = n1(U, V), b = n2(U, V), f = n3(U, V), l = line(U, V);
    let x = i * cx - p.theta; x = (x - TAU * Math.round(x / TAU)) * rs[j] / c; const y = (ys[j] - p.y) / c, r = Math.hypot(x, y), gap = (S[k] - F[k]) / c;
    const edge = smooth(0, .62, gap + (b - .5) * .1), crease = 1 - smooth(.0, .17, gap + (f - .5) * .07 + (a - .5) * .1), ang = Math.atan2(y - .2, x);
    // つぶ：黄色い地に、縁から緑が残る。中心から細いしわ
    const wrink = .5 + .5 * Math.sin(ang * 15 + b * 7 + q1 * 6), g = Math.max(0, Math.min(1, green(V) + (q2 - .5) * .35 + (a - .5) * .5 + (1 - edge) * .5));
    col[0] = .87; col[1] = .59; col[2] = .15; to(.94, .72, .26, q3 * .5 * edge); to(.41, .45, .19, g * .95); to(.70, .44, .10, (1 - wrink) * .22 * smooth(.2, .7, r));
    to(.76, .76, .62, .34 * smooth(.35, .8, b) * edge); // 灰色の粉っぽさ
    let h = edge * (.62 + .1 * wrink * smooth(.95, .4, r)) + .1 * edge * smooth(1, .2, r) + (f - .5) * .05;
    // 枯れた花のあと：苞の先の、すぐ上
    const dry = smooth(.40, .08, Math.hypot(x * .8, y - .26) + (b - .5) * .22); to(.36, .22, .11, dry * .85); h -= dry * .1;
    // 苞：下の縁から中心へ、とがってかぶさる薄い皮
    const top = .34 + q1 * .12, t = (y + 1.05) / (top + 1.05), w = t < 1 ? .86 * Math.pow(Math.max(0, 1 - t), .72) * (1 + (b - .5) * .16) : 0, in_ = smooth(0, .07, w - Math.abs(x)) * edge;
    if (in_ > 0) {
      const rim = smooth(.17, .02, w - Math.abs(x)), tip = smooth(.55, 1, t);
      const base = [col[0], col[1], col[2]]; col[0] = mix(.74, .60, g); col[1] = mix(.55, .54, g); col[2] = mix(.27, .25, g);
      to(.45, .29, .14, (1 - l) * .5 * (.4 + .6 * t)); to(.90, .78, .55, rim * .6); to(.40, .24, .13, tip * .8); to(.78, .76, .66, .22 * smooth(.4, .8, b));
      col[0] = mix(base[0], col[0], in_); col[1] = mix(base[1], col[1], in_); col[2] = mix(base[2], col[2], in_); h += in_ * (.13 + .1 * t + .05 * l - .05 * smooth(.12, 0, Math.abs(x)));
    } else if (t < 1.05) { const sh = smooth(.16, 0, Math.abs(x) - w) * edge; to(.25, .17, .06, sh * .5); } // 苞の縁の影
    if (f > .74) to(.42, .27, .12, (f - .74) * 2 * edge); // 小さなさび色の点
    to(.25, .20, .075, crease * .8); const ao = .60 + .40 * smooth(0, .7, gap);
    data[k * 4] = b8(col[0] * ao); data[k * 4 + 1] = b8(col[1] * ao); data[k * 4 + 2] = b8(col[2] * ao); data[k * 4 + 3] = b8(h);
  }
  const t = tex(data, W, H, false); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
/** つぶの半分の幅 */
const cellSize = () => Math.sqrt(TAU * 2 * HALF / eyes.length) / 2;
const spread = (a, b) => Array.from({ length: b - a }, (_, i) => virtualEye(a + i));
export function rindMap(W, H) {
  const N = eyes.length, m = Math.ceil(N * .2);
  return paintRind(W, H, spread(-m, N + m), { radius: v => radiusAt((v * 2 - 1) * HALF), pos: v => (v * 2 - 1) * HALF, c: cellSize(), green: v => .02 + v * .55 });
}
/** 葉のつけ根（dir=1）と底（dir=-1）。胴の並びが、そのまま続く */
export function capMap(W, H, dir, arc, radius) {
  const N = eyes.length, pts = []; let s = Math.abs(virtualEye(0).y) - HALF, n = dir > 0 ? N - 1 : 0;
  const step = virtualEye(1).y - virtualEye(0).y;
  for (let i = 0; i < 26; i++) { const e = virtualEye(dir > 0 ? N - 1 - i : i); pts.push({ theta: e.theta, y: dir * e.y - HALF }); }
  while (s < arc + .1 && pts.length < 400) { n += dir; s += step / Math.max(.3, radius(Math.max(0, s) / arc)); pts.push({ theta: virtualEye(n).theta, y: s }); }
  return paintRind(W, H, pts, { radius, pos: v => v * arc, c: cellSize(), green: v => dir > 0 ? .45 + v * .3 : -.05 });
}
/** 後ろに置く、丸ごとの実 */
export const wholeMap = (W, H, top, radius) => paintRind(W, H, spread(-20, eyes.length + 20), { radius, pos: v => (v * 2 - 1) * top, c: cellSize(), green: v => -.05 + v * .5 });
/** 高さだけを取り出す（でこぼこ用） */
export function heightOf(t) {
  const { data, width: W, height: H } = t.image, out = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) { out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = data[i * 4 + 3]; out[i * 4 + 3] = 255; }
  return tex(out, W, H, false);
}
/** 葉：たての筋、白い粉、明るい縁。u=横、v=つけ根から先へ */
export function leafMap(W = 64, H = 256) {
  const a = tileNoise(30, 3), b = tileNoise(12, 40), c = tileNoise(5, 6), data = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = (i + .5) / W, v = j / H, side = Math.abs(u - .5) * 2, l = a(u, v), wax = smooth(.35, .8, b(u, v) * .5 + c(u, v) * .5), k = (j * W + i) * 4; let p = [.30, .44, .27];
    const to = (q, t) => { p = p.map((x, m) => mix(x, q[m], t)); };
    to([.20, .32, .17], (1 - l) * .7); to([.60, .68, .58], wax * .5); to([.42, .54, .30], smooth(.35, 0, side) * .35); to([.74, .72, .48], smooth(.86, 1, side) * .8);
    to([.80, .80, .56], smooth(.16, 0, v) * .8); to([.52, .34, .18], smooth(.90, 1, v) * .8);
    data[k] = b8(p[0]); data[k + 1] = b8(p[1]); data[k + 2] = b8(p[2]); data[k + 3] = 255;
  }
  const t = tex(data, W, H, false); t.wrapS = THREE.ClampToEdgeWrapping; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
/** 細かい繊維と粒：RG=傾き、B=濃さ、A=濡れ方のむら */
export function fiberMap(S = 256) {
  const a = tileNoise(60, 14), b = tileNoise(110, 34), c = tileNoise(10, 8), d = tileNoise(44, 44), h = new Float32Array(S * S), data = new Uint8Array(S * S * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S, v = j / S, w = (c(u, v) - .5) * .08; h[j * S + i] = a(u + w, v) * .5 + b(u + w, v) * .3 + d(u, v) * .2; }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = (j * S + i) * 4, gx = h[j * S + (i + 1) % S] - h[j * S + (i + S - 1) % S], gy = h[((j + 1) % S) * S + i] - h[((j + S - 1) % S) * S + i];
    data[k] = b8(gx * 1.6 + .5); data[k + 1] = b8(gy * 1.6 + .5); data[k + 2] = b8(smooth(.25, .75, h[j * S + i])); data[k + 3] = b8(c(i / S, j / S) * .6 + d(i / S, j / S) * .4);
  }
  return tex(data, S, S, true);
}

/** 果肉の粒（果汁の入った細長い袋）を、正面から見た模様：RG=傾き、B=明るさ、A=境目 */
export function cellMap(S = 256, N = 19) {
  const px = [], h = new Float32Array(S * S), tone = h.slice(), data = new Uint8Array(S * S * 4), n = tileNoise(5, 5);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) px.push([(i + .5 + (j % 2) * .5 + (rnd() - .5) * .8) / N, (j + .5 + (rnd() - .5) * .8) / N, rnd()]);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, v = j / S, cj = Math.floor(v * N), ci = Math.floor(u * N); let a = 9, b = 9, c = 0;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const p = px[((cj + y + N) % N) * N + (ci + x + N) % N], dx = p[0] - u, dy = p[1] - v, d = Math.hypot(dx - Math.round(dx), (dy - Math.round(dy)) * .8) * N; if (d < a) { b = a; a = d; c = p[2]; } else if (d < b) b = d; }
    const e = smooth(0, .42, b - a), k = j * S + i; h[k] = e; tone[k] = c * .62 + n(u, v) * .38;
  }
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const k = j * S + i, gx = h[j * S + (i + 1) % S] - h[j * S + (i + S - 1) % S], gy = h[((j + 1) % S) * S + i] - h[((j + S - 1) % S) * S + i];
    data[k * 4] = b8(gx * .8 + .5); data[k * 4 + 1] = b8(gy * .8 + .5); data[k * 4 + 2] = b8(tone[k]); data[k * 4 + 3] = b8(1 - h[k]);
  }
  return tex(data, S, S, true);
}
/** はがした鎖やつぶの断面に重ねる、繊維の色 */
export function pulpMap(S = 128) {
  const a = tileNoise(42, 5), b = tileNoise(16, 3), data = new Uint8Array(S * S * 4);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, v = j / S, f = smooth(.25, .8, a(u, v) * .65 + b(u, v) * .35), w = smooth(.66, .9, a(u + .37, v)), k = (j * S + i) * 4;
    data[k] = b8(1); data[k + 1] = b8(mix(.99, .80, f) + w * .05); data[k + 2] = b8(mix(.86, .42, f) + w * .3); data[k + 3] = 255;
  }
  const t = tex(data, S, S, true); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** 目：乾いた花のあと。ささくれた縁、くぼんだ中心。返すのは [濃い色, 薄い色, 凹凸] */
export function eyeMaps(S = 128) {
  const lump = tileNoise(6, 2), edge = tileNoise(17, 3), blot = tileNoise(9, 9), hair = tileNoise(46, 5), hair2 = tileNoise(80, 7), spot = tileNoise(20, 20), out = [0, 1, 2].map(() => new Uint8Array(S * S * 4));
  const ramp = [[0, [30, 14, 6]], [.16, [52, 27, 12]], [.3, [150, 100, 50]], [.44, [104, 60, 24]], [.62, [92, 50, 16]], [.78, [150, 90, 24]], [1, [222, 160, 36]]];
  const pick = t => { let i = 0; while (i < ramp.length - 2 && ramp[i + 1][0] < t) i++; const [a, p] = ramp[i], [b, q] = ramp[i + 1], k = Math.max(0, Math.min(1, (t - a) / (b - a))); return p.map((v, m) => mix(v, q[m], k)); };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = (i + .5) / S * 2 - 1, y = (j + .5) / S * 2 - 1, a = Math.atan2(y, x) / TAU + .5, r0 = Math.hypot(x * 1.0, y * 1.14);
    const r = r0 / (.84 + (lump(a, .3) - .5) * .2 + (edge(a, .3) - .5) * .12), k = (j * S + i) * 4;
    const f = hair(a + r * .03, r * .5) * .6 + hair2(a - r * .02, r * .4) * .4;
    const s1 = spot(x * .5 + .5, y * .5 + .5), s2 = blot(x * .5 + .5, y * .5 + .5), al = smooth(1.06, .7, r + (f - .5) * .2 + (s1 - .5) * .22), c = pick(Math.max(0, Math.min(1, r + (f - .5) * .12 + (s2 - .5) * .34))), l = .72 + f * .34 + s1 * .4;
    const hgt = smooth(.05, .36, r) * .7 + smooth(1, .6, r) * .3 + ((f - .5) * .3 + (s1 - .5) * .5 + (s2 - .5) * .5) * smooth(.1, .4, r);
    const pale = [222, 158, 66];
    for (let m = 0; m < 3; m++) { out[0][k + m] = Math.min(255, c[m] * l); out[1][k + m] = Math.min(255, mix(c[m] * l, pale[m], .74)); out[2][k + m] = b8(hgt * .7 + .15); }
    out[0][k + 3] = b8(al); out[1][k + 3] = b8(al * .85); out[2][k + 3] = 255;
  }
  return out.map((d, i) => { const t = tex(d, S, S, false); t.wrapS = THREE.ClampToEdgeWrapping; if (i < 2) t.colorSpace = THREE.SRGBColorSpace; return t; });
}

function paint(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** 板。planks 枚を横に並べる。木目は縦 */
export function woodMap(S, planks, base, dark, gap = true) {
  const g1 = tileNoise(planks * 34, 5), g2 = tileNoise(planks * 90, 9), low = tileNoise(planks * 3, 4), tint = Array.from({ length: planks }, rnd), off = Array.from({ length: planks }, rnd);
  return paint(S, S, x => {
    const im = x.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / S, p = Math.floor(u * planks), f = u * planks - p, v = j / S + off[p], b = (low(u, v) - .5) * .03;
      const n = g1(u + b, v) * .55 + g2(u + b, v) * .45, ring = .5 + .5 * Math.sin((f * 5 + low(u, v) * 7) * 5);
      let t = Math.max(0, Math.min(1, smooth(.3, .85, n) * .6 + ring * .22 + tint[p] * .25)); let l = 1;
      if (gap) l = smooth(0, .022, Math.min(f, 1 - f)) * .88 + .12;
      const k = (j * S + i) * 4; for (let m = 0; m < 3; m++) im.data[k + m] = mix(base[m], dark[m], t) * l; im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0);
  });
}
/** 切り株の年輪 */
export function ringMap(S = 512) {
  const n = tileNoise(5, 5), g = tileNoise(70, 5), s = tileNoise(200, 3);
  return paint(S, S, x => {
    const im = x.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / S - .46, v = j / S - .53, a = Math.atan2(v, u) / TAU + .5, r = Math.hypot(u, v) * (1 + (n(a, .2) - .5) * .12);
      const q = r * 34 + n(i / S, j / S) * 2.2, ring = Math.pow(.5 + .5 * Math.sin(q * 3.1), 3), ray = g(a, r) * .5 + s(a, r * 2) * .5;
      const t = Math.max(0, Math.min(1, ring * .5 + ray * .4 + smooth(.4, .52, r) * .3)), k = (j * S + i) * 4;
      im.data[k] = mix(206, 118, t); im.data[k + 1] = mix(158, 72, t); im.data[k + 2] = mix(104, 38, t); im.data[k + 3] = 255;
    }
    x.putImageData(im, 0, 0);
  });
}
/** 日よけの葉が落とす、まだらな影 */
export function dappleMap(S = 512) {
  return paint(S, S, x => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, S, S); x.fillStyle = 'rgba(38,48,74,.62)'; x.filter = 'blur(3px)';
    for (const [ox, oy, rot, len] of [[.02, .0, .5, .62], [.9, -.04, 2.2, .5], [1, .5, 2.9, .42]]) for (let i = 0; i < 15; i++) {
      const t = i / 15; x.save(); x.translate((ox + Math.cos(rot) * len * t) * S, (oy + Math.sin(rot) * len * t) * S); x.rotate(rot + (i % 2 ? 1 : -1) * (1.05 - t * .5));
      x.beginPath(); x.ellipse(S * .11 * (1 - t * .4), 0, S * .12 * (1 - t * .4), S * .012, 0, 0, 7); x.fill(); x.restore();
    }
  });
}
export const blobMap = () => paint(64, 64, x => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(24,10,4,.75)'); g.addColorStop(.5, 'rgba(24,10,4,.4)'); g.addColorStop(1, 'rgba(24,10,4,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
/** 果汁の粒：RG=傾き、B=粒の中かどうか、A=粒の縁 */
export function beadMap(S = 256) {
  const data = new Uint8Array(S * S * 4); for (let i = 0; i < S * S; i++) { data[i * 4] = data[i * 4 + 1] = 128; }
  const put = [];
  for (let tries = 0; tries < 2600 && put.length < 150; tries++) {
    const r = (.006 + Math.pow(rnd(), 3.2) * .026) * S, x = rnd() * S, y = rnd() * S;
    if (put.some(q => { const dx = Math.abs(q[0] - x), dy = Math.abs(q[1] - y); return Math.hypot(Math.min(dx, S - dx), Math.min(dy, S - dy)) < q[2] + r + 1.5; })) continue;
    put.push([x, y, r]); const sx = 1 + (rnd() - .5) * .3, c = Math.ceil(r * 1.3);
    for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) {
      const q = Math.hypot(i * sx, j / sx * (j < 0 ? .86 : 1)) / r; if (q > 1.1) continue;
      const k = ((((Math.round(y) + j) % S + S) % S) * S + ((Math.round(x) + i) % S + S) % S) * 4, m = smooth(1.1, .85, q), a = Math.min(1, q);
      data[k] = b8(.5 - i * sx / r * .5 * a * m); data[k + 1] = b8(.5 - j / sx / r * .5 * a * m); data[k + 2] = b8(m); data[k + 3] = b8(smooth(.45, 1, q) * m);
    }
  }
  return tex(data, S, S, true);
}
/** まな板ににじむ果汁の形 */
export const juiceMap = () => { const n = tileNoise(9, 3), m = tileNoise(24, 6); return paint(256, 256, x => {
  const im = x.createImageData(256, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
    const u = i / 128 - 1, v = j / 128 - 1, r = Math.hypot(u, v) * 1.2, a = Math.atan2(v, u) / TAU + .5, e = .98 + (n(a, .2) - .5) * .34 + (m(a, .4) - .5) * .08, t = smooth(e, e - .03, r) * 215, k = (j * 256 + i) * 4;
    im.data[k] = im.data[k + 1] = im.data[k + 2] = t; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); }); };
