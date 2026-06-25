const ENDPOINTS = {
  onboard: 'onboard',
  isUserExist: 'user/is-user-exist',
  profilePreferences: 'user/profile-preferences',
  updatePreferences: 'user/update-profile-preferences',
  getPickupLineUsingAI: 'user/pickup-line',
  ManualMessage: 'user/manual-message',
  getResponseByImage: 'user/get-response-by-image',
  restorePurchase: 'user/restore-purchase',
  deleteUserData: 'user/delete-account',
  submitPickups: 'user/submit-pickup-line',
  getLanguages: 'user/get-language',
  getPickUpLinesUsingStoredLines: 'user/pickup-line/random',
  validateInfluencerLink: 'influencer/validate',
  onboardInfluencer: 'influencer/onboard',
  byPassUser: 'update-subscription',
};

export default ENDPOINTS;
