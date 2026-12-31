// 実の表面の「削れた深さ」を、横=角度、縦=高さの地図として持つ。
import { TAU, HALF, radiusAt } from './lattice.js';

// スマホでは地図を小さくして軽くする
export const LITE = !!globalThis.matchMedia?.('(pointer: coarse)').matches;
export const MW = LITE ? 768 : 1024, MH = LITE ? 384 : 512;
const cellY = 2 * HALF / MH, cellT = TAU / MW;

let total = 0;
for (let j = 0; j < MH; j++) total += Math.PI * radiusAt((j + .5) * cellY - HALF) ** 2 * cellY;

export class Groove {
  constructor() { this.depth = new Float32Array(MW * MH); this.removed = 0; this.lo = 0; this.hi = MH - 1; }
  reset() { this.depth.fill(0); this.removed = 0; this.lo = 0; this.hi = MH - 1; }
  get remaining() { return 1 - this.removed / total; }

  at(theta, y) {
    const j = Math.floor((y + HALF) / cellY);
    if (j < 0 || j >= MH) return 0;
    return this.depth[j * MW + (((Math.floor(theta / cellT) % MW) + MW) % MW)];
  }

  /** V字に彫る。すでに深い所は変えない */
  stamp(theta, y, half, deep) {
    const r = radiusAt(y), jr = Math.ceil(half / cellY), ir = Math.ceil(half / (r * cellT));
    const ci = Math.round(theta / cellT - .5), cj = Math.round((y + HALF) / cellY - .5);
    for (let j = Math.max(0, cj - jr); j <= Math.min(MH - 1, cj + jr); j++) {
      const dy = (j + .5) * cellY - HALF - y, rr = radiusAt(y + dy);
      for (let i = ci - ir; i <= ci + ir; i++) {
        const q = Math.hypot(((i + .5) * cellT - theta) * r, dy) / half;
        if (q >= 1) continue;
        const d = deep * (1 - Math.sqrt(q * q + .012)), at = j * MW + (((i % MW) + MW) % MW);
        const old = this.depth[at];
        if (d > old) {
          this.removed += (d - old) * (rr - (d + old) / 2) * cellT * cellY;
          this.depth[at] = d;
        }
      }
    }
    // 変わった行だけを画面側へ送る
    this.lo = Math.min(this.lo, Math.max(0, cj - jr)); this.hi = Math.max(this.hi, Math.min(MH - 1, cj + jr));
  }

  /** 2点の間に、つながった溝があるか。少し横へずれた溝も見る */
  joined(a, dTheta, dy, minDepth, side) {
    const r = radiusAt(a.y), len = Math.hypot(dTheta * r, dy);
    const nx = -dy / len / r, ny = dTheta * r / len;
    for (const t of [.25, .4, .5, .6, .75]) {
      let best = 0;
      for (let s = -2; s <= 2; s++)
        best = Math.max(best, this.at(a.theta + dTheta * t + nx * side * s / 2, a.y + dy * t + ny * side * s / 2));
      if (best < minDepth) return false;
    }
    return true;
  }
}
