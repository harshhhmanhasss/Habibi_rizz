import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import React, { useEffect } from 'react';
import { CustomText } from '../../components/CustomText';
import CustomMaskedText from '../../components/CustomMaskedText';
import COLORS from '../../utils/Colors';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../utils/Metrics';
import FONTS from '../../assets/fonts';
import CustomIcon from '../../components/CustomIcon';
import ICONS from '../../assets/Icons';
import LinearGradient from 'react-native-linear-gradient';
import ReactNativeInAppReview from 'react-native-in-app-review';

const ShareFeedback = () => {
  const openStore = () => {
    const storeUrl =
      Platform.OS === 'ios'
        ? '6749891329'
        : 'market://details?id=com.mywebsite.myapp';

    Linking.openURL(storeUrl).catch(err =>
      console.error('Error opening store:', err),
    );
  };

  useEffect(() => {
    const showRateUs = async () => {
      try {
        if (ReactNativeInAppReview.isAvailable()) {
          const success = await ReactNativeInAppReview.RequestInAppReview();
          if (!success) {
            openStore();
          }
        } else {
          openStore();
        }
      } catch (error) {
        console.log('In-app review error:', error);
        openStore();
      }
    };

    // small delay to avoid overlapping animations
    const timeout = setTimeout(showRateUs, 500);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <View style={{ paddingHorizontal: horizontalScale(20) }}>
      {/* Title Section */}
      <View style={styles.textWrapper}>
        <View style={{ alignItems: 'center' }}>
          <CustomText
            fontFamily="syncopateBold"
            fontSize={30}
            style={styles.title}
          >
            ShareFeedback.give
          </CustomText>
          <CustomText
            fontFamily="syncopateBold"
            fontSize={30}
            style={styles.title}
          >
            ShareFeedback.ratingTo
          </CustomText>
          <CustomMaskedText
            text={'ShareFeedback.helpUs'}
            colors={[COLORS.white, COLORS.lightPink]}
            textStyle={styles.titleMasked}
            start={{ x: 1.5, y: 0 }}
            end={{ x: 1.5, y: 0.5 }}
          />
        </View>
      </View>
      {/* Start Icons  */}
      <View
        style={{
          flexDirection: 'row',
          gap: horizontalScale(5),
          alignSelf: 'center',
          marginTop: verticalScale(10),
        }}
      >
        {Array(5)
          .fill(0)
          .map((_, i) => (
            <CustomIcon
              key={i}
              Icon={ICONS.ReviewStar}
              height={35}
              width={35}
            />
          ))}
      </View>
      <LinearGradient
        colors={[COLORS.lightPink, COLORS.white]}
        start={{ x: 0, y: 1 }}
        end={{ x: 0, y: 0 }}
        style={styles.gradientBadge}
      >
        <View
          style={{
            // gap: verticalScale(15),
            paddingVertical: verticalScale(25),
            paddingHorizontal: horizontalScale(20),
          }}
        >
          <View style={{alignItems: 'center'}}>
            <Text
              style={{
                fontSize: 24,
                fontFamily: FONTS.CedarvilleCursive,
                color: '#1E1424',
                textAlign: 'center',
              }}
              maxFontSizeMultiplier={1}
            >
              Hey Habibi 👋
            </Text>
          </View>
          <View style={{ gap: verticalScale(10), marginTop: verticalScale(5) }}>
            <CustomText
              fontSize={14}
              fontFamily="regular"
              color={COLORS.reviewText}
              style={{ textAlign: 'center' }}
            >
              ShareFeedback.reviewText
            </CustomText>
            <CustomText
              fontSize={14}
              fontFamily="regular"
              color={COLORS.reviewText}
              style={{ textAlign: 'center', lineHeight: 20 }}
            >
              ShareFeedback.yourRating
            </CustomText>
          </View>

          <View style={{}}>
            <CustomText
              fontSize={24}
              fontFamily="CedarvilleCursive"
              color="#433B48"
              style={{
                textAlign: 'center',
              }}
            >
              Hussein
            </CustomText>
            <CustomText
              fontSize={14}
              fontFamily="regular"
              color="#433B48"
              style={{
                textAlign: 'center',
                bottom: Platform.OS === 'android' ? 0 : verticalScale(7),
              }}
            >
              Founder of Habibi Rizz
            </CustomText>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default ShareFeedback;

const styles = StyleSheet.create({
  textWrapper: {
    gap: verticalScale(5),
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  title: {
    textAlign: 'center',
  },
  titleMasked: {
    fontFamily: FONTS.syncopateBold,
    fontSize: responsiveFontSize(30),
    textAlign: 'center',
  },
  subtitle: {
    fontSize: responsiveFontSize(16),
    textAlign: 'center',
  },
  gradientBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 10,
    marginTop: verticalScale(25),
  },
});
