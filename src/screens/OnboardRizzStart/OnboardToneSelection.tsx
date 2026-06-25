import {
  FlatList,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import { CustomText } from '../../components/CustomText';
import CustomMaskedText from '../../components/CustomMaskedText';
import COLORS from '../../utils/Colors';
import {
  horizontalScale,
  isTablet,
  responsiveFontSize,
  verticalScale,
} from '../../utils/Metrics';
import FONTS from '../../assets/fonts';
import { useAppSelector } from '../../redux/store';
import { femaleCardsData, maleCardsData } from '../../utils/Seeds';
import { t } from 'i18next';
import LinearGradient from 'react-native-linear-gradient';

const OnboardToneSelection = () => {
  const { selectedGender, selectedTrait } = useAppSelector(
    state => state.preferences,
  );
  const { appLanguage } = useAppSelector((state: any) => state.preferences);

  const cardsData = selectedGender === 'MALE' ? maleCardsData : femaleCardsData;

  const renderCard = ({ item }: { item: any; index: number }) => {
    const isSelected = selectedTrait?.value === item.value;

    return (
      <View
        //  onPress={() => {
        //    setSelectedIndex(isSelected ? null : index);
        //    dispatch(setPreferences({ selectedTrait: item }));
        //  }}
        style={styles.cardWrapper}
      >
        <View style={styles.borderWrapper}>
          <Image source={item.image} style={styles.image} resizeMode="cover" />
          <LinearGradient
            colors={['transparent', 'transparent', 'rgba(0,0,0,0.7)']}
            //   <LinearGradient
            //     colors={
            //       isSelected
            //         ? ['transparent', 'transparent', 'rgba(0,0,0,0.7)']
            //         : ['transparent', 'rgba(0,0,0,0.55)']
            //     }
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.textContainer}>
            <CustomText
              fontFamily="syncopateBold"
              fontSize={Platform.OS === 'ios' ? 14 : 14}
              color={COLORS.white}
            >
              {t(item.label).toUpperCase()}
            </CustomText>

            <CustomText
              fontFamily="regular"
              fontSize={13}
              color={'rgb(242,233,237)'}
              numberOfLines={2}
              ellipsizeMode="tail"
              style={{
                width: '98%',
                letterSpacing: 0.5,
                marginTop: verticalScale(1),
              }}
            >
              {item.subtitle}
            </CustomText>
          </View>

          {isSelected && <View style={styles.selectedBorderOverlay} />}
          {!isSelected && <View style={styles.overlay} />}
        </View>
      </View>
    );
  };
  return (
    <>
      {/* Title Section */}
      <View style={styles.textWrapper}>
        <View>
          <CustomText
            fontFamily="syncopateBold"
            fontSize={appLanguage === 'ar' ? 28 : 32}
            style={styles.title}
          >
            Onboarding.EveryRizz
          </CustomText>
          <CustomMaskedText
            text="Onboarding.Tone"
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
          text="Onboarding.GoFromConservation"
          colors={[COLORS.white, COLORS.lightPink]}
          textStyle={styles.subtitle}
        />
      </View>
      <View
        style={{
          justifyContent: 'center',
          paddingVertical: verticalScale(10),
          marginTop: verticalScale(5),
        }}
      >
        <FlatList
          data={cardsData}
          renderItem={renderCard}
          bounces={false}
          showsVerticalScrollIndicator={false}
          // keyExtractor={(_, index) => index.toString()}
          keyExtractor={item => item.value}
          numColumns={2}
          columnWrapperStyle={{
            justifyContent: 'center',
            gap: horizontalScale(10),
          }}
          contentContainerStyle={{
            gap: 10,
          }}
        />
      </View>
    </>
  );
};

export default OnboardToneSelection;

const styles = StyleSheet.create({
  textWrapper: {
    paddingHorizontal: horizontalScale(20),
    gap: verticalScale(5),
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  title: {
    textAlign: 'center',
  },
  titleMasked: {
    fontFamily: FONTS.syncopateBold,
    fontSize:
      Platform.OS === 'ios' ? responsiveFontSize(32) : responsiveFontSize(34),
    textAlign: 'center',
  },
  subtitle: {
    fontSize: responsiveFontSize(16),
    textAlign: 'center',
  },
  cardWrapper: {
    width: Platform.OS === 'ios' ? horizontalScale(171) : horizontalScale(175),
    height: isTablet
      ? Platform.OS === 'ios'
        ? verticalScale(250)
        : verticalScale(220)
      : Platform.OS === 'ios'
      ? verticalScale(220)
      : verticalScale(220),
    borderRadius: 18,
  },
  overlay: {
    height: '100%',
    width: '100%',
    position: 'absolute',
    // backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 18,
  },
  borderWrapper: {
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  image: {
    height: '100%',
    width: '100%',
    borderRadius: 15,
  },
  textContainer: {
    position: 'absolute',
    bottom: 12,
    left: Platform.OS === 'ios' ? 8 : 8,
    right: Platform.OS === 'ios' ? 8 : 8,
    zIndex: 1,
  },
  selectedBorderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 18,
  },
});
