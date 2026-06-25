import i18n, { t } from 'i18next';
import moment from 'moment';
import React, { FC, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ImageBackground,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  TouchableOpacity,
  View,
} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { HapticFeedbackTypes } from 'react-native-haptic-feedback';
import LinearGradient from 'react-native-linear-gradient';
import Purchases from 'react-native-purchases';
import { SafeAreaView } from 'react-native-safe-area-context';
import FONTS from '../../assets/fonts';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import CustomIcon from '../../components/CustomIcon';
import CustomMaskedText from '../../components/CustomMaskedText';
import CustomSwitch from '../../components/CustomSwitch';
import { CustomText } from '../../components/CustomText';
import OneTimeOfferModal from '../../components/Modal/OneTimeOfferModal';
import PrimaryButton from '../../components/PrimaryButton';
import ReusableLoader from '../../components/ReusableLoader';
import { useRevenueCat } from '../../Context/RevenueCatProvider';
import {
  logOneTimeOfferShown,
  logPaywallPlanSelected,
  logPaywallTrialToggled,
  logPaywallViewed,
  logPurchaseCancelled,
  logPurchaseCompleted,
  logPurchaseFailed,
  logPurchaseInitiated,
  logRestoreFailed,
  logRestoreSuccess,
  logRestoreTapped,
} from '../../Firebase/AnalyticsService';
import { resetManualEntry } from '../../redux/slices/ManualEntrySlice';
import { resetUploadData } from '../../redux/slices/UploadSlice';
import {
  isUserExistApiResponse,
  setUserData,
} from '../../redux/slices/userSlice';
import { RootState, useAppDispatch, useAppSelector } from '../../redux/store';
import ENDPOINTS from '../../service/ApiEndpoints';
import { fetchData, postData } from '../../service/ApiService';
import { NewPaywallProps } from '../../typings/routes';
import COLORS from '../../utils/Colors';
import { triggerHaptic } from '../../utils/Haptics';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
  wp,
} from '../../utils/Metrics';
import styles from './styles';

const DATA = [
  {
    id: '1',
    title: 'NewPaywall.ReviewHeader1',
    desc: 'NewPaywall.ReviewDescription1',
  },
  {
    id: '2',
    title: 'NewPaywall.ReviewHeader2',
    desc: 'NewPaywall.ReviewDescription2',
  },
  {
    id: '3',
    title: 'NewPaywall.ReviewHeader3',
    desc: 'NewPaywall.ReviewDescription3',
  },
  {
    id: '4',
    title: 'NewPaywall.ReviewHeader1',
    desc: 'NewPaywall.ReviewDescription1',
  },
  {
    id: '5',
    title: 'NewPaywall.ReviewHeader2',
    desc: 'NewPaywall.ReviewDescription2',
  },
  {
    id: '6',
    title: 'NewPaywall.ReviewHeader3',
    desc: 'NewPaywall.ReviewDescription3',
  },
];

const NewPaywall: FC<NewPaywallProps> = ({ navigation, route }) => {
  const [selectedPlan, setSelectedPlan] = useState<'weekly' | 'yearly' | null>(
    'weekly',
  );

  const { previousScreen, navigateTo } = route.params;

  const isOnboarding = previousScreen === 'onboarding';
  const isFromHome =
    previousScreen === 'homeScreen' || navigateTo === 'addManually';

  // Tap counter for AppLogo
  const [logoTapCount, setLogoTapCount] = useState(0);
  const logoTapTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [activeIndex, setActiveIndex] = useState(false);
  const [fail, setFail] = useState(false);
  const [loading, setLoading] = useState(false);
  const [purchaseLoader, setPurchaseLoader] = useState(false);
  const [showOneTimeOffer, setShowOneTimeOffer] = useState(false);
  const [hasShownOneTimeOffer, setHasShownOneTimeOffer] = useState(false);
  const oneTimeOfferTimerRef = useRef<NodeJS.Timeout | null>(null);
  const { packages, purchasePackage, customerInfo, restorePermissions } =
    useRevenueCat();

  const [isFreeTrialEnabled, setIsFreeTrialEnabled] = useState(true);
  const [isFreeTrialEligible, setIsFreeTrialEligible] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const autoScrollInterval = useRef<NodeJS.Timeout | null>(null);
  const currentScrollOffset = useRef(0);

  const { appLanguage } = useAppSelector((state: any) => state.preferences);
  const dispatch = useAppDispatch();

  useEffect(() => {
    logPaywallViewed();
  }, []);

  useEffect(() => {
    const checkEligibility = async () => {
      if (weeklyPackage?.product?.identifier) {
        try {
          const eligibilities =
            await Purchases.checkTrialOrIntroductoryPriceEligibility([
              weeklyPackage.product.identifier,
            ]);
          const eligibility = eligibilities[weeklyPackage.product.identifier];
          if (
            eligibility &&
            eligibility.status ===
              Purchases.INTRO_ELIGIBILITY_STATUS
                .INTRO_ELIGIBILITY_STATUS_ELIGIBLE
          ) {
            setIsFreeTrialEligible(true);
            setIsFreeTrialEnabled(true);
          } else {
            setIsFreeTrialEligible(false);
            setIsFreeTrialEnabled(false);
          }
        } catch (e) {
          console.error('Error checking eligibility', e);
        }
      }
    };
    checkEligibility();
  }, [weeklyPackage]);

  // Carousel dimensions calculation
  const screenWidth = wp(100); // Standard screen width
  const PEEK_WIDTH = screenWidth * 0.1; // 10% on each side
  const CARD_WIDTH = screenWidth - PEEK_WIDTH * 2; // Center card takes remaining space
  const GAP = horizontalScale(12);
  const TOTAL_ITEM_WIDTH = CARD_WIDTH + GAP;
  const CAROUSEL_PADDING = PEEK_WIDTH; // 10% padding on both sides
  const DATA_LENGTH = DATA.length;

  const yearlyPackage = packages.find(pkg => pkg.packageType === 'ANNUAL');
  const weeklyPackage = packages.find(pkg => pkg.packageType === 'WEEKLY');

  const { uploadedImage } = useAppSelector((state: RootState) => state.upload);

  const { message: savedMessage, context: savedContext } = useAppSelector(
    state => state.manualEntry,
  );
  const { userData } = useAppSelector(state => state.user);

  const getLocalizedPrice = (originalPriceString: string, newPrice: number) => {
    if (!originalPriceString) return newPrice.toFixed(2);
    const match = originalPriceString.match(/(\D*)([\d.,]+)(\D*)/);
    if (!match) return newPrice.toFixed(2);

    const prefix = match[1];
    const numberStr = match[2];
    const suffix = match[3];

    const separator =
      numberStr.includes(',') &&
      (!numberStr.includes('.') ||
        numberStr.indexOf(',') > numberStr.indexOf('.'))
        ? ','
        : '.';

    return `${prefix}${newPrice
      .toFixed(2)
      .replace('.', separator)}${suffix}`.trim();
  };

  const weeklyPriceStr = weeklyPackage?.product?.priceString || '';
  const numericWeeklyPrice = weeklyPackage?.product?.price ?? 0;
  const finalPerDayPrice = getLocalizedPrice(
    weeklyPriceStr,
    numericWeeklyPrice / 7,
  );

  // Function to call deleteUserData API and navigate to Splash on OK
  const handleDeleteUserData = async () => {
    try {
      setLoading(true);
      const response = await postData(
        ENDPOINTS.deleteUserData,
        {},
        { 'x-device-id': userData?.deviceId },
      );
      if (response?.data?.success) {
        Alert.alert('Success', 'User data deleted successfully.');
      } else {
        Alert.alert(
          'Error',
          response?.data?.message || 'Failed to delete user data.',
        );
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to delete user data.');
    } finally {
      setLoading(false);
    }
  };

  const handleByPassPaywall = async () => {
    try {
      setLoading(true);
      const response = await postData(
        ENDPOINTS.byPassUser,
        { deviceId: userData?.deviceId },
        { 'x-device-id': userData?.deviceId },
      );
      if (response?.data?.success) {
        navigation.replace('HomeStack', {
          screen: 'homeScreen',
        });
      } else {
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to ByPass paywall.');
    } finally {
      setLoading(false);
    }
  };

  // Function to handle AppLogo tap
  const handleLogoTap = () => {
    setLogoTapCount(prev => {
      const newCount = prev + 1;
      if (newCount === 7) {
        handleByPassPaywall();
        return 0;
      }
      // Reset counter after 2 seconds of inactivity
      if (logoTapTimerRef.current) clearTimeout(logoTapTimerRef.current);
      logoTapTimerRef.current = setTimeout(() => setLogoTapCount(0), 2000);
      return newCount;
    });
  };

  const expirationDate = () => {
    if (isFreeTrialEligible) {
      return moment().add(3, 'days').format('MM/DD/YYYY');
    }
    return moment().format('MM/DD/YYYY');
  };

  const getFinalPrice = () => {
    if (isFreeTrialEnabled) {
      return getLocalizedPrice(weeklyPriceStr, 0);
    }

    if (selectedPlan === 'weekly') {
      return weeklyPriceStr || getLocalizedPrice(weeklyPriceStr, 0);
    }

    return (
      weeklyPackage?.product?.priceString ||
      getLocalizedPrice(weeklyPriceStr, 0)
    );
  };

  const getTrialPeriodText = () => {
    const introPrice = weeklyPackage?.product?.introPrice;
    if (introPrice) {
      const days = introPrice.periodNumberOfUnits;
      const unit = introPrice.periodUnit;

      // Create translation keys based on unit and count
      if (unit === 'DAY') {
        if (days === 1) {
          return t('Paywall.TrialDay');
        }
        return t('Paywall.TrialDays', { count: days });
      } else if (unit === 'WEEK') {
        if (days === 1) {
          return t('Paywall.TrialWeek');
        }
        return t('Paywall.TrialWeeks', { count: days });
      } else if (unit === 'MONTH') {
        if (days === 1) {
          return t('Paywall.TrialMonth');
        }
        return t('Paywall.TrialMonths', { count: days });
      }
    }
    return t('Paywall.TrialDays');
  };

  // Show one-time offer only once, and not if payment is in progress
  const showOneTimeOfferOnce = () => {
    if (!hasShownOneTimeOffer && !purchaseLoader) {
      logOneTimeOfferShown();
      setShowOneTimeOffer(true);
      setHasShownOneTimeOffer(true);
      if (oneTimeOfferTimerRef.current) {
        clearTimeout(oneTimeOfferTimerRef.current);
      }
    }
  };

  const handleContinuePress = async () => {
    setPurchaseLoader(true);
    const pkg = selectedPlan === 'yearly' ? yearlyPackage : weeklyPackage;
    if (!pkg) {
      Alert.alert('Error', 'Selected plan not found. Please try again.');
      return;
    }
    const deviceId = await DeviceInfo.getUniqueId();
    if (deviceId) {
      await Purchases.setAttributes({ device_id: deviceId });
      logPurchaseInitiated(
        selectedPlan ?? 'weekly',
        pkg.product?.priceString ?? '',
      );
      setPurchaseLoader(true);
      try {
        const result = await purchasePackage(pkg);
        if (result.success) {
          logPurchaseCompleted(
            selectedPlan ?? 'weekly',
            pkg.product?.identifier ?? '',
          );

          // Notify backend about the purchase to force sync (handles re-purchase of existing subscription)
          try {
            const info = await Purchases.getCustomerInfo();
            await postData(
              ENDPOINTS.restorePurchase,
              {
                event: info,
              },
              { 'x-device-id': userData?.deviceId },
            );
          } catch (e) {
            console.error('Failed to notify backend of purchase:', e);
          }

          // Refresh user data after purchase
          try {
            const response = await fetchData<isUserExistApiResponse>(
              `${ENDPOINTS.isUserExist}?deviceId=${userData?.deviceId}`,
              {},
              { 'x-device-id': userData?.deviceId },
            );
            if (response?.data?.success) {
              dispatch(setUserData(response.data.data));
            }
          } catch (e) {
            console.error('Failed to refresh user data after purchase:', e);
          }

          setActiveIndex(true);
        } else {
          // User cancelled the purchase - show one-time offer only if not shown and not purchasing
          if (
            result.error &&
            result.error.toLowerCase().includes('cancel') &&
            !hasShownOneTimeOffer
          ) {
            logPurchaseCancelled(selectedPlan ?? 'weekly');
            showOneTimeOfferOnce();
          } else {
            logPurchaseFailed(result.error ?? 'unknown');
            Alert.alert('Error', result.error || 'Failed to complete purchase');
          }
        }
      } catch (err: any) {
        console.log(err, 'ERROR WHILE BUYING PACKAGE');
        if (
          err?.message?.toLowerCase?.().includes('cancel') &&
          !hasShownOneTimeOffer
        ) {
          logPurchaseCancelled(selectedPlan ?? 'weekly');
          showOneTimeOfferOnce();
        } else {
          logPurchaseFailed(err?.message ?? 'unknown');
        }
      } finally {
        setPurchaseLoader(false);
      }
    }
  };

  const handleRestore = async () => {
    try {
      setLoading(true);
      logRestoreTapped();
      const customerInfo = await restorePermissions();

      try {
        const info = await restorePermissions();
        console.log('Restored info:', info);

        const response = await postData(
          ENDPOINTS.restorePurchase,
          {
            event: info,
          },
          { 'x-device-id': userData?.deviceId },
        );

        if (response?.data?.success) {
          triggerHaptic(HapticFeedbackTypes.notificationSuccess);
          logRestoreSuccess();

          // Refresh user data after restore
          try {
            const userResponse = await fetchData<isUserExistApiResponse>(
              `${ENDPOINTS.isUserExist}?deviceId=${userData?.deviceId}`,
              {},
              { 'x-device-id': userData?.deviceId },
            );
            if (userResponse?.data?.success) {
              dispatch(setUserData(userResponse.data.data));
            }
          } catch (e) {
            console.error('Failed to refresh user data after restore:', e);
          }

          setActiveIndex(true);
        } else {
          logRestoreFailed();
          Alert.alert(
            'No Purchases Found',
            'No previous purchases were found.',
          );
        }
      } catch (e) {
        logRestoreFailed();
        Alert.alert('Error', 'Failed to restore purchases');
      }
    } catch (e) {
      logRestoreFailed();
      Alert.alert('Error', 'Failed to restore purchases');
    } finally {
      setLoading(false);
    }
  };

  const handleSkipPaywall = () => {
    triggerHaptic(HapticFeedbackTypes.impactLight);
    dispatch(resetUploadData());
    dispatch(resetManualEntry());

    if (isOnboarding) {
      navigation.replace('HomeStack', {
        screen: 'homeScreen',
      });
    } else {
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.replace('HomeStack', {
          screen: 'homeScreen',
        });
      }
    }
  };

  useEffect(() => {
    let failTimer: NodeJS.Timeout;
    let navTimer: NodeJS.Timeout;

    if (activeIndex) {
      navTimer = setTimeout(() => {
        if (isOnboarding) {
          if (uploadedImage) {
            navigation.replace('HomeStack', {
              screen: 'uploadScreenShot',
              params: { isFrom: 'newPaywall' },
            });
          } else if (savedMessage || savedContext) {
            navigation.replace('HomeStack', {
              screen: 'addManually',
              params: { isFromOnboard: 'newPaywall' },
            });
          } else {
            navigation.replace('HomeStack', {
              screen: 'homeScreen',
            });
          }
        } else if (isFromHome) {
          if (
            navigateTo === 'addManually' ||
            previousScreen === 'addManually'
          ) {
            navigation.replace('addManually', {
              isFromOnboard: 'newPaywall',
            });
          } else {
            navigation.goBack();
          }
        } else {
          navigation.goBack();
        }
      }, 2000);
    } else {
      failTimer = setTimeout(() => {
        setFail(true);
      }, 2000);
    }

    return () => {
      clearTimeout(failTimer);
      clearTimeout(navTimer);
    };
  }, [
    activeIndex,
    navigation,
    isOnboarding,
    isFromHome,
    previousScreen,
    navigateTo,
    uploadedImage,
    savedMessage,
    savedContext,
  ]);

  useEffect(() => {
    if (isScrolling) {
      if (autoScrollInterval.current) {
        clearInterval(autoScrollInterval.current);
      }
      return;
    }

    // Auto scroll carousel continuously
    autoScrollInterval.current = setInterval(() => {
      if (flatListRef.current) {
        // Calculate next offset
        const nextOffset = currentScrollOffset.current + TOTAL_ITEM_WIDTH;

        // Reset to beginning when reaching end of duplicated data
        if (nextOffset >= TOTAL_ITEM_WIDTH * DATA_LENGTH * 2) {
          currentScrollOffset.current = 0;
          flatListRef.current.scrollToOffset({
            offset: 0,
            animated: false,
          });
        } else {
          currentScrollOffset.current = nextOffset;
          flatListRef.current.scrollToOffset({
            offset: nextOffset,
            animated: true,
          });
        }
      }
    }, 4000);

    return () => {
      if (autoScrollInterval.current) {
        clearInterval(autoScrollInterval.current);
      }
    };
  }, [isScrolling, DATA_LENGTH]);

  useEffect(() => {
    if (i18n.language !== appLanguage) {
      i18n.changeLanguage(appLanguage);
    }
  }, [appLanguage]);

  return (
    <ImageBackground
      source={IMAGES.Paywallbackground}
      style={styles.appBackground}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>
        {!activeIndex ? (
          <View style={styles.mainContainer}>
            <View style={styles.container}>
              <View style={styles.headerRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleLogoTap}
                  disabled={Platform.OS === 'ios'}
                >
                  <Image source={IMAGES.AppLogo} style={styles.appLogo} />
                </TouchableOpacity>
              </View>
              {/* Skip Button */}
              <TouchableOpacity
                style={styles.headerContainer}
                activeOpacity={0.8}
                onPress={handleSkipPaywall}
              >
                <CustomIcon
                  Icon={ICONS.CrossIcon}
                  height={32}
                  width={32}
                  onPress={handleSkipPaywall}
                />
              </TouchableOpacity>
              <View style={styles.titleCenteredWrapper}>
                <CustomText
                  fontFamily="syncopateBold"
                  fontSize={appLanguage === 'ar' ? 24 : 28}
                  style={styles.centeredText}
                >
                  NewPaywall.UnloackYour
                </CustomText>
                <View style={styles.rizzTitleRow}>
                  <CustomText
                    fontFamily="syncopateBold"
                    fontSize={appLanguage === 'ar' ? 24 : 28}
                    style={styles.centeredText}
                  >
                    NewPaywall.Reply
                  </CustomText>
                </View>
              </View>

              <View style={styles.reviewsGapContainer}>
                <FlatList
                  ref={flatListRef}
                  data={[...DATA, ...DATA, ...DATA]}
                  renderItem={({ item, index }) => (
                    <View
                      style={[
                        styles.card,
                        {
                          width: CARD_WIDTH,
                          marginRight: GAP,
                        },
                      ]}
                    >
                      <View style={styles.starRow}>
                        {[1, 2, 3, 4, 5].map((_, i) => (
                          <CustomIcon
                            key={i}
                            Icon={ICONS.ReviewStar}
                            height={24}
                            width={24}
                          />
                        ))}
                      </View>

                      <CustomText
                        fontFamily="bold"
                        fontSize={14}
                        color={COLORS.white}
                      >
                        {item.title}
                      </CustomText>

                      <CustomText
                        fontFamily="regular"
                        fontSize={14}
                        color="#C3C1C1"
                        style={{ textAlign: 'center' }}
                      >
                        {item.desc}
                      </CustomText>
                    </View>
                  )}
                  keyExtractor={(_, index) => `review-${index}`}
                  horizontal
                  scrollEventThrottle={16}
                  showsHorizontalScrollIndicator={false}
                  snapToInterval={TOTAL_ITEM_WIDTH}
                  decelerationRate={0.92}
                  contentContainerStyle={{
                    paddingHorizontal: CAROUSEL_PADDING,
                  }}
                  onScroll={(
                    event: NativeSyntheticEvent<NativeScrollEvent>,
                  ) => {
                    const contentOffset = event.nativeEvent.contentOffset.x;
                    currentScrollOffset.current = contentOffset;

                    // Reset to beginning when reaching end for infinite scroll
                    if (contentOffset >= TOTAL_ITEM_WIDTH * (DATA_LENGTH * 2)) {
                      currentScrollOffset.current = 0;
                      flatListRef.current?.scrollToOffset({
                        offset: 0,
                        animated: false,
                      });
                    }
                  }}
                  onScrollBeginDrag={() => setIsScrolling(true)}
                  onScrollEndDrag={() => {
                    setIsScrolling(false);
                  }}
                  onTouchStart={() => {
                    setIsScrolling(true);
                    if (autoScrollInterval.current) {
                      clearInterval(autoScrollInterval.current);
                    }
                  }}
                  onTouchEnd={() => {
                    // Small delay to ensure momentum detection completes
                    setTimeout(() => {
                      setIsScrolling(false);
                    }, 100);
                  }}
                  scrollIndicatorInsets={{ right: 1 }}
                />
                <View style={styles.cardContainer}>
                  {/* Gradient Badge */}
                  {isFreeTrialEligible && (
                    <LinearGradient
                      colors={[COLORS.lightPink, COLORS.white]}
                      start={{ x: 0, y: 1 }}
                      end={{ x: 0, y: 0 }}
                      style={styles.gradientBadge}
                    >
                      <View style={styles.freeTrialContainer}>
                        <View style={styles.badgeWrapper}>
                          <CustomIcon
                            Icon={ICONS.StarIcon}
                            height={24}
                            width={24}
                          />
                          <CustomText
                            fontFamily="bold"
                            fontSize={14}
                            color={COLORS.linearPink}
                          >
                            {getTrialPeriodText()}
                          </CustomText>
                        </View>
                        <View>
                          <CustomSwitch
                            value={isFreeTrialEnabled}
                            onValueChange={val => {
                              setIsFreeTrialEnabled(val);
                              logPaywallTrialToggled(val ? 1 : 0);
                            }}
                            thumbColorOff="white"
                            trackColorOff={['#78788050', '#78788050']}
                          />
                        </View>
                      </View>
                    </LinearGradient>
                  )}

                  {isFreeTrialEligible && <View style={styles.dividerLine} />}

                  {/* Feature List */}
                  <View style={styles.featureRow}>
                    <CustomIcon Icon={ICONS.StarIcon} height={24} width={24} />
                    <CustomText fontFamily="medium" fontSize={14}>
                      Paywall.UnlimitedPickups
                    </CustomText>
                  </View>
                  <View style={styles.featureRow}>
                    <CustomIcon Icon={ICONS.StarIcon} height={24} width={24} />
                    <CustomText fontFamily="medium" fontSize={14}>
                      Paywall.MultipleArabicdialects
                    </CustomText>
                  </View>
                  <View style={styles.featureRow}>
                    <CustomIcon Icon={ICONS.StarIcon} height={24} width={24} />
                    <CustomText fontFamily="medium" fontSize={14}>
                      Paywall.ArabiziIntegration
                    </CustomText>
                  </View>
                </View>
                <View style={styles.plansGapContainer}>
                  {/* Monthly Plan */}
                  {selectedPlan === 'weekly' ? (
                    <View
                      style={[
                        styles.planContainer,
                        styles.unselectedPlan,
                        styles.yearlyPlan,
                      ]}
                      onTouchStart={() => {
                        setSelectedPlan('weekly');
                        logPaywallPlanSelected('weekly');
                      }}
                    >
                      <CustomIcon
                        Icon={ICONS.SelectedCheck}
                        height={24}
                        width={24}
                      />
                      <View style={[styles.planDetailsWrapper, { flex: 1 }]}>
                        <View
                          style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                          }}
                        >
                          <CustomText
                            fontFamily="syncopateBold"
                            fontSize={14}
                            style={{ fontWeight: '700' }}
                            isTranslate={true}
                          >
                            NewPaywall.Weekly
                          </CustomText>
                          <CustomText
                            fontFamily="bold"
                            fontSize={14}
                            isTranslate={false}
                            style={styles.launcherTextMargin}
                          >
                            {finalPerDayPrice}
                            {t('NewPaywall./day')}
                          </CustomText>
                        </View>
                        <CustomText
                          fontFamily="regular"
                          fontSize={12}
                          isTranslate={true}
                          color="#DDDDDD"
                        >
                          {t('NewPaywall.Bill')}
                          {` `}
                          {`${weeklyPackage?.product?.priceString} `}
                          {t('NewPaywall.PerWeek')}
                          {` `}
                          {expirationDate()}
                        </CustomText>
                      </View>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>

            <View style={styles.footerContainer}>
              <PrimaryButton
                title={`${t('NewPaywall.ContinueFor')} ${getFinalPrice()}`}
                onPress={handleContinuePress}
                isTranslate={false}
                style={styles.primaryButton}
                disabled={purchaseLoader}
                isLoading={purchaseLoader}
              />

              {loading ? (
                <ActivityIndicator
                  size={'small'}
                  style={{
                    transform: [
                      {
                        scale: 0.6,
                      },
                    ],
                  }}
                  color={COLORS.Pinkish}
                />
              ) : (
                <TouchableOpacity
                  style={{
                    alignSelf: 'center',
                    marginVertical: verticalScale(2),
                  }}
                  onPress={handleRestore}
                >
                  <CustomText
                    fontFamily="bold"
                    color={COLORS.Pinkish}
                    style={{ textAlign: 'center' }}
                    fontSize={12}
                  >
                    Paywall.RestorePurchases
                  </CustomText>
                </TouchableOpacity>
              )}
              <CustomText
                fontFamily="regular"
                fontSize={10}
                color={COLORS.lightGrey}
                style={styles.footerText}
              >
                {isFreeTrialEnabled && isFreeTrialEligible ? (
                  <>
                    {t('Paywall.TrialDays')}, {t('NewPaywall.Then')}{' '}
                    {weeklyPackage?.product?.priceString}{' '}
                    {t('NewPaywall.CancelAnytime')}
                  </>
                ) : (
                  <>
                    {t('NewPaywall.InstantAccess')}{' '}
                    {weeklyPackage?.product?.priceString}{' '}
                    {t('NewPaywall.CancelAnytime')}
                  </>
                )}
              </CustomText>
            </View>
          </View>
        ) : (
          <View style={styles.successContainer}>
            <Image source={IMAGES.AppLogo} style={styles.appLogo} />
            <View style={styles.successCenterContainer}>
              <CustomText
                fontFamily="syncopateBold"
                fontSize={42}
                style={{ textAlign: 'center' }}
              >
                Paywall.habibi
              </CustomText>
              <CustomMaskedText
                text="Paywall.MAJORUPGRADE"
                colors={[COLORS.purpleShade, COLORS.pink]}
                textStyle={{
                  fontFamily: FONTS.syncopateBold,
                  fontSize: responsiveFontSize(42),
                  textAlign: 'center',
                  lineHeight: 60,
                }}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              />
              <View style={styles.successTextContainer}>
                <ReusableLoader />
                <CustomText
                  fontFamily="medium"
                  fontSize={20}
                  color={COLORS.gray}
                >
                  Paywall.Launching
                </CustomText>
              </View>
            </View>
          </View>
        )}

        {/* One Time Offer Modal */}
        <OneTimeOfferModal
          isVisible={showOneTimeOffer}
          setIsVisible={setShowOneTimeOffer}
          discountPercentage={30}
          onPurchaseSuccess={() => setActiveIndex(true)}
        />
      </SafeAreaView>
    </ImageBackground>
  );
};

export default NewPaywall;
