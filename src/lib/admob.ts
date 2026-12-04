import {
  AdMob,
  BannerAdOptions,
  BannerAdPosition,
  BannerAdSize,
  AdOptions,
  RewardAdOptions,
} from '@capacitor-community/admob';

// REAL ADMOB IDs
const BANNER_ID = 'ca-app-pub-4087959609582329/3560819408';
const INTERSTITIAL_ID = 'ca-app-pub-4087959609582329/5145575842';
const REWARDED_ID = 'ca-app-pub-4087959609582329/1753125748';

// Ad readiness
let interstitialReady = false;
let rewardedReady = false;

// Prevent duplicate loading
let interstitialLoading: Promise<boolean> | null = null;
let rewardedLoading: Promise<boolean> | null = null;

// Prevent simultaneous showing
let interstitialShowing = false;
let rewardedShowing = false;


// ==================== INITIALIZE ====================

export const initializeAds = async () => {
  try {
    await AdMob.initialize();

    console.log('AdMob initialized successfully');

    await Promise.all([
      preloadInterstitialAd(),
      preloadRewardedAd(),
    ]);

  } catch (error) {
    console.error('AdMob initialization failed:', error);
  }
};


// ==================== BANNER ====================

export const showBannerAd = async () => {
  try {
    const options: BannerAdOptions = {
      adId: BANNER_ID,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
    };

    await AdMob.showBanner(options);
    console.log('Banner ad shown');

  } catch (error) {
    console.error('Banner ad failed:', error);
  }
};

export const hideBannerAd = async () => {
  try {
    await AdMob.removeBanner();
    console.log('Banner removed');

  } catch (error) {
    console.error('Banner remove failed:', error);
  }
};


// ==================== INTERSTITIAL PRELOAD ====================

export const preloadInterstitialAd = async (): Promise<boolean> => {

  if (interstitialReady) return true;

  if (interstitialLoading) {
    return interstitialLoading;
  }

  interstitialLoading = (async () => {
    try {
      const options: AdOptions = {
        adId: INTERSTITIAL_ID,
      };

      await AdMob.prepareInterstitial(options);

      interstitialReady = true;

      console.log('Interstitial ad READY');

      return true;

    } catch (error) {
      interstitialReady = false;

      console.error('Interstitial preload failed:', error);

      return false;

    } finally {
      interstitialLoading = null;
    }
  })();

  return interstitialLoading;
};


// ==================== INTERSTITIAL SHOW ====================

export const showInterstitialAd = async (): Promise<boolean> => {

  if (interstitialShowing) return false;

  interstitialShowing = true;

  try {

    if (!interstitialReady) {
      const loaded = await preloadInterstitialAd();

      if (!loaded) return false;
    }

    interstitialReady = false;

    await AdMob.showInterstitial();

    console.log('Interstitial ad shown');

    return true;

  } catch (error) {

    console.error('Interstitial show failed:', error);

    return false;

  } finally {

    interstitialShowing = false;

    void preloadInterstitialAd();
  }
};


// ==================== REWARDED PRELOAD ====================

export const preloadRewardedAd = async (): Promise<boolean> => {

  if (rewardedReady) return true;

  if (rewardedLoading) {
    return rewardedLoading;
  }

  rewardedLoading = (async () => {
    try {
      const options: RewardAdOptions = {
        adId: REWARDED_ID,
      };

      await AdMob.prepareRewardVideoAd(options);

      rewardedReady = true;

      console.log('Rewarded ad READY');

      return true;

    } catch (error) {

      rewardedReady = false;

      console.error('Rewarded preload failed:', error);

      return false;

    } finally {
      rewardedLoading = null;
    }
  })();

  return rewardedLoading;
};


// ==================== REWARDED SHOW ====================

export const showRewardedAd = async (): Promise<boolean> => {

  if (rewardedShowing) return false;

  rewardedShowing = true;

  try {

    if (!rewardedReady) {
      const loaded = await preloadRewardedAd();

      if (!loaded) return false;
    }

    rewardedReady = false;

    const reward = await AdMob.showRewardVideoAd();

    console.log('Reward earned:', reward);

    return true;

  } catch (error) {

    console.error('Rewarded ad failed or cancelled:', error);

    return false;

  } finally {

    rewardedShowing = false;

    void preloadRewardedAd();
  }
};