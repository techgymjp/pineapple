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
- `node tools/check-gold.mjs` は点・金の目・タイム、`node tools/check-app.mjs` はアプリの広告・戻るボタン・やり直しを確かめる（先に `npm run build:app`）

## Android アプリ

パッケージ名は `jp.techgym.pineapple`。Capacitor 8 で、ゲームのファイルをアプリに同梱する。`main` に push すると GitHub Actions が動作確認用の APK を作り、リリースに載せる。

- リリース画面：https://github.com/techgymjp/pineapple/releases/tag/android-latest
- APK 直接：https://github.com/techgymjp/pineapple/releases/latest/download/pineapple.apk

<img src="docs/apk-qr.png" alt="リリース画面の QR コード" width="180">

| 広告（アプリだけ） | 出す場面 |
| --- | --- |
| バナー | 題名・遊び方・設定（一時停止）・結果 |
| 全画面 | 始める・題名へ戻る・一時停止からの再開・もう1個むく（最初からむく） |
| リワード | 金の目を取りそこねた時、同じ所からやり直す（1個につき5回まで） |

- 広告ユニットIDは `src/ads.js` の `UNITS.production`（空の種類は出さない）。AdMob のアプリIDは `scripts/android-names.mjs`（変えたら実行し直す）
- 動作確認用の APK はテスト広告。Google Play 用の AAB だけ `ADMOB_MODE=production` で作る（GitHub Secrets に署名鍵の4つを登録すると、自動で作られる）
- 手元で開く：`npm ci`、`npm run android:sync`、`npm run android:open`
- アイコンとストア用の画像：`node tools/make-app-images.mjs` のあと `python3 tools/make-app-icons.py`。言語ごとの画面は `node tools/make-store-shots.mjs [言語,…]`。掲載文は `docs/store/listings/listings.json`（20言語）。Google Play への登録と申請は techgymjp/play-publisher から行う

## Web版

公開は GitHub Pages（`main` ブランチの直下）。`vendor/` は three.js r180（MIT）。題名の書体は Mochiy Pop One（SIL OFL）の一部。
