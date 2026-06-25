import {
  Image,
  ImageBackground,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import React from 'react';
import CustomMaskedText from '../../components/CustomMaskedText';
import { CustomText } from '../../components/CustomText';
import COLORS from '../../utils/Colors';
import FONTS from '../../assets/fonts';
import {
  horizontalScale,
  isTablet,
  responsiveFontSize,
  verticalScale,
  wp,
} from '../../utils/Metrics';
import IMAGES from '../../assets/Images';
import CustomIcon from '../../components/CustomIcon';
import ICONS from '../../assets/Icons';
import { useAppSelector } from '../../redux/store';

const OnboardLanguageSelection = () => {
  const { appLanguage } = useAppSelector((state: any) => state.preferences);

  return (
    <ScrollView
      bounces={false}
      showsVerticalScrollIndicator={false}
      style={{
        flex: 1,
      }}
    >
      {/* Step Title */}
      <View style={styles.textWrapper}>
        <CustomText
          fontFamily="syncopateBold"
          fontSize={appLanguage === 'ar' ? 28 : 32}
          style={styles.title}
        >
          Onboarding.RizzLanguage
        </CustomText>
        <CustomMaskedText
          text="Onboarding.LANGUAGE"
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

      {/* English Chat */}
      <View style={styles.chatBlock}>
        <Image
          source={IMAGES.USFlag}
          style={styles.flag}
          resizeMode="contain"
        />
        <CustomMaskedText
          text="Onboarding.English"
          colors={[COLORS.white, COLORS.lightPink]}
          textStyle={[
            styles.chatTitle,
            {
              fontSize:
                appLanguage === 'ar'
                  ? responsiveFontSize(20)
                  : responsiveFontSize(24),
            },
          ]}
        />

        <Image
          source={IMAGES.OnboardText1}
          resizeMode={isTablet ? 'stretch' : 'contain'}
          style={{
            height: isTablet ? verticalScale(90) : verticalScale(83),
            width: '100%',
          }}
        />
      </View>

      {/* Arabizi Chat */}
      <View style={styles.chatBlock}>
        <View style={styles.flagsRow}>
          <Image
            source={IMAGES.UAEImage}
            style={styles.smallFlag}
            resizeMode="contain"
          />
          {/* <CustomIcon Icon={ICONS.InfinityCross} height={13} width={18} /> */}
          <CustomIcon Icon={ICONS.plusIcon} height={13} width={18} />
          <Image
            source={IMAGES.USFlag}
            style={styles.smallFlag}
            resizeMode="contain"
          />
        </View>
        <CustomMaskedText
          text="Onboarding.Arabizi"
          colors={[COLORS.white, COLORS.lightPink]}
          textStyle={[
            styles.chatTitle,
            {
              fontSize:
                appLanguage === 'ar'
                  ? responsiveFontSize(20)
                  : responsiveFontSize(24),
            },
          ]}
        />

        <Image
          source={IMAGES.OnboardText2}
          resizeMode={isTablet ? 'stretch' : 'contain'}
          style={{
            height: isTablet ? verticalScale(90) : verticalScale(83),
            width: '100%',
          }}
        />
      </View>

      {/* Arabic Chat */}
      <View style={[styles.chatBlock,{borderBottomWidth:0}]}>
        <Image
          source={IMAGES.UAEImage}
          style={styles.flag}
          resizeMode="contain"
        />
        <CustomMaskedText
          text="Onboarding.Arabic"
          colors={[COLORS.white, COLORS.lightPink]}
          textStyle={[
            styles.chatTitle,
            {
              fontSize:
                appLanguage === 'ar'
                  ? responsiveFontSize(20)
                  : responsiveFontSize(24),
            },
          ]}
        />
        <Image
          source={IMAGES.OnboardText3}
          resizeMode={isTablet ? 'stretch' : 'contain'}
          style={{
            height: isTablet ? verticalScale(90) : verticalScale(83),
            width: '100%',
          }}
        />
      </View>
    </ScrollView>
  );
};

export default OnboardLanguageSelection;

const styles = StyleSheet.create({
  textWrapper: {
    paddingHorizontal: horizontalScale(20),
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  title: {
    textAlign: 'center',
  },
  titleMasked: {
    fontFamily: FONTS.syncopateBold,
    fontSize: responsiveFontSize(32),
  },
  chatBlock: {
    alignItems: 'center',
    gap: isTablet ? verticalScale(8) : verticalScale(5),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.fadePurple,
    marginHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(15),
  },
  chatBlockWithFlags: {
    alignItems: 'center',
    gap: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.fadePurple,
    marginHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(10),
  },
  flagsRow: {
    flexDirection: 'row',
    gap: horizontalScale(7),
    alignItems: 'center',
  },
  flag: {
    width: 24,
    height: 24,
  },
  smallFlag: {
    width: 24,
    height: 24,
  },
  chatTitle: {
    fontFamily: FONTS.bold,
    fontSize: responsiveFontSize(24),
  },
  textBackground: {
    height: Platform.OS === 'ios' ? verticalScale(90) : verticalScale(100),
    width: wp(100),
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatText: {
    paddingHorizontal: horizontalScale(40),
  },
});
