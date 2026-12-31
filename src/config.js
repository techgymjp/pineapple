// 調整する数字は、すべてここにある。
// 長さの単位は「実の半径 = 1」。円周は 2π（約6.28）。
export const CONFIG = {
  // --- 目の並べ方（ゲームの土台） ---
  turnDeg: 137.5,        // 1つ進むごとに回る角度
  // 実の種類。eyes=目の数、rise=1つ進むごとに上がる高さ（円周に対する割合）、
  // families=道になる番号の差、scale=目と溝の大きさ、bend=道の曲がり、lump=形のゆがみ
  kinds: {
    normal: { eyes: 150, rise: 0.00265, families: [8, 13, 21], scale: 1 },
    small: { eyes: 100, rise: 0.0039, families: [8, 13, 21], scale: 1.22 },
    big: { eyes: 320, rise: 0.00118, families: [13, 21, 34], scale: 0.66 },
    odd: { eyes: 150, rise: 0.00265, families: [8, 13, 21], scale: 1, bend: 0.34, lump: 0.055 },
    pluck: { eyes: 66, rise: 0.0058, families: [5, 8, 13], scale: 1.55, pluck: true },
  },
  // 「もう1個」で出てくる順番。最後まで行ったら、2番目へ戻る。mは左巻き
  order: ['normal', 'small', 'normal-m', 'odd', 'big', 'odd-m', 'small-m', 'big-m'],
  taperTop: 0.17,        // 上の細さ
  taperBottom: 0.12,     // 下の細さ
  margin: 0.1,           // 端の目から切り口までの余白

  // --- 皮むき ---
  peelWidth: 0.46,       // 1回でむける幅の半分（角度）
  peelSlow: 1.8,         // これより遅いと、実まで厚くむける（1秒に進む長さ）
  peelFast: 11,          // これより速いと、緑が残る
  peelEnough: 0.03,      // 残った皮がこの割合より少なければ、むき終わり

  pluckDepth: 0.4,       // 手でちぎった時の、くぼみの深さ

  // --- 溝と、外れてもよい幅（ふつうの実での値。ほかの実は scale 倍） ---
  grooveHalfWidth: 0.115,
  grooveDepth: 0.14,
  hitWidth: 0.095,       // 目の中心からこの幅までなら、きれいに浮く
  weakWidth: 0.15,       // ここまでは浅く浮く（鎖がそこで切れる）
  linkMinDepth: 0.45,    // 目と目の間の溝が、この深さ（割合）より浅いとつながらない
  gouge: 1.3,            // 道から外れた時に、溝が深くなる倍率

  // --- 刃の速さ（1秒に進む表面の長さ） ---
  fastSpeed: 7,          // ここから浅くなり始める
  tooFastSpeed: 13,      // ここで一番浅い

  // --- 実の回り方 ---
  frontAngle: 0.2,       // 指がこの角度まで正面から離れると、残りは実が回って進む
  frontHold: 0.35,       // 刃が正面から横へ離れてよい幅
  fingerSmooth: 0.03,    // 指の動きをならす秒数
  bladeLeadPx: 34,       // 刃が指より先に出る量（指で隠れないように）

  // --- 光る道（段階2）。慣れるほど下の行へ進む ---
  // from   … これまでにはがした鎖の数がこれ以上なら、この行を使う
  // show   … 道が光っている秒数（0なら光らない）
  // settle … 進むにつれ道が刃の下へ寄る距離。小さいほどやさしい
  // drift  … 刃が道から横へずれていく強さ。目を見て、指で左右に合わせる
  // push   … 刃が正面の端にいる時、さらに外へ動かした指が実を押し回す強さ
  guides: [
    { from: 0, show: Infinity, settle: 0.5, drift: 0, push: 0 },
    { from: 3, show: 0.9, settle: 0.9, drift: 0.05, push: 0.25 },
    { from: 7, show: 0, settle: 1.5, drift: 0.1, push: 0.45 },
  ],
  helpAfterMisses: 2,    // 続けてこの回数しくじると、次に触れた時だけ道が光る
  chainCounts: 4,        // 目がこの数以上つながった鎖を「はがした」と数える

  // --- 触る ---
  pickRadius: 0.24,
  decidePx: 14,          // これだけ動かすと道が決まる
  pullStart: 0.28,       // これだけ引くと、はがれ始める

  // --- はがす速さ（1秒あたりの目の数） ---
  chainSlow: 7,
  chainFast: 17,
  keepChains: 5,         // 台の上に残す鎖の数

  // --- 点と目標 ---
  eyePoints: 10,         // 鎖の1つ目の目の点。2つ目は2倍、3つ目は3倍…と上がる
  justWidth: 0.45,       // 目の真ん中から、当たり幅のこの割合までを通ると「ぴったり」（点が2倍）
  goldRounds: 5,         // 1個の実で、金の目が出る回数
  goldPoints: 1000,      // 金の目を1本でつないだ点。続けて成功すると2倍、3倍…
  redoMax: 5,            // アプリだけ：広告を見て金の目をやり直せる回数（1個につき）
  redoWait: 2, redoShow: 7, // やり直しの案内を出すまでの秒と、出している秒
  cleanPoints: 3000,     // 取り残しがない時の点
  fleshPoints: 50,       // 残った実1%ごとの点
  parBase: 60,           // 目標タイム（秒）＝これ＋目の数×parEye。目を全部取って、これより早いほど点が増える
  parEye: 1.2,
  timePoints: 25,        // 目標タイムより1秒早いごとの点
  goalFlesh: 80,         // 星の条件：残った実（1個ごとに1%ずつ上がる）
  goalFleshMax: 86,
  goalGold: 2,           // 星の条件：金の目をつないだ回数（4個ごとに1回ずつ増える）

  finalSpinSeconds: 5,
  openSeconds: 1.7,      // 側面が、真上から見た渦に開く時間
  countSeconds: 2.6,     // 渦の道を数える時間
};
