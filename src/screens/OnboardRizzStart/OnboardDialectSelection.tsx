import { Image, Platform, ScrollView, StyleSheet, View } from 'react-native';
import React from 'react';
import { CustomText } from '../../components/CustomText';
import CustomMaskedText from '../../components/CustomMaskedText';
import COLORS from '../../utils/Colors';
import FONTS from '../../assets/fonts';
import {
  horizontalScale,
  hp,
  isTablet,
  responsiveFontSize,
  verticalScale,
  wp,
} from '../../utils/Metrics';
import IMAGES from '../../assets/Images';
import LinearGradient from 'react-native-linear-gradient';
import { useAppSelector } from '../../redux/store';

const OnboardDialectSelection = () => {
  const { appLanguage } = useAppSelector((state: any) => state.preferences);

  return (
    <View
      style={{
        flex: 1,
        marginBottom: Platform.OS === 'ios' ? verticalScale(20) : 0,
        top: Platform.OS === 'ios' ? 10 : 0,
      }}
    >
      {/* Title Section */}
      <View style={styles.textWrapper}>
        <View style={{ alignItems: 'center' }}>
          <CustomText
            fontFamily="syncopateBold"
            fontSize={appLanguage === 'ar' ? 28 : 32}
            style={styles.title}
          >
            Onboarding.RizzInAll
          </CustomText>
          <CustomMaskedText
            text="Onboarding.DIALECTS"
            colors={[COLORS.white, COLORS.lightPink]}
            textStyle={[
              styles.titleMasked,
              {
                fontSize:
                  appLanguage === 'ar'
                    ? responsiveFontSize(28)
                    : responsiveFontSize(32),
              },
            ]}
            start={{ x: 1.5, y: 0 }}
            end={{ x: 1.5, y: 0.5 }}
          />
        </View>
        <CustomMaskedText
          text="Onboarding.ChooseDialect"
          colors={[COLORS.white, COLORS.lightPink]}
          textStyle={styles.subtitle}
        />
      </View>
      {/* <View> */}
      {/* Dialects List - Optimized and Responsive */}
      <View style={styles.dialectsContainer}>
        {[
          { key: 'Levantine', flags: '🇱🇧 🇸🇾 🇯🇴 🇵🇸' },
          { key: 'NileValley', flags: '🇪🇬 🇸🇩' },
          { key: 'Yemeni', flags: '🇾🇪' },
          { key: 'Gulf', flags: '🇸🇦 🇦🇪 🇶🇦 🇰🇼 🇧🇭 🇴🇲' },
          { key: 'Iraqi', flags: '🇮🇶' },
          { key: 'NorthAfrican', flags: '🇲🇦 🇩🇿 🇹🇳 🇱🇾' },
        ].map(dialect => (
          <View style={styles.dialectRow} key={dialect.key}>
            <View style={styles.dialectTextContainer}>
              <CustomMaskedText
                text={`Onboarding.${dialect.key}`}
                colors={[COLORS.white, COLORS.lightPink]}
                textStyle={[
                  styles.dialectText,
                  {
                    fontSize:
                      appLanguage === 'ar'
                        ? responsiveFontSize(14)
                        : responsiveFontSize(16),
                  },
                ]}
              />
            </View>
            <View style={styles.dialectFlagContainer}>
              <CustomText
                fontFamily="regular"
                fontSize={Platform.OS === 'ios' ? 16 : 14}
                numberOfLines={1}
                allowFontScaling={true}
              >
                {dialect.flags}
              </CustomText>
            </View>
          </View>
        ))}
      </View>

      {/* Red Background Texts */}
      <View
        style={[
          styles.textsWrapper,
          {
            marginVertical:
              appLanguage === 'ar' ? verticalScale(10) : verticalScale(10),
            paddingTop: verticalScale(10),
          },
        ]}
      >
        <View style={[styles.redBox, styles.box1]}>
          <LinearGradient
            colors={[COLORS.white, COLORS.lightPink]}
            style={styles.gradientStyle}
          >
            <CustomText
              fontFamily="regular"
              fontSize={24}
              color={COLORS.linear}
              isTranslate={false}
            >
              كيفيك؟
            </CustomText>
          </LinearGradient>
        </View>
        <View style={[styles.redBox, styles.box2]}>
          <LinearGradient
            colors={[COLORS.white, COLORS.lightPink]}
            style={styles.gradientStyle}
          >
            <CustomText
              fontFamily="regular"
              fontSize={24}
              color={COLORS.linear}
            >
              Onboarding.Labas?
            </CustomText>
          </LinearGradient>
        </View>
        <View style={[styles.redBox, styles.box3]}>
          <LinearGradient
            colors={[COLORS.white, COLORS.lightPink]}
            style={styles.gradientStyle}
          >
            <CustomText
              fontFamily="regular"
              fontSize={24}
              color={COLORS.linear}
            >
              Onboarding.Ezzayik?
            </CustomText>
          </LinearGradient>
        </View>
        <View style={[styles.redBox, styles.box4]}>
          <LinearGradient
            colors={[COLORS.white, COLORS.lightPink]}
            style={styles.gradientStyle}
          >
            <CustomText
              fontFamily="regular"
              fontSize={24}
              color={COLORS.linear}
            >
              Onboarding.Yazain!
            </CustomText>
          </LinearGradient>
        </View>
        <View style={[styles.redBox, styles.box5]}>
          <LinearGradient
            colors={[COLORS.white, COLORS.lightPink]}
            style={styles.gradientStyle1}
          >
            <CustomText
              fontFamily="regular"
              fontSize={24}
              color={COLORS.linear}
              isTranslate={false}
            >
              شو هالجمال؟
            </CustomText>
          </LinearGradient>
        </View>
      </View>
      {/* </View> */}
    </View>
  );
};

export default OnboardDialectSelection;

const styles = StyleSheet.create({
  textWrapper: {
    paddingHorizontal: horizontalScale(20),
    gap: verticalScale(5),
    alignItems: 'center',
    marginTop: verticalScale(20),
  },
  title: {
    textAlign: 'center',
  },
  titleMasked: {
    fontFamily: FONTS.syncopateBold,
    fontSize: responsiveFontSize(32),
  },
  subtitle: {
    fontSize: responsiveFontSize(16),
    textAlign: 'center',
  },
  dialectsContainer: {
    marginTop: verticalScale(20),
    marginHorizontal: horizontalScale(20),
  },
  dialectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Platform.OS === 'ios' ? verticalScale(8) : verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.fadePurple,
  },
  dialectTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  dialectFlagContainer: {
    marginLeft: horizontalScale(10),
    alignItems: 'flex-end',
    justifyContent: 'center',
  },

  dialectText: {
    fontFamily: FONTS.bold,
    fontSize: responsiveFontSize(16),
  },
  // Red Boxes Section
  textsWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  redBox: {
    borderRadius: 25,
    alignItems: 'center',
  },

  // Rotations and Translations
  box1: {
    transform: [
      { rotate: '-25deg' },
      { translateX: isTablet ? -170 : -90 },
      { translateY: isTablet ? -50 : -30 },
    ],
  },
  box2: {
    transform: [
      { rotate: '20deg' },
      { translateX: isTablet ? 60 : 20 },
      { translateY: isTablet ? 20 : 5 },
    ],
  },
  box3: {
    transform: [
      { rotate: '35deg' },
      { translateX: isTablet ? 150 : 70 },
      {
        translateY: isTablet
          ? Platform.OS === 'ios'
            ? -165
            : -165
          : Platform.OS === 'ios'
          ? -110
          : -110,
      },
    ],
  },
  box4: {
    transform: [
      { rotate: '-10deg' },
      { translateX: isTablet ? -150 : -80 },
      { translateY: isTablet ? -30 : -45 },
    ],
  },
  box5: {
    transform: [
      { rotate: isTablet ? '-13deg' : '-20deg' },
      { translateX: isTablet ? 30 : 50 },
      { translateY: isTablet ? 10 : -20 },
    ],
  },
  gradientStyle: {
    borderRadius: 30,
    width: wp(30),
    height: hp(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientStyle1: {
    borderRadius: 30,
    width: wp(50),
    height: hp(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
});
