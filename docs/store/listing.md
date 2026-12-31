# Google Play ストア掲載情報

20言語ぶん。Google Play への登録と申請は techgymjp/play-publisher の Actions から行う（このリポジトリに鍵は置かない）。

| 用途 | ファイル | 作り方 |
| --- | --- | --- |
| 掲載文 | `listings/listings.json`（読みやすい形は `listings/<言語コード>.txt`） | 手で直す。両方を同じ内容にする |
| リリースノート | `release-notes.json` | 手で直す |
| アイコン 512×512 | `play/icon-512.png` | `node tools/make-app-images.mjs` → `python3 tools/make-app-icons.py` |
| フィーチャーグラフィック 1024×500 | `play/<言語コード>/feature-graphic.png` | `node tools/make-store-shots.mjs [言語,…]` |
| スクリーンショット 1080×1920 | `play/<言語コード>/screenshots/1〜6.jpg` | 同上 |

- 1枚目は、皮つきの実のまま使う（目や穴の大写しを1枚目にしない）
- アプリ名は30字、簡単な説明は80字、詳しい説明は4000字まで。`npm test` で確かめる
- 「無料」「No.1」などの価格・順位の言葉、絵文字、品種名、らせんの本数の断定は入れない
