import Clipboard from '@react-native-clipboard/clipboard';
import { t } from 'i18next';
import React, { FC, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import ReactNativeHapticFeedback, {
  HapticFeedbackTypes,
} from 'react-native-haptic-feedback';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { useNetwork } from '../../Context/NetworkProvider';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import FONTS from '../../assets/fonts';
import CustomIcon from '../../components/CustomIcon';
import CustomMaskedText from '../../components/CustomMaskedText';
import { CustomText } from '../../components/CustomText';
import GameCountdownTimer from '../../components/GameCountdownTimer';
import PickupsPreferences from '../../components/Modal/PickupsPreferences';
import PrimaryButton from '../../components/PrimaryButton';
import ReusableLoader from '../../components/ReusableLoader';
import { fetchLanguages } from '../../redux/slices/languageSlice';
import { useAppDispatch, useAppSelector } from '../../redux/store';
import ENDPOINTS from '../../service/ApiEndpoints';
import { fetchData } from '../../service/ApiService';
import { PickupsProps } from '../../typings/routes';
import { RBSheetRef } from '../../typings/type';
import COLORS from '../../utils/Colors';
import { triggerHaptic } from '../../utils/Haptics';
import { showCustomToast, useChangingText } from '../../utils/Helpers';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../utils/Metrics';
import { arabicDialects } from '../../utils/Seeds';
import styles from './styles';

export interface getPickupLineApiUsingAIResponse {
  pickupLine: string[];
  translatedText: string[];
}
export interface getPickupLineApiUsingStoredLinesResponse {
  pickupLines: PickupLine[];
}

export interface PickupLine {
  _id: string;
  line: string;
  language: string;
  dialect: string;
  gender: string;
  isGenz: boolean;
  origin: string;
  createdAt: string;
}

const messages = [
  'PickupLine.Cooking',
  'PickupLine.TextGame',
  'PickupLine.Optimizing',
  'PickupLine.Strategizing',
  'PickupLine.Crafting',
  'PickupLine.Finalizing',
];

const SCREEN_WIDTH = Dimensions.get('window').width;

const Pickups: FC<PickupsProps> = ({ navigation, onChange }: any) => {
  const dispatch = useAppDispatch();
  const refRBSheet = useRef<RBSheetRef>(null);
  const { languages, loading: languagesLoading } = useAppSelector(
    state => state.language,
  );
  const { userData } = useAppSelector(state => state.user);

  const [textInputValue, setTextInputValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [pickupLines, setPickupLines] = useState<string[]>([]);
  const [translatedLines, setTranslatedLines] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const animatedValue = useRef(new Animated.Value(0)).current;
  const changingLoadingText = useChangingText(messages, 2000);
  const [showResponse, setShowResponse] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const copyFadeAnim = useRef(new Animated.Value(0)).current;
  const copyTranslateY = useRef(new Animated.Value(20)).current;
  const [errorField, setErrorField] = useState<
    'trait' | 'language' | 'dialect' | null
  >(null);
  const [showCancelButton, setShowCancelButton] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const { isConnected, checkConnection } = useNetwork();
  const [active, setActive] = useState('NORMAL');
  const GAME_DURATION = 60;
  const [secondsLeft, setSecondsLeft] = useState(GAME_DURATION);
  const gameTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [isChallengeStarted, setIsChallengeStarted] = useState(false);
  const [challengeIndex, setChallengeIndex] = useState<number | null>(null);
  const [lastContext, setLastContext] = useState<string>('');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const pickupPreferences = useAppSelector(state => state.pickupPreferences);

  // Fetch the languages for Pickup Lines on component mount
  useEffect(() => {
    dispatch(fetchLanguages(userData?.deviceId));
  }, []);

  const GameModeTimer = ({ seconds }: { seconds: number }) => {
    return (
      <View
        style={{
          alignItems: 'center',
          gap: verticalScale(20),
          marginVertical: verticalScale(20),
        }}
      >
        {/* Circle */}
        {(() => {
          const minDim = Math.min(horizontalScale(112), verticalScale(112));
          return (
            <LinearGradient
              colors={[COLORS.pink, COLORS.linearPink]}
              start={{ x: 0.8, y: 0 }}
              end={{ x: 0, y: 0.5 }}
              style={{
                width: minDim,
                height: minDim,
                borderRadius: minDim / 2,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: minDim * 0.89,
                  height: minDim * 0.89,
                  borderRadius: (minDim * 0.89) / 2,
                  backgroundColor: COLORS.darkVoiletShade,
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: verticalScale(2),
                }}
              >
                <CustomText fontFamily="syncopateBold" fontSize={24}>
                  60
                </CustomText>
                <CustomText fontFamily="syncopateBold" fontSize={10}>
                  Pickups.seconds
                </CustomText>
              </View>
            </LinearGradient>
          );
        })()}

        {/* GAME MODE – Text / Response */}
        {active === 'GAME_MODE' && (
          <>
            {!showResponse ? (
              <CustomText
                fontFamily="syncopateBold"
                fontSize={14}
                color="#AEAEB2"
                style={{ textAlign: 'center', lineHeight: 24 }}
              >
                Pickups.GENERATEPICKUP
              </CustomText>
            ) : pickupLines && pickupLines.length > 0 ? (
              <Animated.View
                style={{
                  width: SCREEN_WIDTH * 0.9,
                  alignSelf: 'center',
                  opacity: fadeAnim,
                  transform: [
                    {
                      translateY: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    },
                  ],
                }}
              >
                <LinearGradient
                  colors={[
                    COLORS.lightVoilet,
                    COLORS.darkVoiletShade,
                    COLORS.darkVoiletShade,
                  ]}
                  start={{ x: 0.5, y: 1 }}
                  end={{ x: 0.5, y: 0 }}
                  style={{
                    borderRadius: 12,
                    borderWidth: 0.5,
                    borderColor: COLORS.linearVoilet,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingVertical: verticalScale(12),
                      paddingHorizontal: horizontalScale(15),
                    }}
                  >
                    <View
                      style={{
                        gap: verticalScale(6),
                        width: '80%',
                      }}
                    >
                      <CustomText fontFamily="medium" fontSize={20}>
                        {pickupLines[currentIndex]}
                      </CustomText>

                      {/* {translatedLines[currentIndex] ? (
                        <CustomText
                          fontFamily="medium"
                          fontSize={12}
                          color={COLORS.greyVarient}
                          style={{ fontStyle: 'italic' }}
                        >
                          {`Translation: ${translatedLines[currentIndex]}`}
                        </CustomText>
                      ) : null} */}
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        triggerHaptic(HapticFeedbackTypes.notificationSuccess);
                        Clipboard.setString(pickupLines[currentIndex]);
                        showCustomToast('success', 'COPIED');
                        setCopiedIndex(currentIndex);

                        setTimeout(() => {
                          setCopiedIndex(null);
                        }, 2000);
                      }}
                      activeOpacity={0.8}
                    >
                      <CustomIcon
                        Icon={
                          copiedIndex === currentIndex
                            ? ICONS.RightIcon
                            : ICONS.darkCopyIcon
                        }
                        height={copiedIndex === currentIndex ? 48 : 48}
                        width={copiedIndex === currentIndex ? 48 : 48}
                      />
                    </TouchableOpacity>
                  </View>
                </LinearGradient>
              </Animated.View>
            ) : (
              <View>
                <Animated.View
                  style={{
                    width: SCREEN_WIDTH * 0.9,
                    alignSelf: 'center',
                    opacity: fadeAnim,
                    marginTop: verticalScale(20),
                    transform: [
                      {
                        translateY: fadeAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [20, 0],
                        }),
                      },
                    ],
                  }}
                >
                  <CustomText
                    style={{ textAlign: 'center' }}
                    fontFamily="bold"
                    fontSize={18}
                  >
                    Pickups.NoPickups
                  </CustomText>
                </Animated.View>
              </View>
            )}
          </>
        )}
      </View>
    );
  };

  const handleModeChange = (mode: 'NORMAL' | 'GAME_MODE') => {
    if (isLoading) return;
    setActive(mode);
    // Reset error state when switching modes
    setErrorField(null);
  };

  const handleStartChallenge = () => {
    setChallengeIndex(currentIndex);
    setIsChallengeStarted(true);

    setSecondsLeft(GAME_DURATION);

    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current);
    }
    gameTimerRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(gameTimerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleChallengeDone = () => {
    setIsChallengeStarted(false);
    setIsChallengeStarted(false);
    setChallengeIndex(null);
    setSecondsLeft(GAME_DURATION);
    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current);
      gameTimerRef.current = null;
    }
  };

  const handleGetAnother = () => {
    if (!pickupLines.length) return;

    const nextIndex = (currentIndex + 1) % pickupLines.length;
    setCurrentIndex(nextIndex);

    // Haptic feedback for navigation
    ReactNativeHapticFeedback.trigger('impactMedium', hapticOptions);
  };

  const hapticOptions = {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: false,
  };

  const fetchPickupLine = async () => {
    if (!userData?.isSubscribed) {
      navigation.navigate('newPaywall', { previousScreen: 'pickups' });
      return;
    }
    setShowResponse(false);
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    timerRef.current = setTimeout(() => {
      if (
        abortControllerRef.current &&
        !abortControllerRef.current.signal.aborted
      ) {
        console.log(
          'API is taking longer than expected. Showing cancel button.',
        );
        setShowCancelButton(true);
      }
    }, 1000);

    try {
      const params = new URLSearchParams({
        // rizzType: pickupPreferences.trait?.value || '',
        // isGenZ: pickupPreferences.genZMode ? 'true' : 'false',
        language: pickupPreferences.language || 'en',
        dialect:
          pickupPreferences.language === 'en'
            ? ''
            : pickupPreferences.dialect || '',
      }).toString();

      const response =
        await fetchData<getPickupLineApiUsingStoredLinesResponse>(
          `${ENDPOINTS.getPickUpLinesUsingStoredLines}?${params}`,
          { context: textInputValue?.trim() || '' },
          { 'x-device-id': userData?.deviceId },
          controller.signal,
        );

      if (response?.data?.success) {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
        }
        abortControllerRef.current = null;
        ReactNativeHapticFeedback.trigger('impactHeavy', hapticOptions);
        let shuffledData = [...(response.data.data.pickupLines || [])];
        for (let i = shuffledData.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffledData[i], shuffledData[j]] = [
            shuffledData[j],
            shuffledData[i],
          ];
        }

        const newLines = shuffledData.map(line => line.line);
        const newTranslations = shuffledData.map(line => line.line);

        setPickupLines(newLines);
        setTranslatedLines(newTranslations);
        setCurrentIndex(0);
        setActiveIndex(true);
        setShowResponse(true);
        setTextInputValue('');

        fadeAnim.setValue(0);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }).start();

        // Fade in Copy button
        copyFadeAnim.setValue(0);
        copyTranslateY.setValue(20);
        Animated.parallel([
          Animated.timing(copyFadeAnim, {
            toValue: 1,
            duration: 400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(copyTranslateY, {
            toValue: 0,
            duration: 400,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
        ]).start();

        setIsLoading(false);
      } else {
        console.error('API returned unsuccessful response:', response?.data);
      }
    } catch (error: any) {
      if (error.isCancelled) {
        console.log('Request was cancelled by user');
      } else {
        console.error('Error fetching pickup line:', error.message);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to fetch pickup line. Please try again.',
          visibilityTime: 3000,
        });
      }
    } finally {
      setIsLoading(false);
      setShowCancelButton(false);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      abortControllerRef.current = null;
    }
  };

  const handleButtonPress = async () => {
    Keyboard.dismiss();

    if (!isConnected) return;

    ReactNativeHapticFeedback.trigger('impactLight', hapticOptions);

    // Check language selection first
    if (!pickupPreferences.language) {
      setErrorField('language');
      return;
    }

    // Check dialect for non-English languages
    if (pickupPreferences.language !== 'en' && !pickupPreferences.dialect) {
      setErrorField('dialect');
      return;
    }

    // Clear any previous errors
    setErrorField(null);

    const currentContext = textInputValue.trim();

    // First-time fetch OR context changed to a non-empty new value
    if (pickupLines.length === 0) {
      setLastContext(currentContext);
      fetchPickupLine();
      return;
    }

    if (currentContext.length > 0 && currentContext !== lastContext) {
      setLastContext(currentContext);
      fetchPickupLine();
      return;
    }

    // Otherwise, cycle locally without re-fetching
    const nextIndex = (currentIndex + 1) % pickupLines.length;
    setCurrentIndex(nextIndex);
  };

  const resetPickupState = () => {
    // pickup data
    setPickupLines([]);
    setTranslatedLines([]);
    setCurrentIndex(0);
    setActiveIndex(false);
    setShowResponse(false);
    setIsCopied(false);

    // loading / cancel
    setIsLoading(false);
    setShowCancelButton(false);

    // game mode
    setIsChallengeStarted(false);
    setChallengeIndex(null);
    setSecondsLeft(GAME_DURATION);

    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current);
      gameTimerRef.current = null;
    }

    // animations
    fadeAnim.setValue(0);
    copyFadeAnim.setValue(0);
    copyTranslateY.setValue(20);
  };

  const startAnimation = () => {
    animatedValue.setValue(0);
    Animated.loop(
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();
  };

  useEffect(() => {
    startAnimation();
  }, []);

  useEffect(() => {
    if (!activeIndex) {
      startAnimation();
    }
  }, [activeIndex]);

  useEffect(() => {
    return () => {
      // Cancel any ongoing request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      // Clear any pending timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    resetPickupState();
    setIsChallengeStarted(false);
    setChallengeIndex(null);
  }, [active]);

  useEffect(() => {
    resetPickupState();
  }, [
    pickupPreferences.trait?.value,
    pickupPreferences.language,
    pickupPreferences.dialect,
    pickupPreferences.genZMode,
    pickupPreferences.gender,
  ]);

  const bigTranslate = animatedValue.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0, -15, 0],
  });

  const smallTranslate = animatedValue.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [0, -35, 0],
  });

  const bigRotate = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '7deg', '0deg'],
  });

  const smallRotate = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '-7deg', '0deg'],
  });

  return (
    <ImageBackground
      source={IMAGES.PickupBackground}
      style={styles.appBackground}
      resizeMode="cover"
    >
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={false}
            scrollEnabled={!isLoading}
          >
            <TouchableWithoutFeedback
              onPress={() => Keyboard.dismiss()}
              accessible={false}
            >
              <View style={styles.safeArea}>
                {isChallengeStarted ? (
                  // ==================== FULL CHALLENGE SCREEN ====================
                  <View
                    style={{
                      flex: 1,
                    }}
                  >
                    {/* Header - Same as main screen */}
                    <View
                      style={{
                        flex: 1,
                        gap: verticalScale(24),
                      }}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                        }}
                      >
                        <CustomIcon
                          Icon={ICONS.BackArrowIcon}
                          height={35}
                          onPress={handleChallengeDone}
                          width={35}
                        />
                        <View
                          style={{
                            position: 'absolute',
                            left: 0,
                            right: 0,
                            alignItems: 'center',
                          }}
                        >
                          <Image
                            source={
                              pickupPreferences.gender === 'FEMALE'
                                ? IMAGES.FemaleAppLogo
                                : IMAGES.AppLogo
                            }
                            style={styles.appLogo}
                          />
                        </View>
                      </View>

                      <CustomMaskedText
                        text={'Pickups.YallaGo'}
                        colors={[COLORS.white, COLORS.lightPink]}
                        start={{ x: 0, y: 0.7 }}
                        end={{ x: 0, y: 0.8 }}
                        textStyle={{
                          fontFamily: FONTS.syncopateBold,
                          fontSize: responsiveFontSize(24),
                          textAlign: 'center',
                          marginTop: verticalScale(20),
                        }}
                      />

                      {/* Timer Circle - Exactly like screenshot */}
                      <View style={{ alignItems: 'center' }}>
                        <GameCountdownTimer
                          duration={GAME_DURATION}
                          isPlaying={isChallengeStarted}
                          onComplete={handleChallengeDone}
                        />
                      </View>

                      <Animated.View
                        style={{
                          width: SCREEN_WIDTH * 0.9,
                          alignSelf: 'center',
                          opacity: fadeAnim,
                          transform: [
                            {
                              translateY: fadeAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: [20, 0],
                              }),
                            },
                          ],
                        }}
                      >
                        <LinearGradient
                          colors={[
                            COLORS.lightVoilet,
                            COLORS.darkVoiletShade,
                            COLORS.darkVoiletShade,
                          ]}
                          start={{ x: 0.5, y: 1 }}
                          end={{ x: 0.5, y: 0 }}
                          style={{
                            borderRadius: 12,
                            borderWidth: 0.5,
                            borderColor: COLORS.linearVoilet,
                          }}
                        >
                          <View
                            style={{
                              borderRadius: 12,
                              paddingVertical: verticalScale(16),
                              paddingHorizontal: horizontalScale(15),
                              gap: verticalScale(6),
                            }}
                          >
                            <CustomText fontFamily="medium" fontSize={20}>
                              {challengeIndex !== null
                                ? pickupLines[challengeIndex]
                                : ''}
                            </CustomText>

                            {/* {challengeIndex !== null &&
                            translatedLines[challengeIndex] ? (
                              <CustomText
                                fontFamily="medium"
                                fontSize={12}
                                color={COLORS.greyVarient}
                                style={{ fontStyle: 'italic' }}
                              >
                                {`Translation: ${translatedLines[challengeIndex]}`}
                              </CustomText>
                            ) : null} */}
                          </View>
                        </LinearGradient>
                      </Animated.View>
                    </View>

                    {/* I'm Done Button - Bottom */}
                    <View>
                      <PrimaryButton
                        title={'Pickups.IamDone'}
                        onPress={handleChallengeDone}
                        bgColor={[COLORS.linearPink, COLORS.pink]}
                        textColor={COLORS.white}
                        style={{
                          width: '100%',
                          borderRadius: 50,
                        }}
                        leftIcon={{
                          Icon: ICONS.CheckTickIcon,
                          height: 24,
                          width: 24,
                        }}
                      />
                    </View>
                  </View>
                ) : (
                  <>
                    <View style={styles.container}>
                      <View style={{ gap: verticalScale(36) }}>
                        {/* Header */}
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <CustomIcon
                            Icon={ICONS.BackArrowIcon}
                            height={40}
                            onPress={() => {
                              if (
                                (pickupPreferences.language === 'ar' ||
                                  pickupPreferences.language === 'arb') &&
                                !pickupPreferences.dialect
                              ) {
                                setErrorField('dialect');
                                return;
                              }

                              navigation.goBack();
                            }}
                            width={40}
                          />
                          <View
                            style={
                              {
                                // position: 'absolute',
                                // left: 0,
                                // right: 0,
                                // alignItems: 'center',
                              }
                            }
                          >
                            <Image
                              source={
                                pickupPreferences.gender === 'FEMALE'
                                  ? IMAGES.FemaleAppLogo
                                  : IMAGES.AppLogo
                              }
                              style={styles.appLogo}
                            />
                          </View>
                          <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={() => {
                              navigation.navigate('HomeStack', {
                                screen: 'submitPickups',
                              });
                            }}
                          >
                            <CustomIcon
                              Icon={ICONS.AddPickupsIcon}
                              height={40}
                              width={40}
                            />
                          </TouchableOpacity>
                        </View>

                        <CustomMaskedText
                          text={'Pickups.PickUpLines'}
                          colors={[COLORS.white, COLORS.lightPink]}
                          textStyle={{
                            fontFamily: FONTS.syncopateBold,
                            fontSize: responsiveFontSize(24),
                          }}
                          start={{ x: 1.5, y: 0 }}
                          end={{ x: 1.5, y: 0.9 }}
                        />
                      </View>
                      <View style={{ gap: verticalScale(10) }}>
                        <TouchableOpacity
                          style={[
                            styles.preferencesContainer,

                            (errorField === 'language' ||
                              errorField === 'dialect') && {
                              borderColor: COLORS.red,
                              borderWidth: 1,
                            },
                          ]}
                          onPress={() => {
                            if (!isLoading) {
                              triggerHaptic(HapticFeedbackTypes.selection);
                              refRBSheet.current?.open();
                              // Clear error when user opens modal to fix the issue
                              setErrorField(null);
                            }
                          }}
                          activeOpacity={0.8}
                        >
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: horizontalScale(10),
                            }}
                          >
                            <CustomIcon
                              Icon={ICONS.Sliders}
                              height={24}
                              width={24}
                            />
                            <View
                              style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                              }}
                            >
                              {/* <CustomText
                                fontFamily="interMedium"
                                fontSize={14}
                              >
                                {selectedTrait?.label ||
                                  'LanguageModal.SelectTrait'}
                              </CustomText>
                              <CustomText> • </CustomText> */}
                              <CustomText
                                fontFamily="interMedium"
                                fontSize={14}
                              >
                                {languages.find(
                                  l => l.value === pickupPreferences.language,
                                )?.label || t('LanguageModal.SelectLanguage')}
                              </CustomText>
                              {pickupPreferences.language !== 'en' && (
                                <>
                                  <CustomText> • </CustomText>
                                  <CustomText
                                    fontFamily="interMedium"
                                    fontSize={14}
                                  >
                                    {arabicDialects.find(
                                      d =>
                                        d.value === pickupPreferences.dialect,
                                    )?.label || 'LanguageModal.SelectDialect'}
                                  </CustomText>
                                </>
                              )}
                            </View>
                          </View>
                          <CustomIcon Icon={ICONS.LeftSideArrow} />
                        </TouchableOpacity>
                        {/* NORMAL AND GAME MODE SELECTOR */}
                        <View style={styles.wrapper}>
                          <View style={styles.InnerContainer}>
                            {/* NORMAL */}
                            <TouchableOpacity
                              onPress={() => handleModeChange('NORMAL')}
                              style={[
                                styles.tab,
                                active === 'NORMAL' && styles.activeTab,
                              ]}
                            >
                              {active === 'NORMAL' && (
                                <LinearGradient
                                  colors={[COLORS.white, COLORS.lightPink]}
                                  start={{ x: 1.5, y: 0 }}
                                  end={{ x: 1.5, y: 0.9 }}
                                  style={styles.gradient}
                                />
                              )}
                              <CustomMaskedText
                                text={'Pickups.NORMAL'}
                                colors={
                                  active === 'NORMAL'
                                    ? [COLORS.linearPurple, COLORS.linear]
                                    : [COLORS.white, COLORS.lightPink]
                                }
                                textStyle={{
                                  fontFamily: FONTS.syncopateBold,
                                  fontSize: responsiveFontSize(14),
                                }}
                                start={{ x: 1.5, y: 0 }}
                                end={{ x: 1.5, y: 0.9 }}
                              />
                            </TouchableOpacity>

                            {/* GAME MODE */}
                            <TouchableOpacity
                              onPress={() => handleModeChange('GAME_MODE')}
                              style={[
                                styles.tab,
                                active === 'GAME_MODE' && styles.activeTab,
                              ]}
                            >
                              {active === 'GAME_MODE' && (
                                <LinearGradient
                                  colors={[COLORS.white, COLORS.lightPink]}
                                  start={{ x: 1.5, y: 0 }}
                                  end={{ x: 1.5, y: 0.9 }}
                                  style={styles.gradient}
                                />
                              )}
                              <CustomMaskedText
                                text={'Pickups.GameMode'}
                                colors={
                                  active === 'GAME_MODE'
                                    ? [COLORS.linearPurple, COLORS.linear]
                                    : [COLORS.white, COLORS.lightPink]
                                }
                                textStyle={{
                                  fontFamily: FONTS.syncopateBold,
                                  fontSize: responsiveFontSize(14),
                                }}
                                start={{ x: 1.5, y: 0 }}
                                end={{ x: 1.5, y: 0.9 }}
                              />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                      {/* Loader / Pickup Display */}
                      <View
                        style={{
                          justifyContent: 'center',
                          alignItems: 'center',
                          flex:
                            isLoading && active === 'NORMAL'
                              ? 1
                              : active === 'GAME_MODE' || showResponse
                              ? undefined
                              : 0,
                        }}
                      >
                        {active === 'GAME_MODE' ? (
                          <GameModeTimer seconds={secondsLeft} />
                        ) : (
                          <>
                            {isLoading ? (
                              <View style={styles.loaderContainer}>
                                <CustomText
                                  fontFamily="syncopateBold"
                                  fontSize={14}
                                  color={COLORS.grey}
                                  style={{ textAlign: 'center' }}
                                >
                                  {changingLoadingText}
                                </CustomText>
                                <ReusableLoader />
                              </View>
                            ) : activeIndex ? (
                              pickupLines && pickupLines.length > 0 ? (
                                <View>
                                  {showResponse && (
                                    <Animated.View
                                      style={{
                                        width: SCREEN_WIDTH * 0.9,
                                        alignSelf: 'center',
                                        opacity: fadeAnim,
                                        transform: [
                                          {
                                            translateY: fadeAnim.interpolate({
                                              inputRange: [0, 1],
                                              outputRange: [20, 0],
                                            }),
                                          },
                                        ],
                                      }}
                                    >
                                      <LinearGradient
                                        colors={[
                                          COLORS.lightVoilet,
                                          COLORS.darkVoiletShade,
                                          COLORS.darkVoiletShade,
                                        ]}
                                        start={{ x: 0.5, y: 1 }}
                                        end={{ x: 0.5, y: 0 }}
                                        style={{
                                          marginVertical: verticalScale(10),
                                          borderRadius: 12,
                                          borderWidth: 0.5,
                                          borderColor: COLORS.linearVoilet,
                                          marginTop: verticalScale(20),
                                        }}
                                      >
                                        <View
                                          style={{
                                            flexDirection: 'row',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            paddingVertical: verticalScale(12),
                                            paddingHorizontal:
                                              horizontalScale(15),
                                          }}
                                        >
                                          <View
                                            style={{
                                              gap: verticalScale(5),
                                              width: '80%',
                                            }}
                                          >
                                            <CustomText
                                              fontFamily="medium"
                                              fontSize={20}
                                            >
                                              {pickupLines[currentIndex] ||
                                                t('PickupLine.Reason')}
                                            </CustomText>
                                            {/* {translatedLines[currentIndex] ? (
                                            <CustomText
                                              isTranslate={false}
                                              fontFamily="medium"
                                              fontSize={12}
                                              color={COLORS.greyVarient}
                                              style={{ fontStyle: 'italic' }}
                                            >
                                              {`Translation : ${pickupLines[currentIndex]}`}
                                              {`Translation: ${translatedLines[currentIndex]}`}
                                            </CustomText>
                                          ) : null} */}
                                          </View>

                                          <TouchableOpacity
                                            onPress={() => {
                                              triggerHaptic(
                                                HapticFeedbackTypes.notificationSuccess,
                                              );
                                              Clipboard.setString(
                                                pickupLines[currentIndex],
                                              );
                                              showCustomToast(
                                                'success',
                                                'COPIED',
                                              );

                                              setCopiedIndex(currentIndex);

                                              setTimeout(() => {
                                                setCopiedIndex(null);
                                              }, 2000);
                                            }}
                                            activeOpacity={0.8}
                                          >
                                            <CustomIcon
                                              Icon={
                                                copiedIndex === currentIndex
                                                  ? ICONS.RightIcon
                                                  : ICONS.darkCopyIcon
                                              }
                                              height={
                                                copiedIndex === currentIndex
                                                  ? 48
                                                  : 48
                                              }
                                              width={
                                                copiedIndex === currentIndex
                                                  ? 48
                                                  : 48
                                              }
                                            />
                                          </TouchableOpacity>
                                        </View>
                                      </LinearGradient>
                                    </Animated.View>
                                  )}
                                </View>
                              ) : (
                                <View>
                                  <Animated.View
                                    style={{
                                      width: SCREEN_WIDTH * 0.9,
                                      alignSelf: 'center',
                                      opacity: fadeAnim,
                                      marginTop: verticalScale(20),
                                      transform: [
                                        {
                                          translateY: fadeAnim.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [20, 0],
                                          }),
                                        },
                                      ],
                                    }}
                                  >
                                    <CustomText
                                      style={{ textAlign: 'center' }}
                                      fontFamily="bold"
                                      fontSize={18}
                                    >
                                      Pickups.NoPickups
                                    </CustomText>
                                  </Animated.View>
                                </View>
                              )
                            ) : (
                              <View style={{ gap: verticalScale(20) }}>
                                <View
                                  style={{
                                    alignSelf: 'center',
                                  }}
                                >
                                  <Animated.Image
                                    source={IMAGES.PickupsBigHurt}
                                    style={{
                                      resizeMode: 'contain',
                                      height: verticalScale(152),
                                      width: horizontalScale(169),
                                      marginLeft: horizontalScale(30),
                                      transform: [
                                        { translateY: bigTranslate },
                                        { rotate: bigRotate },
                                      ],
                                    }}
                                  />
                                  <Animated.Image
                                    source={IMAGES.PickupsSmallHurt}
                                    style={{
                                      resizeMode: 'contain',
                                      height: verticalScale(71),
                                      width: horizontalScale(79),
                                      marginVertical: verticalScale(-10),
                                      marginLeft: verticalScale(10),
                                      transform: [
                                        { translateY: smallTranslate },
                                        { rotate: smallRotate },
                                      ],
                                    }}
                                  />
                                </View>
                                <CustomText
                                  fontFamily="syncopateBold"
                                  fontSize={14}
                                  color="#AEAEB2"
                                  style={{ textAlign: 'center' }}
                                >
                                  Pickups.NoPickups
                                </CustomText>
                              </View>
                            )}
                          </>
                        )}
                      </View>
                    </View>
                    <View style={{ gap: verticalScale(12) }}>
                      {active === 'GAME_MODE' &&
                      showResponse &&
                      pickupLines.length > 0 &&
                      !isChallengeStarted ? (
                        <>
                          {/* BACK BUTTON AND GET ANOTHER */}
                          <View
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'center',
                              alignItems: 'center',
                              gap: horizontalScale(10),
                              marginHorizontal: horizontalScale(20),
                            }}
                          >
                            <TouchableOpacity
                              activeOpacity={0.7}
                              disabled={pickupLines.length <= 1}
                              onPress={() => {
                                const prevIndex =
                                  (currentIndex - 1 + pickupLines.length) %
                                  pickupLines.length;
                                setCurrentIndex(prevIndex);
                              }}
                              style={{
                                alignItems: 'center',
                                opacity: pickupLines.length <= 1 ? 0.4 : 1,
                              }}
                            >
                              <CustomIcon
                                Icon={ICONS.BackButton}
                                height={48}
                                width={48}
                              />
                            </TouchableOpacity>

                            <PrimaryButton
                              title={t('Pickups.GetAnother')}
                              bgColor={[COLORS.linearPurple, COLORS.linear]}
                              gradientStart={{ x: 0, y: 0 }}
                              gradientEnd={{ x: 0, y: 1 }}
                              leftIcon={{
                                Icon: ICONS.rotateIcon,
                                height: 20,
                                width: 20,
                              }}
                              onPress={handleGetAnother}
                              style={{
                                width: Dimensions.get('window').width - 100,
                                borderRadius: 50,
                                borderWidth: 1,
                                borderColor: COLORS.linearVoilet,
                              }}
                              disabled={pickupLines.length < 1}
                            />
                          </View>

                          {/* START CHALLENGE */}
                          <PrimaryButton
                            title={t('Pickups.StartChallenge')}
                            onPress={handleStartChallenge}
                            leftIcon={{
                              Icon: ICONS.lightIcon,
                              height: 20,
                              width: 20,
                            }}
                            style={{
                              width: '100%',
                              borderRadius: 50,
                            }}
                            disabled={pickupLines.length < 1}
                          />
                        </>
                      ) : (
                        <>
                          {/* NORMAL MODE / BEFORE RESPONSE */}
                          {/* <TextInput
                            maxFontSizeMultiplier={1}
                            style={styles.textInput}
                            placeholder={t('Pickups.GiveHint')}
                            placeholderTextColor={'#B0B0B0'}
                            editable={!isLoading}
                            multiline
                            textAlignVertical="top"
                            value={textInputValue}
                            onChangeText={setTextInputValue}
                          /> */}

                          {showResponse && pickupLines.length > 0 ? (
                            <View
                              style={{
                                flexDirection: 'row',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: horizontalScale(10),
                                marginHorizontal: horizontalScale(20),
                              }}
                            >
                              <TouchableOpacity
                                activeOpacity={0.7}
                                disabled={pickupLines.length <= 1}
                                onPress={() => {
                                  const prevIndex =
                                    (currentIndex - 1 + pickupLines.length) %
                                    pickupLines.length;
                                  setCurrentIndex(prevIndex);
                                }}
                                style={{
                                  alignItems: 'center',
                                  opacity: pickupLines.length <= 1 ? 0.4 : 1,
                                }}
                              >
                                <CustomIcon
                                  Icon={ICONS.BackButton}
                                  height={48}
                                  width={48}
                                />
                              </TouchableOpacity>
                              <PrimaryButton
                                title={t('Pickups.GetAnother')}
                                onPress={handleGetAnother}
                                style={{
                                  width: Dimensions.get('window').width - 100,
                                  borderRadius: 50,
                                  borderWidth: 1,
                                  borderColor: COLORS.linearVoilet,
                                }}
                                disabled={pickupLines.length < 1}
                              />
                            </View>
                          ) : (
                            <PrimaryButton
                              title={t('PickupLine.getAPickupLine')}
                              leftIcon={{
                                Icon: ICONS.lightIcon,
                                height: 20,
                                width: 20,
                              }}
                              onPress={handleButtonPress}
                              style={{
                                width: '100%',
                                borderRadius: 50,
                              }}
                              isLoading={active === 'GAME_MODE' && isLoading}
                            />
                          )}
                        </>
                      )}
                    </View>
                  </>
                )}
              </View>
            </TouchableWithoutFeedback>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      <PickupsPreferences
        ref={refRBSheet}
        hideGender={true}
        updateOnCrossClick={true}
        onCrossClick={preferences => {
          console.log('Pickups preferences updated:', preferences);
        }}
      />
    </ImageBackground>
  );
};

export default Pickups;
