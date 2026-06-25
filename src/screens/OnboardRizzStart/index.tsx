import React, { FC, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import Purchases from 'react-native-purchases';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import FONTS from '../../assets/fonts';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import CustomIcon from '../../components/CustomIcon';
import CustomLoader from '../../components/CustomLoader';
import CustomMaskedText from '../../components/CustomMaskedText';
import { CustomText } from '../../components/CustomText';
import { UpdateUserPreferencesApiResponse } from '../../components/Modal/MenuModal';
import PrimaryButton from '../../components/PrimaryButton';
import { setPreferences } from '../../redux/slices/PreferenceSlice';
import { setUserData } from '../../redux/slices/userSlice';
import { RootState, useAppSelector } from '../../redux/store';
import ENDPOINTS from '../../service/ApiEndpoints';
import { onboardApiResponse } from '../../service/ApiResponses/onboardApiResponse';
import { patchData, postData } from '../../service/ApiService';
import { OnboardRizzStartProps } from '../../typings/routes';
import { PersonalityTrait } from '../../typings/type';
import COLORS from '../../utils/Colors';
import { showCustomToast } from '../../utils/Helpers';
import {
  horizontalScale,
  hp,
  isTablet,
  responsiveFontSize,
  verticalScale,
  wp,
} from '../../utils/Metrics';
import { arabicDialects, languageOptions } from '../../utils/Seeds';
import DialectPreferences from './DialectPreference';
import GenzSelection from './GenzSelection';
import LanguageModeChooser from './LanguageModeChooser';
import OnboardDialectSelection from './OnboardDialectSelection';
import OnboardLanguageSelection from './OnboardLanguageSelection';
import OnboardToneSelection from './OnboardToneSelection';
import RizzTonePicker from './RizzTonePicker';
import ShareFeedback from './ShareFeedback';
import UploadInput from './UploadInput';
import { getFCMToken } from '../../Firebase/NotificationService';
import {
  logOnboardingStepViewed,
  logOnboardingLanguageSelected,
  logOnboardingDialectSelected,
  logOnboardingGenzToggled,
  logOnboardingToneSelected,
  logOnboardingFeedbackSubmitted,
  logOnboardingApiCompleted,
  logOnboardingApiFailed,
} from '../../Firebase/AnalyticsService';

const TOTAL_STEPS = 7;

const OnboardRizzStart: FC<OnboardRizzStartProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;
  const [isPaywallLoading, setIsPaywallLoading] = useState(false);
  const [isButtonLoading, setIsButtonLoading] = useState(false);
  // const [isManualTextEntered, setIsManualTextEntered] = useState(false);
  const [isOnboardApiCompleted, setIsOnboardApiCompleted] = useState(false);
  const { userData } = useAppSelector(state => state.user);
  const { appLanguage } = useAppSelector((state: any) => state.preferences);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const [displayStep, setDisplayStep] = useState(currentStep);

  const animateStep = (nextStep: number, direction: 'forward' | 'back') => {
    const width = 300; // slide distance (safe constant)

    slideAnim.setValue(direction === 'forward' ? width : -width);

    setDisplayStep(nextStep);

    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 320,
      useNativeDriver: true,
    }).start();

    setCurrentStep(nextStep);
  };


  // Redux state for preferences
  const {
    selectedLanguage,
    selectedDialect,
    selectedTrait,
    selectedGender,
    genZMode,
  } = useAppSelector((state: RootState) => state.preferences);
  const { influencerData, inviteToken, isFromInfluencerLink } = useAppSelector(
    (state: RootState) => state.influencer,
  );

  const image1Anim = useRef(new Animated.Value(0)).current;
  const image2Anim = useRef(new Animated.Value(0)).current;
  const [hideTopBar, setHideTopBar] = useState(false);

  const handleStartRizzing = async (): Promise<boolean> => {
    const fmcToken = await getFCMToken();
    const languageValue =
      languageOptions.find(option => option.value === selectedLanguage)
        ?.value || 'en';

    const dialectValue =
      languageValue === 'en'
        ? ''
        : selectedDialect
        ? (() => {
            if (selectedDialect === 'NorthAfrican') return 'NORTH_AFRICAN';
            const found = arabicDialects.find(
              d => d.label === selectedDialect || d.value === selectedDialect,
            );
            return (found?.value || selectedDialect).toUpperCase();
          })()
        : '';

    const traitValue = selectedTrait?.value || '';
    const appUserID = await Purchases.getAppUserID();

    const data = {
      deviceId: appUserID,
      language: languageValue,
      dialect: dialectValue,
      rizzType: traitValue,
      gender: selectedGender,
      fcmToken: fmcToken,
      isGenz: genZMode,
    };
    if (userData) {
      try {
        if (!userData?.deviceId) return false;

        const payload = {
          language: selectedLanguage,
          dialect: selectedLanguage === 'en' ? '' : selectedDialect,
          gender: selectedGender,
          rizzType: selectedTrait?.value,
          isGenz: genZMode,
        };
        const response = await patchData<UpdateUserPreferencesApiResponse>(
          ENDPOINTS.updatePreferences,
          payload,
          { 'x-device-id': userData.deviceId },
        );

        if (response?.data?.success) {
          console.log('Preferences updated successfully:', response.data.data);
        }
      } catch (error: any) {
        console.log('Error updating user preferences:', error.message);
      }
      return true;
    } else {
      try {
        const response = await postData<onboardApiResponse>(
          ENDPOINTS.onboard,
          data,
        );

        // ✅ Check for API success
        if (response?.data?.success) {
          dispatch(
            setUserData({
              deviceId: response.data.data.deviceId,
              dialect: response.data.data.dialect,
              gender: response.data.data.gender,
              isGenz: response.data.data.isGenz,
              language: response.data.data.language,
              rizzType: response.data.data.rizzType,
              isSubscribed: false 
            }),
          );
          return true;
        } else {
          console.log('API Response indicates failure:', response?.data);
          showCustomToast('error', 'Failed to start Rizzing');
          return false;
        }
      } catch (error: any) {
        console.log('API Error:', error.message);
        showCustomToast(
          'error',
          'Unable to reach the server. Please try again later.',
        );
        return false;
      }
    }
  };

  const handleLanguageSelect = (language: string | null) => {
    dispatch(setPreferences({ selectedLanguage: language }));
  };

  const handleDialectSelect = (dialect: string | null) => {
    dispatch(setPreferences({ selectedDialect: dialect }));
  };
  const handleSelectTrait = (item: PersonalityTrait) => {
    dispatch(setPreferences({ selectedTrait: item }));
  };

  const rotate1 = image1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-17deg'],
  });

  const rotate2 = image2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '17deg'],
  });

  const translateY1 = image1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [100, 0],
  });

  const translateX2 = image2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [100, 0],
  });

  useEffect(() => {
    logOnboardingStepViewed(currentStep);
  }, [currentStep]);

  useEffect(() => {
    if (currentStep >= 5) {
      Animated.timing(progress, {
        toValue: (currentStep - 4) / TOTAL_STEPS,
        duration: 500,
        useNativeDriver: false,
      }).start();
    }
  }, [currentStep]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  useEffect(() => {
    Animated.parallel([
      Animated.timing(image1Anim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.timing(image2Anim, {
        toValue: 1,
        duration: 550,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const renderCurrentStep = useMemo(() => {
    switch (displayStep) {
      case 1:
        return (
          <>
            <View style={styles.textWrapper}>
              <View style={{ alignItems: 'center' }}>
                <CustomText
                  fontFamily="syncopateBold"
                  fontSize={appLanguage === 'ar' ? 28 : 32}
                  style={{ textAlign: 'center' }}
                >
                  Onboarding.UploadChat
                </CustomText>
                <CustomMaskedText
                  text="Onboarding.Profile"
                  colors={[COLORS.white, COLORS.lightPink]}
                  textStyle={{
                    fontFamily: FONTS.syncopateBold,
                    fontSize:
                      appLanguage === 'ar'
                        ? responsiveFontSize(28)
                        : responsiveFontSize(32),
                  }}
                  start={{ x: 1.5, y: 0 }}
                  end={{ x: 1.5, y: 0.5 }}
                />
              </View>
              <CustomMaskedText
                text="Onboarding.PerfectResponse"
                colors={[COLORS.white, COLORS.lightPink]}
                textStyle={{
                  fontSize: responsiveFontSize(16),
                  textAlign: 'center',
                }}
              />
            </View>
            <View
              style={[
                styles.imageContainer,
                {
                  bottom: selectedLanguage === 'ar' ? verticalScale(10) : 0,
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.chatImageWrapper1,
                  {
                    transform: [
                      { translateY: translateY1 },
                      { rotate: rotate1 },
                    ],
                  },
                ]}
              >
                <Image source={IMAGES.UploadChatOne} style={styles.chatImage} />
              </Animated.View>

              <Animated.View
                style={[
                  styles.chatImageWrapper2,
                  {
                    transform: [
                      { translateX: translateX2 },
                      { rotate: rotate2 },
                    ],
                  },
                ]}
              >
                <Image source={IMAGES.UploadChatTwo} style={styles.chatImage} />
              </Animated.View>
            </View>
          </>
        );
      case 2:
        return <OnboardLanguageSelection />;
      case 3:
        return <OnboardDialectSelection />;
      case 4:
        return <OnboardToneSelection />;
      case 5:
        return (
          <LanguageModeChooser
            selected={selectedLanguage}
            setSelected={handleLanguageSelect}
          />
        );
      case 6:
        return (
          <DialectPreferences
            selected={selectedDialect}
            setSelected={handleDialectSelect}
          />
        );
      case 7:
        return (
          <GenzSelection
            selected={genZMode}
            setSelected={value => dispatch(setPreferences({ genZMode: value }))}
          />
        );
      case 8:
        return (
          <RizzTonePicker
            selectedTone={selectedTrait}
            setSelectedTone={handleSelectTrait}
          />
        );
      case 9:
        return <ShareFeedback />;
      case 10:
        return <UploadInput onManualStateChange={setHideTopBar} />;
      default:
        return null;
    }
  }, [displayStep, selectedLanguage, selectedDialect, selectedTrait, genZMode]);

  const handleContinue = async () => {
    if (isLoading) return;

    if (currentStep < 4) {
       animateStep(currentStep + 1, 'forward');
    } else if (currentStep === 4) {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        animateStep(5, 'forward');
      }, 3000);
    }
    // ✅ After language selection
    else if (currentStep === 5 && selectedLanguage) {
      logOnboardingLanguageSelected(selectedLanguage);
      if (selectedLanguage === 'en')
        animateStep(7, 'forward'); // English → directly go to Tone selection
      else {
        animateStep(6, 'forward');
      }
    }
    // ✅ After GenzSelection
    else if (currentStep === 6) {
      logOnboardingDialectSelected(selectedDialect ?? '');
      animateStep(7, 'forward');
    }
    // ✅ After Dialect selection (non-English)
    else if (
      currentStep === 7 &&
      (selectedLanguage === 'en' || selectedDialect)
    ) {
      logOnboardingGenzToggled(genZMode ? 1 : 0);
     animateStep(8, 'forward');
    } else if (currentStep === 8 && selectedTrait) {
      if (influencerData && isFromInfluencerLink && inviteToken) {
        setIsButtonLoading(true);

        const fcmToken = await getFCMToken();

        const languageValue =
          languageOptions.find(option => option.value === selectedLanguage)
            ?.value || 'en';

        const dialectValue =
          languageValue === 'en'
            ? ''
            : selectedDialect
            ? (() => {
                if (selectedDialect === 'NorthAfrican') return 'NORTH_AFRICAN';
                const found = arabicDialects.find(
                  d =>
                    d.label === selectedDialect || d.value === selectedDialect,
                );
                return (found?.value || selectedDialect).toUpperCase();
              })()
            : '';

        const traitValue = selectedTrait?.value || '';
        const appUserID = await Purchases.getAppUserID();

        try {
          const onboardInfluencer = await postData(
            ENDPOINTS.onboardInfluencer,
            {
              token: inviteToken,
              deviceId: appUserID,
              language: languageValue,
              gender: selectedGender,
              dialect: dialectValue,
              rizzType: traitValue,
              isGenz: genZMode,
              fcmToken: fcmToken,
            },
          );
          if (onboardInfluencer?.data?.success) {
            navigation.replace('HomeStack', {
              screen: 'homeScreen',
            });
          }
        } catch (error) {
          console.log('Rizz API Error:', error);
        } finally {
          setIsButtonLoading(false);
        }
      } else {
        setIsButtonLoading(true);

        try {
          const success = await handleStartRizzing();

          setIsOnboardApiCompleted(true);
          if (success) {
            logOnboardingToneSelected(selectedTrait?.value ?? '');
            logOnboardingApiCompleted({
              language: selectedLanguage ?? '',
              dialect: selectedDialect ?? '',
              rizz_type: selectedTrait?.value ?? '',
              gender: selectedGender ?? '',
            });
             animateStep(9, 'forward');
          } else {
            logOnboardingApiFailed();
            console.log('API Failed — staying on current step');
          }
        } catch (error) {
          console.log('Rizz API Error:', error);
        } finally {
          setIsButtonLoading(false);
        }
      }
    } else if (currentStep === 9) {
      logOnboardingFeedbackSubmitted();
      animateStep(10, 'forward');
    }
  };

  return (
    <ImageBackground
      source={
        isPaywallLoading
          ? IMAGES.AppBackground
          : isLoading
          ? IMAGES.LoaderBackground
          : currentStep === 8
          ? IMAGES.RizzToneBg
          : currentStep >= 7 && currentStep <= 9
          ? IMAGES.OnboardBackground
          : currentStep === 6
          ? IMAGES.DialectBack
          : currentStep === 5
          ? IMAGES.OnboardBackground
          : IMAGES.OnboardIntro
      }
      style={styles.appBackground}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        {isLoading ? (
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              gap: verticalScale(20),
              justifyContent: 'center',
            }}
          >
            <CustomLoader />
            <View style={styles.textWrapper}>
              <CustomText
                fontFamily="syncopateBold"
                fontSize={34}
                style={{ textAlign: 'center' }}
              >
                Onboarding.LET’SCUSTOMIZE
              </CustomText>

              <CustomMaskedText
                text="Onboarding.YOURRIZZHABIBI"
                colors={[COLORS.white, COLORS.lightPink]}
                textStyle={{
                  fontFamily: FONTS.syncopateBold,
                  fontSize: responsiveFontSize(34),
                  textAlign: 'center',
                }}
                start={{ x: 1.5, y: 0 }}
                end={{ x: 1.5, y: 0.5 }}
              />
            </View>
          </View>
        ) : (
          <>
            {!hideTopBar && (
              <>
                {/* ✅ Progress Bar */}
                <View
                  style={{
                    width: '100%',
                    alignItems: 'center',
                    gap: 15,
                    flexDirection: 'row',
                    paddingHorizontal: horizontalScale(20),
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => {
                      if (currentStep > 1) {
                        console.log(currentStep, 'PPP');

                        if (currentStep === 8) {
                          animateStep(7, 'back');
                        } else if (
                          currentStep === 7 &&
                          selectedLanguage !== 'en'
                        ) {
                          animateStep(6, 'back');
                        } else if (
                          currentStep === 7 &&
                          selectedLanguage === 'en'
                        ) {
                          animateStep(5, 'back');
                        } else if (
                          currentStep === 6 &&
                          selectedLanguage === 'en'
                        ) {
                          animateStep(5, 'back');
                        } else {
                          animateStep(currentStep - 1, 'back');
                        }
                      } else {
                        navigation.goBack();
                      }
                    }}
                  >
                    <CustomIcon
                      Icon={ICONS.BackArrowIcon}
                      height={28}
                      width={28}
                    />
                  </TouchableOpacity>

                  {currentStep >= 5 && (
                    <View style={styles.progressContainer}>
                      <Animated.View
                        style={[styles.progressBar, { width: progressWidth }]}
                      />
                    </View>
                  )}
                </View>
              </>
            )}

            {/* ✅ Step Content */}
            <Animated.View
              style={{
                flex: 1,
                width: '100%',
                transform: [{ translateX: slideAnim }],
              }}
            >
              {renderCurrentStep}
            </Animated.View>

            {/* ✅ Continue Button */}
            {currentStep !== 10 && (
              <PrimaryButton
                title={
                  currentStep === 4
                    ? 'Onboarding.StartRizzing'
                    : currentStep === TOTAL_STEPS
                    ? 'Onboarding.CONTINUE'
                    : 'Onboarding.CONTINUE'
                }
                onPress={handleContinue}
                gradientStyle={styles.getStartedButton}
                disabled={
                  isLoading ||
                  isButtonLoading ||
                  (currentStep === 5 && !selectedLanguage) ||
                  (currentStep === 6 && !selectedDialect) ||
                  (currentStep === 7 && genZMode === undefined) ||
                  (currentStep === 8 && !selectedTrait)
                  // (currentStep === 9 && !uploadedImage && !isManualTextEntered)
                }
                isLoading={isButtonLoading}
              />
            )}
          </>
        )}
      </SafeAreaView>
    </ImageBackground>
  );
};

export default OnboardRizzStart;

const styles = StyleSheet.create({
  appBackground: { flex: 1, backgroundColor: COLORS.black },
  container: {
    flex: 1,
    paddingVertical: verticalScale(15),
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressContainer: {
    height: verticalScale(5),
    width: '85%',
    backgroundColor: COLORS.progressBg,
    borderRadius: 5,
    justifyContent: 'center',
  },
  progressBar: {
    height: verticalScale(12),
    backgroundColor: COLORS.progressBar,
    borderRadius: 8,
  },
  textWrapper: {
    paddingHorizontal: horizontalScale(20),
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginVertical: verticalScale(45),
    alignSelf: 'center',
  },
  chatImageWrapper1: {
    position: 'absolute',
    top: verticalScale(10),
    left: isTablet ? horizontalScale(-15) : horizontalScale(-40),
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 8,
  },
  chatImageWrapper2: {
    position: 'absolute',
    top: verticalScale(0),
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 8,
    left: isTablet ? horizontalScale(80) : horizontalScale(100),
  },
  chatImage: {
    width: wp(85),
    height: hp(47),
    resizeMode: 'contain',
  },
  getStartedButton: {
    marginHorizontal: horizontalScale(20),
    borderRadius: 40,
  },
  appLogo: {
    width: horizontalScale(83),
    height: verticalScale(47),
    resizeMode: 'contain',
    alignSelf: 'center',
  },
  heart: {
    position: 'absolute',
    top: -20,
    left: 45,
    transform: [{ rotateY: '180deg' }],
  },
  heart2: {
    position: 'absolute',
    top: 145,
    right: 10,
  },
  heart3: {
    position: 'absolute',
    left: 20,
    bottom: 70,
    transform: [{ rotateY: '180deg' }],
  },
  heartIcon: {
    width: horizontalScale(39),
    height: verticalScale(31),
  },
  heartIcon1: {
    width: horizontalScale(69),
    height: verticalScale(63),
  },
  heartIcon2: {
    width: horizontalScale(62),
    height: verticalScale(56),
  },
  loader: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 10,
    borderColor: '#d81b60',
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
  ellipseLarge: {
    height: 43,
    resizeMode: 'contain',
    alignSelf: 'center',
  },
  cookingUpText: {
    textAlign: 'center',
    marginTop: verticalScale(10),
  },
  headerLeftSpace: {
    width: wp(11),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: verticalScale(20),
  },
  logoContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  chatContainer: {
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  imageUpload: {
    width: horizontalScale(178),
    height: verticalScale(388),
    borderRadius: 20,
  },
});
