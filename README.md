# パイナップル（仮）

目の並びに隠れた「らせんの道」を見つけて彫る、縦画面の3Dゲーム。葉と底を切る → 皮をむく → 道を彫ってはがす → 真上から見た渦で本数を数える、までを1個ずつ遊ぶ。

遊ぶ：https://techgymjp.github.io/pineapple/

- 調整する数字（目の間隔、溝の幅、外れてもよい幅など）は、すべて `src/config.js`
- 実の種類（ふつう、小さい、大きい、いびつ、手でちぎる）と出てくる順番も `src/config.js` の `kinds` と `order`。`-m` は左巻き
- 光る道は、慣れると消える（`guides`）。設定で「いつも出す」「出さない」も選べる
- 文言は `src/i18n.js`（20言語）。文言か `tools/template.html` を変えたら `npm run build` で各言語の `index.html` を作り直す
- `npm start` で手元で動かす。`npm test` で目の並びの計算を確かめる
- `node tools/check-rules.mjs`、`node tools/check-text.mjs`、`node tools/play.mjs 8 <保存先>` 、`node tools/check-stages.mjs <実の番号|pluck>`、`node tools/check-read.mjs <実の番号>` は、本物の画面を自動で操作して確かめる（Playwrightが必要）
- `node tools/make-images.mjs` で OGP画像とアイコンを作り直す

公開は GitHub Pages（`main` ブランチの直下）。`vendor/` は three.js r180（MIT）。題名の書体は Mochiy Pop One（SIL OFL）の一部。
