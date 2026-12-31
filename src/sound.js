// 音はページを開いた時に全部作り終える（prepare）。遊んでいる間は再生するだけ。
const RATE = 32000, SCALE = [0, 2, 4, 7, 9], STEPS = 24;
const hz = step => 146.8 * 2 ** ((SCALE[step % 5] + 12 * Math.floor(step / 5)) / 12);
let ctx, out, slideGain, slideFilter;
const bank = {};
let enabled = true;

// --- 波形を作る部品 ---
const blank = sec => new Float32Array(Math.ceil(sec * RATE));
function tone(d, at, f, len, vol, tri) {
  const s0 = Math.floor(at * RATE), n = Math.min(d.length - s0, Math.floor(len * RATE));
  for (let i = 0; i < n; i++) {
    const t = i / RATE, p = f * t, w = tri ? 1 - 4 * Math.abs(((p + .25) % 1) - .5) : Math.sin(p * 2 * Math.PI);
    d[s0 + i] += w * vol * Math.min(1, t / .004) * Math.exp(-6.5 * t / len);
  }
}
function burst(d, at, f, len, vol, q = 1.2) {
  const w = 2 * Math.PI * f / RATE, al = Math.sin(w) / (2 * q), a0 = 1 + al, b = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const s0 = Math.floor(at * RATE), n = Math.min(d.length - s0, Math.floor(len * RATE));
  for (let i = 0; i < n; i++) {
    const x = Math.random() * 2 - 1, y = b * x - b * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    d[s0 + i] += y * vol * 2 * Math.exp(-6.5 * i / n);
  }
}
const rest = () => new Promise(r => setTimeout(r));

export async function prepare(onProgress = () => {}) {
  const make = {};
  for (let s = 0; s < STEPS; s++) {
    const f = hz(s);
    make['eye' + s] = [.6, d => { tone(d, 0, f, .55, .34); tone(d, 0, f * 4, .09, .09); tone(d, 0, f * 2, .25, .08, 1); }];
    make['peel' + s] = [.25, d => { burst(d, 0, 1500 + s * 70, .05, .7, .8); burst(d, .018, 3600, .03, .4); tone(d, 0, f, .22, .16, 1); }];
  }
  make.weak = [.2, d => { tone(d, 0, 185, .12, .18, 1); burst(d, 0, 300, .06, .4); }];
  make.reveal = [.7, d => [8, 10, 12].forEach((s, i) => tone(d, i * .045, hz(s), .5, .08))];
  make.snap = [.25, d => { burst(d, 0, 700, .12, .9); tone(d, 0, 95, .16, .4); }];
  make.free = [1, d => { burst(d, 0, 900, .1, .7); [10, 12, 14, 15].forEach((s, i) => tone(d, i * .06, hz(s), .7, .13)); }];
  make.zaku = [.45, d => { burst(d, 0, 1900, .07, 1, .6); burst(d, .045, 900, .16, .9, .7); burst(d, .11, 2600, .12, .5); tone(d, .03, 120, .16, .35); }];
  make.gold = [1.3, d => [10, 12, 14, 15, 17, 20].forEach((s, i) => { tone(d, i * .07, hz(s), .8, .15); tone(d, i * .07, hz(s) * 2, .4, .05, 1); })];
  make.thud = [.3, d => { tone(d, 0, 82, .2, .6); burst(d, 0, 260, .09, .6); }];
  // 「ポコッ」：下から上へすばやく上がる、丸い音
  for (let s = 0; s < 5; s++) make['poko' + s] = [.32, d => {
    let p = 0; const f0 = 150 + s * 22; for (let i = 0; i < .13 * RATE; i++) { const x = i / RATE; p += (f0 + f0 * 2.6 * Math.min(1, x / .07)) / RATE; d[i] += Math.sin(p * 2 * Math.PI) * .6 * Math.min(1, x / .003) * Math.exp(-x * 26); }
    burst(d, 0, 1200, .03, .5); tone(d, .06, f0 * 3.6, .16, .12); }];
  make.finale = [7.5, d => { for (let i = 0; i < 20; i++) tone(d, i * .3, hz(i), 1.5, .11); }];
  make.noise = [1.5, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }];

  const names = Object.keys(make);
  try {
    for (let i = 0; i < names.length; i++) {
      const [sec, fill] = make[names[i]], d = blank(sec);
      fill(d);
      const b = new AudioBuffer({ length: d.length, sampleRate: RATE });
      b.copyToChannel(d, 0); bank[names[i]] = b;
      if (i % 8 === 7) { onProgress((i + 1) / names.length); await rest(); }
    }
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    out = ctx.createGain(); out.gain.value = enabled ? .8 : 0;
    out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
    const slide = ctx.createBufferSource(); slide.buffer = bank.noise; slide.loop = true;
    slideFilter = ctx.createBiquadFilter(); slideFilter.type = 'bandpass'; slideFilter.Q.value = .7;
    slideGain = ctx.createGain(); slideGain.gain.value = 0;
    slide.connect(slideFilter).connect(slideGain).connect(out); slide.start();
  } catch { ctx = null; } // 音が使えない端末でも、遊べるようにする
  onProgress(1);
}
/** 指で触れた時に呼ぶ（ブラウザは、触れるまで音を許さない） */
export function wake() { if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); }
export function hush() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }
export function setSound(v) { enabled = v; if (ctx) out.gain.setTargetAtTime(v ? .8 : 0, ctx.currentTime, .02); }

export function play(name, step) {
  if (!ctx || ctx.state !== 'running' || !enabled) return;
  const b = bank[step === undefined ? name : name + Math.min(STEPS - 1, step)];
  if (!b) return;
  const s = ctx.createBufferSource(); s.buffer = b; s.connect(out); s.start();
}
/** 溝を彫る「さーっ」。外れると、にごる */
export function carve(speed, off) {
  if (!ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime, v = Math.min(1, speed / 5);
  slideGain.gain.setTargetAtTime(v * (off ? .5 : .24), t, .03);
  slideFilter.frequency.setTargetAtTime(off ? 420 : 2300 + v * 2200, t, .04);
}
