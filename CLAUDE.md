# Kioku（自分用の暗記カードWebアプリ）

- iPhoneのホーム画面に追加して使うPWA。素のHTML/CSS/JavaScriptのみで、ビルドツールや依存パッケージはない
- アプリ本体は `kioku/` フォルダにある。GitHub Pages（main ブランチの root）で公開され、URLは https://kazukazu6617-svg.github.io/kioku/kioku/
- カードのデータは利用者のiPhoneの localStorage（キー `kioku.v1`）だけに保存している。保存形式を変えるときは、既存データを読み込めるようにし、データが消えないようにする

## 変更するときのルール
- `kioku/` 内のファイルを変更したら、必ず `kioku/sw.js` の `CACHE` の番号を1つ上げる（例：`kioku-v4` → `kioku-v5`）。上げないとiPhoneに反映されない
- `kioku/app.js` の `APP_VERSION` も上げる
- 画面の文言は日本語。デザインは「iOSの画面構成＋ポップな色＋紙の単語カード」の方針を保つ
- 復習間隔のルール（忘却曲線、4段階評価、いつでも復習）は `kioku/README.md` の「復習のルール」に従う。変えたら README も直す
- 変更は main ブランチに直接コミットしてよい（利用者は本人だけ）
- 利用者への説明は日本語で行う
