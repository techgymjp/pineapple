// 言語ごとの入口（OGPつき）を作る。文言か template.html を変えたら `npm run build`。
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LANGS, RTL, text, pageTitle } from '../src/i18n.js';
const ROOT = 'https://techgymjp.github.io/pineapple/';
const LOCALE = { ja: 'ja_JP', en: 'en_US', es: 'es_ES', pt: 'pt_BR', de: 'de_DE', fr: 'fr_FR', it: 'it_IT', ko: 'ko_KR', 'zh-Hant': 'zh_TW', id: 'id_ID', ru: 'ru_RU', vi: 'vi_VN', tr: 'tr_TR', th: 'th_TH', ar: 'ar_AR', hi: 'hi_IN', bn: 'bn_BD', ur: 'ur_PK', sw: 'sw_KE', ta: 'ta_IN' };
const at = l => ROOT + (l === 'ja' ? '' : l + '/');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const tpl = readFileSync('tools/template.html', 'utf8');
const alt = LANGS.map(([l]) => `<link rel="alternate" hreflang="${l}" href="${at(l)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${ROOT}">`;
for (const [l] of LANGS) {
  const t = text[l], v = { LANG: l, DIR: RTL.includes(l) ? 'rtl' : 'ltr', AUTO: l === 'ja' ? ' data-auto' : '', TITLE: esc(pageTitle(l)), NAME: esc(t.title), DESC: esc(t.desc),
    BASE: l === 'ja' ? '' : '<base href="../">\n', URL: at(l), ALT: alt, ROOT, LOCALE: LOCALE[l], LOADING: esc(t.loading), HOW: esc(t.how), PLUCK: esc(t.pluck), DAILY: esc(t.daily) };
  if (l !== 'ja') mkdirSync(l, { recursive: true });
  writeFileSync(l === 'ja' ? 'index.html' : l + '/index.html', tpl.replace(/%([A-Z]+)%/g, (_, k) => v[k]));
}
