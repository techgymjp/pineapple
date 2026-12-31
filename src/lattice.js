// 目の並びと道の計算。画面には依存しない。
import { CONFIG as C } from './config.js';

export const TAU = Math.PI * 2;
export const wrap = a => a - TAU * Math.round(a / TAU);

const riseY = C.rise * TAU;
export const HALF = (C.eyeCount - 1) * riseY / 2 + C.margin;

/** 高さ y での実の半径 */
export function radiusAt(y) {
  const t = Math.max(-1, Math.min(1, y / HALF));
  return 1 - (t > 0 ? C.taperTop : C.taperBottom) * Math.pow(Math.abs(t), 3);
}

export const eyes = Array.from({ length: C.eyeCount }, (_, n) => ({
  n,
  theta: wrap(n * C.turnDeg * Math.PI / 180),
  y: n * riseY - (C.eyeCount - 1) * riseY / 2,
}));

/** 道の種類。slope は、高さ1あたりに回る角度 */
export const families = C.families.map(k => {
  const dTheta = wrap(k * C.turnDeg * Math.PI / 180), dy = k * riseY;
  return { k, dTheta, dy, slope: dTheta / dy, sin: dy / Math.hypot(dTheta, dy) };
});

/** 点 (theta,y) が、目 e を通る道からどれだけ横にずれているか（角度） */
export const pathError = (theta, y, e, f) => wrap(theta - e.theta - f.slope * (y - e.y));

export const surfaceDist = (t1, y1, t2, y2) =>
  Math.hypot(wrap(t1 - t2) * radiusAt((y1 + y2) / 2), y1 - y2);

/** 目 n を通る、差 k の道に乗る番号（下から上へ） */
export function lineOf(n, k) {
  const out = [];
  for (let i = n % k; i < C.eyeCount; i += k) out.push(i);
  return out;
}
