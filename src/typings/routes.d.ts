import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParams = {
  splash: undefined;
  OnBoardingStack: NavigatorScreenParams<OnBoardingStackParams>;
  newPaywall: { previousScreen: string; navigateTo?: string };
  HomeStack: NavigatorScreenParams<HomeStackParams>;
};
export type OnBoardingStackParams = {
  onboarding: undefined;
  onboardInitials: undefined;
  onboardRizzStart: undefined;
};

export type HomeStackParams = {
  homeScreen: undefined;
  addManually: { hideGender?: boolean; isFromOnboard?: string };
  uploadScreenShot: {
    image?: any;
    isFrom?: string;
  };
  newPaywall: { previousScreen: string, navigateTo?: string };
  pickupLine: undefined;
  pickups: undefined;
  privacyPolicy: undefined;
  submitPickups: undefined;
};

// SPLASH SCREEN
export type SplashScreenProps = NativeStackScreenProps<
  RootStackParams,
  'splash'
>;

// ONBOARDING SCREENS
export type OnboardingProps = NativeStackScreenProps<
  RootStackParams & OnBoardingStackParams,
  'onboarding'
>;
export type OnboardRizzStartProps = NativeStackScreenProps<
  RootStackParams & OnBoardingStackParams,
  'onboardRizzStart'
>;
export type OnboardInitialsProps = NativeStackScreenProps<
  RootStackParams & OnBoardingStackParams,
  'onboardInitials'
>;

// PAYWALL SCREENS
export type PaywallProps = NativeStackScreenProps<RootStackParams, 'paywall'>;
export type NewPaywallProps = NativeStackScreenProps<
  RootStackParams & HomeStackParams,
  'newPaywall'
>;

// Home Screens
export type HomeProps = NativeStackScreenProps<HomeStackParams, 'homeScreen'>;

export type AddManuallyProps = NativeStackScreenProps<
  HomeStackParams,
  'addManually'
>;

// Upload ScreenShots Screen
export type UploadScreenShotProps = NativeStackScreenProps<
  HomeStackParams & RootStackParams,
  'uploadScreenShot'
>;

// PICKUP LINE SCREEN
export type PickupLineProps = NativeStackScreenProps<
  HomeStackParams,
  'pickupLine'
>;
// PICKUP LINE SCREEN
export type PickupsProps = NativeStackScreenProps<HomeStackParams, 'pickups'>;
// PRIVACY POLICY SCREEN
export type PrivacyPolicyProps = NativeStackScreenProps<
  HomeStackParams,
  'privacyPolicy'
>;

// Submit PICKUPS SCREEN
export type SubmitPickupsProps = NativeStackScreenProps<
  HomeStackParams,
  'submitPickups'
>;
