import { Image, StyleSheet, View, TouchableOpacity } from 'react-native';
import CustomMaskedText from '../../components/CustomMaskedText';
import { CustomText } from '../../components/CustomText';
import COLORS from '../../utils/Colors';
import FONTS from '../../assets/fonts';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../utils/Metrics';
import IMAGES from '../../assets/Images';
import CustomIcon from '../../components/CustomIcon';
import ICONS from '../../assets/Icons';
import { useAppSelector } from '../../redux/store';

const LanguageModeChooser = ({
  selected,
  setSelected,
}: {
  selected: string | null;
  setSelected: (value: string) => void;
}) => {
  const { appLanguage } = useAppSelector((state: any) => state.preferences);

  return (
    <View>
      {/* Step Title */}
      <View style={styles.textWrapper}>
        <View style={{ alignItems: 'center' }}>
          <CustomText
            fontFamily="syncopateBold"
            fontSize={appLanguage === 'ar' ? 28 : 30}
            style={styles.title}
          >
            Onboarding.Choose
          </CustomText>
          <CustomMaskedText
            text="Onboarding.YourLanguage"
            colors={[COLORS.white, COLORS.lightPink]}
            textStyle={[
              styles.titleMasked,
              {
                fontSize:
                  appLanguage === 'ar'
                    ? responsiveFontSize(28)
                    : responsiveFontSize(30),
              },
            ]}
            start={{ x: 1.5, y: 0 }}
            end={{ x: 1.5, y: 0.5 }}
          />
        </View>
        <CustomMaskedText
          text="Onboarding.LanguageSelection"
          colors={[COLORS.white, COLORS.lightPink]}
          textStyle={[
            styles.chatSubTitle,
            {
              fontSize:
                appLanguage === 'ar'
                  ? responsiveFontSize(14)
                  : responsiveFontSize(16),
            },
          ]}
        />
      </View>
      <View
        style={{
          marginTop: verticalScale(20),
        }}
      >
        {/* English Chat */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setSelected('en')}
          style={[styles.chatBlock, selected === 'en' && styles.selectedBlock]}
        >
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
          <CustomMaskedText
            text="Onboarding.“Habibti”"
            colors={[COLORS.white, COLORS.lightPink]}
            textStyle={[
              styles.chatSubTitle,
              {
                fontSize:
                  appLanguage === 'ar'
                    ? responsiveFontSize(14)
                    : responsiveFontSize(16),
              },
            ]}
          />
        </TouchableOpacity>

        {/* Arabizi Chat */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setSelected('arbz')}
          style={[
            styles.chatBlockWithFlags,
            selected === 'arbz' && styles.selectedBlock,
          ]}
        >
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
            text="Onboarding.ArabiziLang"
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
          <CustomMaskedText
            text="Onboarding.“3omri”"
            colors={[COLORS.white, COLORS.lightPink]}
            textStyle={styles.chatSubTitle}
          />
        </TouchableOpacity>

        {/* Arabic Chat */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setSelected('ar')}
          style={[styles.chatBlock, selected === 'ar' && styles.selectedBlock]}
        >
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
          <CustomMaskedText
            text="“حياتي”"
            colors={[COLORS.white, COLORS.lightPink]}
            textStyle={[
              styles.chatSubTitle,
              {
                fontSize:
                  appLanguage === 'ar'
                    ? responsiveFontSize(14)
                    : responsiveFontSize(16),
              },
            ]}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LanguageModeChooser;

const styles = StyleSheet.create({
  textWrapper: {
    paddingHorizontal: horizontalScale(20),
    alignItems: 'center',
    marginTop: verticalScale(30),
    gap: verticalScale(5),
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
  chatBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: verticalScale(10),
    borderWidth: 1,
    borderColor: COLORS.fadePurple,
    marginHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(20),
    borderRadius: 16,
    overflow: 'hidden',
  },
  chatBlockWithFlags: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: verticalScale(10),
    borderWidth: 1,
    borderColor: COLORS.fadePurple,
    marginHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(20),
    marginVertical: verticalScale(10),
    borderRadius: 16,
    overflow: 'hidden',
  },
  flagsRow: {
    flexDirection: 'row',
    gap: horizontalScale(7),
    alignItems: 'center',
    justifyContent: 'center',
  },
  flag: {
    width: 26,
    height: 26,
  },
  smallFlag: {
    width: 26,
    height: 26,
  },
  chatTitle: {
    fontFamily: FONTS.bold,
    fontSize: responsiveFontSize(24),
  },
  chatSubTitle: {
    fontFamily: FONTS.medium,
    fontSize: responsiveFontSize(16),
  },
  selectedBlock: {
    // backgroundColor: '#500083',
    // borderColor: COLORS.fadePurple,
    backgroundColor: '#ffffff25',
    borderColor: COLORS.white,
  },
});
