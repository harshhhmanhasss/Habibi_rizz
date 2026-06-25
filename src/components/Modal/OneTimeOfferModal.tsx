import { t } from 'i18next';
import moment from 'moment';
import React, { Dispatch, SetStateAction, useState, useEffect } from 'react';
import {
  Alert,
  Image,
  ImageBackground,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import Purchases from 'react-native-purchases';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FONTS from '../../assets/fonts';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import { useRevenueCat } from '../../Context/RevenueCatProvider';
import COLORS from '../../utils/Colors';
import {
  horizontalScale,
  hp,
  responsiveFontSize,
  verticalScale,
  wp,
} from '../../utils/Metrics';
import CustomIcon from '../CustomIcon';
import CustomMaskedText from '../CustomMaskedText';
import { CustomText } from '../CustomText';
import PrimaryButton from '../PrimaryButton';

interface OneTimeOfferModalProps {
  isVisible: boolean;
  setIsVisible: Dispatch<SetStateAction<boolean>>;
  discountPercentage?: number;
  onPurchaseSuccess?: () => void;
}

const OneTimeOfferModal: React.FC<OneTimeOfferModalProps> = ({
  isVisible,
  setIsVisible,
  discountPercentage = 30,
  onPurchaseSuccess,
}) => {
  const insets = useSafeAreaInsets();
  const { packages, customerInfo, purchasePackage } = useRevenueCat();

  const closeModal = () => {
    setIsVisible(false);
  };

  const [loading, setLoading] = useState(false);
  const [isFreeTrialEligible, setIsFreeTrialEligible] = useState(false);

  const weeklyPackage = packages.find(
    pkg => pkg.identifier === 'rc_weekly_lower_tier',
  );

  // If discount exists, use that price; otherwise fallback to standard
  const displayPriceString = weeklyPackage?.product?.priceString;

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

    return `${prefix}${newPrice.toFixed(2).replace('.', separator)}${suffix}`.trim();
  };

  const numericPrice = weeklyPackage?.product?.price ?? 0;
  const finalPerDayPrice = getLocalizedPrice(
    displayPriceString || '',
    numericPrice / 7,
  );

  useEffect(() => {
    const checkEligibility = async () => {
      if (weeklyPackage?.product?.identifier) {
        try {
          const eligibilities = await Purchases.checkTrialOrIntroductoryPriceEligibility([weeklyPackage.product.identifier]);
          const eligibility = eligibilities[weeklyPackage.product.identifier];
          if (eligibility && eligibility.status === Purchases.INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_ELIGIBLE) {
            setIsFreeTrialEligible(true);
          } else {
            setIsFreeTrialEligible(false);
          }
        } catch (e) {
          console.error("Error checking eligibility", e);
        }
      }
    };
    checkEligibility();
  }, [weeklyPackage]);

  const expirationDate = () => {
    if (isFreeTrialEligible) {
      return moment().add(3, 'days').format('MM/DD/YYYY');
    }
    return moment().format('MM/DD/YYYY');
  };

  const onClaimPress = async () => {
    const pkg = weeklyPackage;
    if (!pkg) {
      Alert.alert('Error', 'One-time offer not found. Please try again.');
      return;
    }
    const deviceId = await DeviceInfo.getUniqueId();
    if (deviceId) {
      await Purchases.setAttributes({ device_id: deviceId });
      try {
        setLoading(true);

        const result = await purchasePackage(pkg);
        if (result.success) {
          console.log(result, 'OPOPO');
          setIsVisible(false);
          onPurchaseSuccess && onPurchaseSuccess();
        } else {
          Alert.alert('Error', result.error || 'Failed to complete purchase');
        }
      } catch (err: any) {
        console.log(err, 'ERROR WHILE BUYING PACKAGE');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={closeModal}
    >
      <ImageBackground
        source={IMAGES.Paywallbackground}
        style={styles.appBackground}
        resizeMode="cover"
      >
        <View
          style={[
            styles.safeArea,
            {
              paddingTop: insets.top,
              paddingBottom: insets.bottom,
              paddingLeft: insets.left,
              paddingRight: insets.right,
            },
          ]}
        >
          {/* Close Button */}
          <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
            <CustomIcon Icon={ICONS.XIcon} height={32} width={32} />
          </TouchableOpacity>
          {/* Header Text */}
          <View style={styles.headerContainer}>
            <CustomText
              fontFamily="syncopateBold"
              fontSize={34}
              color={COLORS.white}
              style={styles.headerText}
            >
              {t('OneTimeOffer.YourOffer')}
            </CustomText>
            <CustomMaskedText
              text={t('OneTimeOffer.OneTime')}
              colors={['#FCA6DA', '#F748C3']}
              textStyle={{
                fontFamily: FONTS.syncopateBold,
                fontSize: responsiveFontSize(34),
                textAlign: 'center',
              }}
              start={{ x: 1.7, y: 0 }}
              end={{ x: 0.5, y: 0 }}
            />
            <CustomText
              fontFamily="syncopateBold"
              fontSize={34}
              color={COLORS.white}
              style={styles.headerText}
            >
              {t('OneTimeOffer.Offer')}
            </CustomText>
          </View>

          <View
            style={{
              flex: 1,
              paddingVertical: verticalScale(20),
              gap: verticalScale(40),
            }}
          >
            {/* Diamond Badge */}
            <View style={styles.discountBadgeContainer}>
              <View style={styles.diamondContainer}>
                <Image
                  source={IMAGES.pinkRuby}
                  style={styles.diamondImage}
                  resizeMode="contain"
                />
              </View>
              <View style={{ gap: verticalScale(2) }}>
                <CustomMaskedText
                  text={`${discountPercentage}% OFF`}
                  colors={[COLORS.purpleShade, COLORS.pink]}
                  textStyle={{
                    fontFamily: FONTS.syncopateBold,
                    fontSize: responsiveFontSize(34),
                    textAlign: 'center',
                  }}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                />

                <CustomMaskedText
                  text={t('OneTimeOffer.NeverAgain')}
                  colors={[COLORS.white, COLORS.lightPink]}
                  textStyle={{
                    fontFamily: FONTS.regular,
                    fontSize: responsiveFontSize(16),
                    textAlign: 'center',
                  }}
                  start={{ x: 1.5, y: 0 }}
                  end={{ x: 1.5, y: 0.9 }}
                />
              </View>
            </View>

            <View style={styles.planCardContainer}>
              <View style={styles.saveLabelWrapper}>
                <CustomMaskedText
                  text={t('OneTimeOffer.SAVE30')}
                  colors={[COLORS.linearPurple, COLORS.linear]}
                  textStyle={{
                    fontFamily: FONTS.syncopateBold,
                    fontSize: responsiveFontSize(16),
                    textAlign: 'center',
                  }}
                  start={{ x: 1.5, y: 0 }}
                  end={{ x: 1.5, y: 0.9 }}
                />
              </View>
              <View
                style={styles.unselectedPlan}
                // onTouchStart={() => setSelectedPlan('weekly')}
              >
                <CustomIcon Icon={ICONS.SelectedCheck} height={24} width={24} />
                <View style={{ flex: 1 }}>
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
                      isTranslate={false}
                    >
                      {t('OneTimeOffer.Weekly')}
                    </CustomText>
                    <CustomText
                      fontFamily="bold"
                      fontSize={14}
                      isTranslate={false}
                    >
                      {finalPerDayPrice}
                      {t('NewPaywall./day')}
                    </CustomText>
                  </View>
                  <CustomText
                    fontFamily="medium"
                    fontSize={12}
                    isTranslate={false}
                    color="#DDDDDD"
                  >
                    {t('OneTimeOffer.BilledPerWeek', {
                      price: displayPriceString,
                      date: expirationDate(),
                    })}
                  </CustomText>
                </View>
              </View>
            </View>
          </View>

          {/* Claim Offer Button */}
          <View
            style={{
              paddingHorizontal: horizontalScale(15),
              gap: verticalScale(5),
            }}
          >
            <PrimaryButton
              title={t('OneTimeOffer.ClaimOffer')}
              onPress={onClaimPress}
              isTranslate={false}
              disabled={loading}
              isLoading={loading}
            />

            {/* Footer Text */}
            <CustomText
              fontFamily="regular"
              fontSize={10}
              color={COLORS.greytext}
              style={styles.footerText}
            >
              {isFreeTrialEligible ? (
                <>
                  {t('Paywall.TrialDays')}, {t('NewPaywall.Then')}{' '}
                  {weeklyPackage?.product?.priceString}{' '}
                  {t('NewPaywall.CancelAnytimeForWeekly')}
                </>
              ) : (
                <>
                  {t('NewPaywall.InstantAccess')}{' '}
                  {weeklyPackage?.product?.priceString}{' '}
                  {t('NewPaywall.CancelAnytimeForWeekly')}
                </>
              )}
            </CustomText>
          </View>
        </View>
      </ImageBackground>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: horizontalScale(10),
    marginBottom: verticalScale(20),
  },
  appBackground: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  modalContainer: {
    width: '100%',
    borderRadius: 24,
    alignItems: 'center',
  },
  closeButton: {
    alignSelf: 'flex-end',
    marginRight: horizontalScale(2),
    zIndex: 10,
    padding: horizontalScale(8),
  },
  headerContainer: {
    marginTop: verticalScale(30),
    alignItems: 'center',
  },
  headerText: {
    lineHeight: responsiveFontSize(32) * 1.2,
  },
  subtitleText: {
    textAlign: 'center',
  },
  diamondContainer: {
    alignItems: 'center',
    marginVertical: verticalScale(10),
  },
  diamondGradient: {
    width: horizontalScale(120),
    height: horizontalScale(120),
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#D4A5F0',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 12,
  },
  diamondImage: {
    width: wp(40),
    height: hp(15),
  },
  discountBadgeContainer: {
    alignItems: 'center',
    gap: verticalScale(8),
  },
  priceContainer: {
    marginBottom: verticalScale(24),
    alignItems: 'center',
    flexDirection: 'row',
  },
  planCard: {
    backgroundColor: 'rgba(40, 28, 49, 0.6)',
    borderRadius: 12,
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
    marginBottom: verticalScale(24),
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(69, 47, 86, 0.5)',
  },
  planCheckmark: {
    marginRight: horizontalScale(12),
  },
  planDetails: {
    flex: 1,
  },
  planDescription: {
    marginTop: verticalScale(4),
    lineHeight: 16,
  },
  claimButton: {},
  footerText: {
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: horizontalScale(8),
  },

  planContainer: {
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(14),
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
  unselectedPlan: {
    backgroundColor: COLORS.darkVoilet,
    borderColor: COLORS.linearVoilet,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    width: wp(90),
    alignSelf: 'center',
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(14),
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  selectedPlan: {
    borderColor: COLORS.purpleShade,
    backgroundColor: '#402B4F',
  },

  textContainer: {},
  centeredText: {
    textAlign: 'center',
  },
  gradientBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
  },
  planCardContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: COLORS.white,
  },
  saveLabelWrapper: {
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: verticalScale(6),
  },
});

export default OneTimeOfferModal;
