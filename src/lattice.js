// 目の並びと道の計算。画面には依存しない。
// 実の種類が変わると、setFruit がここの値を全部入れかえる。
import { CONFIG as C } from './config.js';

export const TAU = Math.PI * 2;
export const wrap = a => a - TAU * Math.round(a / TAU);
export const HALF = (C.kinds.normal.eyes - 1) * C.kinds.normal.rise * TAU / 2 + C.margin; // 高さの半分は、どの実も同じ
export const MAX_EYES = Math.max(...Object.values(C.kinds).map(k => k.eyes));

export let kind, eyes, families, hand;
/** 実の大きさに合わせた、溝や当たりの幅 */
export let G = {};
let bend = [0, 0, 0], lump = [0, 0];

/** name=実の種類、left=左巻き、seed=ゆがみ方 */
export function setFruit(name, left = false, seed = .3) {
  kind = { name, ...C.kinds[name] }; hand = left ? -1 : 1;
  const step = kind.rise * TAU, n = kind.eyes, turn = hand * C.turnDeg * Math.PI / 180;
  bend = kind.bend ? [kind.bend, 2.1 + seed, seed * TAU] : [0, 0, 0]; lump = kind.lump ? [kind.lump, seed * 5] : [0, 0];
  families = kind.families.map(k => { const dTheta = wrap(k * turn), dy = k * step; return { k, dTheta, dy, slope: dTheta / dy, sin: dy / Math.hypot(dTheta, dy) }; });
  eyes = Array.from({ length: n }, (_, i) => { const y = i * step - (n - 1) * step / 2; return { n: i, theta: wrap(i * turn + warp(y)), y }; });
  const s = kind.scale; G = { s };
  for (const k of ['grooveHalfWidth', 'grooveDepth', 'hitWidth', 'weakWidth', 'pickRadius']) G[k] = C[k] * s;
}
/** 実の上下の外まで続けて数えた時の、目の位置（皮の模様を、葉のつけ根や底とつなげるため） */
export const virtualEye = n => { const y = (n - (eyes.length - 1) / 2) * kind.rise * TAU; return { n, theta: wrap(n * hand * C.turnDeg * Math.PI / 180 + warp(y)), y }; };
/** いびつな実では、高さによって目の列が横へずれる */
export const warp = y => bend[0] * Math.sin(bend[1] * y + bend[2]);
export const warpParams = () => bend;

/** 高さ y での実の半径 */
export function radiusAt(y) {
  const t = Math.max(-1, Math.min(1, y / HALF));
  return 1 - (t > 0 ? C.taperTop : C.taperBottom) * Math.pow(Math.abs(t), 3) + lump[0] * Math.sin(y * 2.3 + lump[1]) * (1 - t * t);
}
/** 道にそって y1 から y2 へ進む時に、横へ回る角度 */
export const along = (f, y1, y2) => f.slope * (y2 - y1) + warp(y2) - warp(y1);
/** 点 (theta,y) が、目 e を通る道からどれだけ横にずれているか（角度） */
export const pathError = (theta, y, e, f) => wrap(theta - e.theta - along(f, e.y, y));

export const surfaceDist = (t1, y1, t2, y2) => Math.hypot(wrap(t1 - t2) * radiusAt((y1 + y2) / 2), y1 - y2);

/** 目 n を通る、差 k の道に乗る番号（下から上へ） */
export function lineOf(n, k) {
  const out = [];
  for (let i = n % k; i < eyes.length; i += k) out.push(i);
  return out;
}
setFruit('normal');
