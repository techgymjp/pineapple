// アプリ（Android）に入れるファイルを www/ にまとめる： npm run build:app
// ADMOB_MODE=production の時だけ本番の広告。それ以外はテスト広告
import { rmSync, mkdirSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
const mode = process.env.ADMOB_MODE === 'production' ? 'production' : 'test', { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const name = process.env.VERSION_CODE ? `v${process.env.VERSION_NAME || version} (build ${process.env.VERSION_CODE})` : `v${version} (dev)`;
rmSync('www', { recursive: true, force: true }); mkdirSync('www');
for (const d of ['src', 'vendor', 'assets']) cpSync(d, 'www/' + d, { recursive: true, filter: f => !/ogp\.jpg$|icon-180\.png$|assets\/app/.test(f) });
const cut = (s, re, what) => { const r = s.replace(re, ''); if (r === s) throw new Error(what + ' が見つからない'); return r; };
// Web版だけのもの（検索・シェア用の情報、ほかの言語のページ、自動テストの窓口）は取り除く
let html = cut(readFileSync('index.html', 'utf8'), /^<(meta (property="og:|name="twitter:)|link rel="(canonical|alternate|apple-touch-icon)").*\n/gm, 'Web用の情報');
html = html.replace('<script type="module"', `<script>window.AD_MODE='${mode}';window.APP_VERSION='${name}'</script>\n<script type="module"`);
writeFileSync('www/index.html', html);
writeFileSync('www/src/main.js', cut(readFileSync('src/main.js', 'utf8'), /\/\/ @web-only-start[\s\S]*?\/\/ @web-only-end\n/, '@web-only'));
console.log(`www/ を作りました（広告: ${mode}、${name}）`);
