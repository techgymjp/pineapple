// 広告（Google AdMob）。スマホアプリの時だけ動く。Web版では何もしない
// 出す場面は main.js：バナー＝題名・遊び方・設定（一時停止）・結果、全画面＝始める・題名へ戻る・再開・もう1個、リワード＝金の目のやり直し
import * as snd from './sound.js';
const UNITS = {
  // Google 公式のテスト用
  test: { inter: 'ca-app-pub-3940256099942544/1033173712', reward: 'ca-app-pub-3940256099942544/5224354917', banner: 'ca-app-pub-3940256099942544/9214589741' },
  // AdMob の「パイナップル」（Android）の広告ユニット。空の種類は出さない
  production: { inter: 'ca-app-pub-6411535997477460/6198794297', reward: 'ca-app-pub-6411535997477460/5238588925', banner: 'ca-app-pub-6411535997477460/6071635939' },
};
const RETRY = 20000, cap = globalThis.Capacitor;
export const native = !!cap?.isNativePlatform?.();
export const plugin = name => (native && cap.Plugins?.[name]) || null;
const AdMob = plugin('AdMob'), testing = globalThis.AD_MODE !== 'production', ids = UNITS[testing ? 'test' : 'production'];
let ready = false, showing = false, bannerOn = false, wanted = false, created = false, height = 0;
const waiting = {}, slot = {
  inter: { loaded: false, busy: null, load: () => AdMob.prepareInterstitial({ adId: ids.inter, isTesting: testing }) },
  reward: { loaded: false, busy: null, load: () => AdMob.prepareRewardVideoAd({ adId: ids.reward, isTesting: testing }) },
};
/** 先に読みこんでおく。失敗したら、少し待ってもう一度 */
function prepare(k) {
  const s = slot[k]; if (!ready || !ids[k] || s.loaded || s.busy) return;
  s.busy = s.load().then(() => { s.loaded = true; }, () => { setTimeout(() => prepare(k), RETRY); }).finally(() => { s.busy = null; });
}
function finish(k, v) { if (!waiting[k]) return; showing = false; snd.wake(); const w = waiting[k]; waiting[k] = null; w(v); prepare(k); setTimeout(place); } // バナーは、次の画面が決まってから
function open(k, f) {
  showing = true; slot[k].loaded = false; snd.hush(); place();
  return new Promise(r => { waiting[k] = r; f().catch(() => finish(k, false)); });
}
function space() { document.documentElement.style.setProperty('--banner', (bannerOn ? height : 0) + 'px'); }
function place() {
  if (!ready || !ids.banner) return; const on = wanted && !showing; if (on === bannerOn) return; bannerOn = on; space();
  if (on && !created) { created = true; AdMob.showBanner({ adId: ids.banner, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: testing }).catch(() => { created = bannerOn = false; space(); }); }
  else if (on) AdMob.resumeBanner().catch(() => {}); else if (created) AdMob.hideBanner().catch(() => {});
}
async function init() {
  try { await AdMob.initialize({ initializeForTesting: testing }); } catch { return; }
  // 欧州などで必要な同意の確認。確認そのものが失敗しても、広告は出せるようにする
  try {
    let c = await AdMob.requestConsentInfo(); if (c.status === 'REQUIRED' && c.isConsentFormAvailable) c = await AdMob.showConsentForm();
    ready = c.canRequestAds !== false; ads.privacy = c.privacyOptionsRequirementStatus === 'REQUIRED';
  } catch { ready = true; }
  let got = false; const on = (n, f) => AdMob.addListener(n, f);
  on('bannerAdSizeChanged', i => { height = i?.height || 0; space(); }); on('bannerAdFailedToLoad', () => { height = 0; space(); });
  on('interstitialAdDismissed', () => finish('inter')); on('interstitialAdFailedToShow', () => finish('inter'));
  on('onRewardedVideoAdShowed', () => { got = false; }); on('onRewardedVideoAdReward', () => { got = true; });
  on('onRewardedVideoAdDismissed', () => finish('reward', got)); on('onRewardedVideoAdFailedToShow', () => finish('reward', false));
  prepare('inter'); prepare('reward'); place();
}
export const ads = {
  available: !!AdMob, privacy: false,
  get showing() { return showing; },
  get canReward() { return ready && slot.reward.loaded && !showing; },
  /** 全画面広告を出し、閉じたら f を呼ぶ。読みこめていない時と Web版では、すぐ呼ぶ */
  between(f) { if (showing) return; if (!ready || !slot.inter.loaded) return f(); open('inter', () => AdMob.showInterstitial()).then(f); },
  /** 最後まで見たら true */
  reward() { return this.canReward ? open('reward', () => AdMob.showRewardVideoAd()) : Promise.resolve(false); },
  banner(v) { wanted = v; place(); },
  openPrivacy() { AdMob?.showPrivacyOptionsForm().catch(() => {}); },
};
if (AdMob) init();
