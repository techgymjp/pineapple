// 果肉・目・木などの模様を、始まる前に1回だけ計算で作る（画像ファイルは使わない）。
import * as THREE from '../vendor/three.module.min.js';
import { TAU, HALF, radiusAt, eyes } from './lattice.js';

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

/** 目：乾いた花のあと。ささくれた縁、くぼんだ中心。返すのは [濃い色, 薄い色, 凹凸] */
export function eyeMaps(S = 128) {
  const lump = tileNoise(6, 2), edge = tileNoise(17, 3), blot = tileNoise(9, 9), hair = tileNoise(46, 5), hair2 = tileNoise(80, 7), spot = tileNoise(20, 20), out = [0, 1, 2].map(() => new Uint8Array(S * S * 4));
  const ramp = [[0, [30, 14, 6]], [.16, [52, 27, 12]], [.3, [134, 90, 48]], [.44, [88, 50, 23]], [.62, [66, 34, 14]], [.78, [122, 70, 24]], [1, [186, 116, 34]]];
  const pick = t => { let i = 0; while (i < ramp.length - 2 && ramp[i + 1][0] < t) i++; const [a, p] = ramp[i], [b, q] = ramp[i + 1], k = Math.max(0, Math.min(1, (t - a) / (b - a))); return p.map((v, m) => mix(v, q[m], k)); };
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = (i + .5) / S * 2 - 1, y = (j + .5) / S * 2 - 1, a = Math.atan2(y, x) / TAU + .5, r0 = Math.hypot(x * 1.0, y * 1.14);
    const r = r0 / (.84 + (lump(a, .3) - .5) * .42 + (edge(a, .3) - .5) * .12), k = (j * S + i) * 4;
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
