import analytics from '@react-native-firebase/analytics';

// ─── Helper ───────────────────────────────────────────────────────────────────
const logEvent = (name: string, params?: Record<string, any>): Promise<void> =>
  analytics()
    .logEvent(name, params)
    .then(() => {
      console.log(`[Analytics] ✅ ${name}`, params ?? '');
    })
    .catch(err => {
      console.warn(`[Analytics] ❌ ${name}`, err);
    });

// ─── Step name map ────────────────────────────────────────────────────────────
const ONBOARD_STEP_NAMES: Record<number, string> = {
  1: 'upload_chat_intro',
  2: 'language_selection',
  3: 'dialect_selection',
  4: 'customizing_loader',
  5: 'language_mode',
  6: 'dialect_preferences',
  7: 'genz_mode',
  8: 'rizz_tone',
  9: 'share_feedback',
  10: 'upload_input',
};

// ─── Onboard Initials ─────────────────────────────────────────────────────────

export const logOnboardingStarted = () =>
  logEvent('onboarding_started');

export const logOnboardingGetStarted = () =>
  logEvent('onboarding_get_started');

// ─── Onboard Rizz Start ───────────────────────────────────────────────────────

export const logOnboardingStepViewed = (step: number) =>
  logEvent('onboarding_step_viewed', {
    step_number: step,
    step_name: ONBOARD_STEP_NAMES[step] ?? `step_${step}`,
  });

export const logOnboardingLanguageSelected = (language: string) =>
  logEvent('onboarding_language_selected', { language });

export const logOnboardingDialectSelected = (dialect: string) =>
  logEvent('onboarding_dialect_selected', { dialect });

export const logOnboardingGenzToggled = (enabled: 1 | 0) =>
  logEvent('onboarding_genz_toggled', { enabled });

export const logOnboardingToneSelected = (tone: string) =>
  logEvent('onboarding_tone_selected', { tone });

export const logOnboardingFeedbackSubmitted = () =>
  logEvent('onboarding_feedback_submitted');

export const logOnboardingUploadAction = (
  action: 'uploaded' | 'skipped' | 'manual',
) => logEvent('onboarding_upload_action', { action });

export const logOnboardingApiCompleted = (params: {
  language: string;
  dialect: string;
  rizz_type: string;
  gender: string;
}) => logEvent('onboarding_api_completed', params);

export const logOnboardingApiFailed = () =>
  logEvent('onboarding_api_failed');

// ─── Paywall ──────────────────────────────────────────────────────────────────

export const logPaywallViewed = () => logEvent('paywall_viewed');

export const logPaywallPlanSelected = (plan: string) =>
  logEvent('paywall_plan_selected', { plan });

export const logPaywallTrialToggled = (enabled: 1 | 0) =>
  logEvent('paywall_trial_toggled', { enabled });

export const logPurchaseInitiated = (plan: string, price: string) =>
  logEvent('purchase_initiated', { plan, price });

export const logPurchaseCompleted = (plan: string, product_id: string) =>
  logEvent('purchase_completed', { plan, product_id });

export const logPurchaseCancelled = (plan: string) =>
  logEvent('purchase_cancelled', { plan });

export const logPurchaseFailed = (error_message: string) =>
  logEvent('purchase_failed', {
    error_message: error_message.slice(0, 100),
  });

export const logOneTimeOfferShown = () =>
  logEvent('one_time_offer_shown');

export const logRestoreTapped = () => logEvent('restore_tapped');

export const logRestoreSuccess = () => logEvent('restore_success');

export const logRestoreFailed = () => logEvent('restore_failed');
