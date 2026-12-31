// ホーム画面に出るアプリ名を、20言語分つくる： node scripts/android-names.mjs
import { mkdirSync, writeFileSync } from 'node:fs'; import { text } from '../src/i18n.js';
const dir = { id: 'in', 'zh-Hant': 'zh-rTW' }, base = 'android/app/src/main/res/values', esc = s => s.replace(/&/g, '&amp;').replace(/'/g, "\\'"), 
  // アイコンの下では長い名前が途中で切れるので、「パイナップル」だけにする
  short = { en: 'Pineapple', ja: 'パイナップル', es: 'Piña', pt: 'Abacaxi', de: 'Ananas', fr: 'Ananas', it: 'Ananas', ko: '파인애플', 'zh-Hant': '鳳梨', id: 'Nanas', ru: 'Ананас', vi: 'Dứa', tr: 'Ananas', th: 'สับปะรด', ar: 'أناناس', hi: 'अनानास', bn: 'আনারস', ur: 'انناس', sw: 'Nanasi', ta: 'அன்னாசி' }, name = l => short[l];
const xml = (l, more = '') => `<?xml version='1.0' encoding='utf-8'?>\n<resources>\n    <string name="app_name">${esc(name(l))}</string>\n    <string name="title_activity_main">${esc(name(l))}</string>\n${more}</resources>\n`;
// AdMob のアプリID：今は Google のテスト用。AdMob に登録したら、ここを差し替えて実行し直す
writeFileSync(base + '/strings.xml', xml('en', `    <string name="package_name">jp.techgym.pineapple</string>\n    <string name="custom_url_scheme">jp.techgym.pineapple</string>\n    <string name="admob_app_id">ca-app-pub-3940256099942544~3347511713</string>\n`));
for (const l of Object.keys(text)) if (l !== 'en') { const d = `${base}-${dir[l] || l}`; mkdirSync(d, { recursive: true }); writeFileSync(d + '/strings.xml', xml(l)); console.log(l, name(l)); }
