import React, { FC, useEffect, useRef } from 'react';
import { Animated, ImageBackground, Linking, Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import Purchases from 'react-native-purchases';
import {
  getTrackingStatus,
  requestTrackingPermission,
} from 'react-native-tracking-transparency';
import analytics from '@react-native-firebase/analytics';
import IMAGES from '../../assets/Images';
import {
  InfluencerSliceType,
  setInfluencerData,
  setINviteToken,
  setIsFromInfluencerLink,
} from '../../redux/slices/influencerData';
import {
  isUserExistApiResponse,
  setUserData,
} from '../../redux/slices/userSlice';
import { useAppDispatch } from '../../redux/store';
import ENDPOINTS from '../../service/ApiEndpoints';
import { fetchData } from '../../service/ApiService';
import { SplashScreenProps } from '../../typings/routes';
import { horizontalScale, verticalScale } from '../../utils/Metrics';
import styles from './styles';

const Splash: FC<SplashScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();

  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Track if we've already navigated to avoid double-routing
  const hasNavigated = useRef(false);

  const animateLogo = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.75,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 2.05,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleNavigation = async () => {
    try {
      let token = null;

      // 1. Check for Initial Deep Link (Cold Start with App already installed)
      const initialUrl = await Linking.getInitialURL();
      if (initialUrl && initialUrl.includes('token=')) {
        // Use URLSearchParams for safer parsing if token isn't the last param
        const urlObj = new URL(initialUrl);
        token = urlObj.searchParams.get('token');
      }

      // 2. Android Referrer Check (First time install)
      // We must AWAIT this, otherwise the code moves to getUserData() too soon
      if (!token && Platform.OS === 'android') {
        try {
          const installReferrer = await DeviceInfo.getInstallReferrer();
          if (installReferrer && installReferrer.includes('token=')) {
            // Referrer strings are often like "token=123&other=abc"
            const params = new URLSearchParams(installReferrer);
            token = params.get('token');
          }
        } catch (e) {
          console.log(
            'Referrer not available (likely not a Play Store install)',
          );
        }
      }

      // 3. Process the Token if found
      if (token) {
        const response = await fetchData<InfluencerSliceType>(
          `${ENDPOINTS.validateInfluencerLink}?token=${token}`,
        );

        if (response.data.success && !hasNavigated.current) {
          hasNavigated.current = true;
          dispatch(setINviteToken(token));
          dispatch(setIsFromInfluencerLink(true));
          dispatch(setInfluencerData(response.data.data));

          navigation.replace('OnBoardingStack', {
            screen: 'onboardInitials',
          });
          return; // STOP here, we are navigating to influencer flow
        }
      }

      // 4. Default: No valid token, proceed to normal login/home logic
      await getUserData();
    } catch (error) {
      console.error('Init Error:', error);
      navigation.replace('OnBoardingStack', { screen: 'onboardInitials' });
    }
  };

  const getUserData = async () => {
    try {
      const appUserID = await Purchases.getAppUserID();
      if (!appUserID) return;

      const response = await fetchData<isUserExistApiResponse>(
        ENDPOINTS.isUserExist,
        {},
        { 'x-device-id': appUserID },
      );

      dispatch(setUserData(response.data.data));
      if (hasNavigated.current) return;
      hasNavigated.current = true;

      if (response?.data?.success && response?.data?.data?.isUserExist) {
        navigation.replace('HomeStack', {
          screen: 'homeScreen',
        });
      } else {
        navigation.replace('OnBoardingStack', {
          screen: 'onboardInitials',
        });
      }
    } catch (error: any) {
      navigation.replace('OnBoardingStack', {
        screen: 'onboardInitials',
      });
    }
  };

  useEffect(() => {
    const init = async () => {
      // Animate logo
      animateLogo();

      // Request ATT on iOS before any analytics fires
      if (Platform.OS === 'ios') {
        const status = await getTrackingStatus();
        if (status === 'not-determined') {
          const result = await requestTrackingPermission();
          await analytics().setAnalyticsCollectionEnabled(
            result === 'authorized',
          );
        } else if (status === 'authorized') {
          await analytics().setAnalyticsCollectionEnabled(true);
        } else if (status === 'denied' || status === 'restricted') {
          await analytics().setAnalyticsCollectionEnabled(false);
        }
        // 'unavailable' (simulator) → do nothing, leave analytics enabled
      }

      // Wait 1.5s before fetching user data
      setTimeout(() => {
        handleNavigation();
      }, 1500);
    };

    init();
  }, []);

  return (
    <ImageBackground
      source={IMAGES.SplashImage}
      style={styles.appBackground}
      resizeMode="cover"
    >
      <Animated.Image
        source={IMAGES.SplashLogo}
        resizeMode={'contain'}
        style={{
          width: horizontalScale(75),
          height: verticalScale(100),
          transform: [{ scale: scaleAnim }],
        }}
      />
    </ImageBackground>
  );
};

export default Splash;
