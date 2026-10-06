import {
  AdMob,
  BannerAdOptions,
  BannerAdPosition,
  BannerAdSize,
  AdOptions,
  RewardAdOptions,
} from '@capacitor-community/admob';

// Google Official Test Ad IDs
const TEST_BANNER_ID = 'ca-app-pub-3940256099942544/6300978111';
const TEST_INTERSTITIAL_ID = 'ca-app-pub-3940256099942544/1033173712';
const TEST_REWARDED_ID = 'ca-app-pub-3940256099942544/5224354917';

export const initializeAds = async () => {
  try {
    await AdMob.initialize({
      initializeForTesting: true,
    });

    console.log('AdMob initialized successfully');
  } catch (error) {
    console.error('AdMob initialization failed:', error);
  }
};

// ==================== BANNER ====================

export const showBannerAd = async () => {
  try {
    const options: BannerAdOptions = {
      adId: TEST_BANNER_ID,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: true,
    };

    await AdMob.showBanner(options);

    console.log('Banner ad shown');
  } catch (error) {
    console.error('Banner ad failed:', error);
  }
};

export const hideBannerAd = async () => {
  try {
    await AdMob.hideBanner();
  } catch (error) {
    console.error('Banner hide failed:', error);
  }
};

// ==================== INTERSTITIAL ====================

export const showInterstitialAd = async (): Promise<boolean> => {
  try {
    const options: AdOptions = {
      adId: TEST_INTERSTITIAL_ID,
      isTesting: true,
    };

    await AdMob.prepareInterstitial(options);
    await AdMob.showInterstitial();

    console.log('Interstitial ad shown');

    return true;
  } catch (error) {
    console.error('Interstitial ad failed:', error);
    return false;
  }
};

// ==================== REWARDED ====================

export const showRewardedAd = async (): Promise<boolean> => {
  try {
    const options: RewardAdOptions = {
      adId: TEST_REWARDED_ID,
      isTesting: true,
    };

    await AdMob.prepareRewardVideoAd(options);

    const reward = await AdMob.showRewardVideoAd();

    console.log('Reward earned:', reward);

    return true;
  } catch (error) {
    console.error('Rewarded ad failed:', error);
    return false;
  }
};