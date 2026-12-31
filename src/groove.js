// 実の表面の「削れた深さ」を、横=角度、縦=高さの地図として持つ。
import { TAU, HALF, radiusAt, eyes, wrap } from './lattice.js';

// スマホでは地図を小さくして軽くする
export const LITE = !!globalThis.matchMedia?.('(pointer: coarse)').matches;
export const MW = LITE ? 768 : 1024, MH = LITE ? 384 : 512;
const cellY = 2 * HALF / MH, cellT = TAU / MW;


export class Groove {
  constructor() { this.depth = new Float32Array(MW * MH); this.rind = new Float32Array(MW * MH); this.reset(false); }
  /** skin=皮つきで始めるか */
  reset(skin) {
    this.depth.fill(0); this.rind.fill(skin ? 1 : 0); this.removed = 0; this.all(); this.skin = skin ? 1 : 0; this.total = 0;
    for (let j = 0; j < MH; j++) this.total += Math.PI * radiusAt((j + .5) * cellY - HALF) ** 2 * cellY;
  }
  all() { this.lo = 0; this.hi = MH - 1; }
  touch(a, b) { this.lo = Math.min(this.lo, Math.max(0, a)); this.hi = Math.max(this.hi, Math.min(MH - 1, b)); }
  get remaining() { return 1 - this.removed / this.total; }
  rindAt(theta, y) { return this.rind[Math.max(0, Math.min(MH - 1, Math.floor((y + HALF) / cellY))) * MW + (((Math.floor(theta / cellT) % MW) + MW) % MW)]; }

  /** 皮を帯にむく。thin=緑が残る割合、thick=実まで削る深さ */
  skinStrip(theta, y1, y2, halfW, thin, thick) {
    const j1 = Math.max(0, Math.floor((Math.min(y1, y2) + HALF) / cellY - 2)), j2 = Math.min(MH - 1, Math.ceil((Math.max(y1, y2) + HALF) / cellY + 2)), ci = Math.round(theta / cellT), ir = Math.ceil(halfW / cellT);
    let cut = 0;
    for (let j = j1; j <= j2; j++) for (let i = ci - ir; i <= ci + ir; i++) {
      const k = j * MW + (((i % MW) + MW) % MW), q = Math.abs(i * cellT - theta) / halfW;
      const was = this.rind[k];
      if (was > 0) {
        // 縁はなだらかに薄くなる。速すぎた時の緑は、しま模様のように残る
        const keep = Math.max(Math.min(1, Math.max(0, (q - .86) / .14)), thin > 0 ? Math.min(1, Math.max(0, (thin - .5 - .25 * Math.sin(i * .21 + Math.sin(j * .05) * 2) - .25 * Math.sin(j * .11 + i * .047)) * 6)) : 0);
        if (keep < was) { this.rind[k] = keep; cut += was - keep; }
      }
      const d = thick * Math.min(1, (1 - q) * 5), old = this.depth[k];
      if (d > old) { this.removed += (d - old) * cellT * cellY; this.depth[k] = d; }
    }
    this.skin -= cut / (MW * MH); this.touch(j1, j2); return cut;
  }
  clearRind() { this.rind.fill(0); this.skin = 0; this.all(); }

  /** ちぎる実：目ごとの区画を作っておき、1つずつ深くえぐる */
  makeCells() {
    this.cell = new Int16Array(MW * MH); this.edge = new Float32Array(MW * MH);
    for (let j = 0; j < MH; j++) {
      const y = (j + .5) * cellY - HALF, near = eyes.filter(e => Math.abs(e.y - y) < .62), r = radiusAt(y);
      for (let i = 0; i < MW; i++) {
        let a = 9, b = 9, n = 0; const th = (i + .5) * cellT;
        for (const e of near) { const u = wrap(th - e.theta) * r, d = u * u + (e.y - y) ** 2; if (d < a) { b = a; a = d; n = e.n; } else if (d < b) b = d; }
        this.cell[j * MW + i] = n; this.edge[j * MW + i] = Math.sqrt(b) - Math.sqrt(a);
      }
    }
  }
  pluck(e, deep) {
    const jr = Math.ceil(.5 / cellY), cj = Math.round((e.y + HALF) / cellY), a = Math.max(0, cj - jr), b = Math.min(MH - 1, cj + jr);
    for (let j = a; j <= b; j++) for (let i = 0; i < MW; i++) {
      const k = j * MW + i; if (this.cell[k] !== e.n) continue;
      const q = Math.min(1, this.edge[k] / .26); this.rind[k] = Math.max(0, 1 - this.edge[k] / .05); this.depth[k] = deep * q * (2 - q);
    }
    this.touch(a, b);
  }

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
    this.touch(cj - jr, cj + jr); // 変わった行だけを画面側へ送る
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
