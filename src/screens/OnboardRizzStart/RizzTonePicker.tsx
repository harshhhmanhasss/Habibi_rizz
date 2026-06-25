import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from 'i18next';
import { femaleCardsData, maleCardsData } from '../../utils/Seeds';
import { useAppSelector } from '../../redux/store';

interface RizzTonePickerProps {
  selectedTone: any;
  setSelectedTone: (tone: any) => void;
}

const RizzTonePicker = ({
  selectedTone,
  setSelectedTone,
}: RizzTonePickerProps) => {
  const insets = useSafeAreaInsets();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const { selectedGender } = useAppSelector(state => state.preferences);
  const cardsData = selectedGender === 'MALE' ? maleCardsData : femaleCardsData;

  const renderCard = ({ item, index }: { item: any; index: number }) => {
    const isSelected = selectedTone?.value === item.value;

    const handleSelect = () => {
      if (isSelected) {
        setSelectedIndex(null);
        setSelectedTone(null);
      } else {
        setSelectedIndex(index);
        setSelectedTone(item);
      }
    };

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handleSelect}
        style={styles.cardWrapper}
      >
        <View style={styles.borderWrapper}>
          <Image source={item.image} style={styles.image} resizeMode="cover" />
          <LinearGradient
            colors={
              isSelected
                ? ['transparent', 'transparent', 'rgba(0,0,0,0.7)']
                : ['transparent', 'rgba(0,0,0,0.55)']
            }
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
      </TouchableOpacity>
    );
  };

  return (
    <>
      {/* Title Section */}
      <View style={styles.textWrapper}>
        <View style={{ alignItems: 'center' }}>
          <CustomText
            fontFamily="syncopateBold"
            fontSize={Platform.OS === 'ios' ? 30 : 29}
            style={styles.title}
          >
            Onboarding.Choose
          </CustomText>
          <CustomMaskedText
            text="Onboarding.RizzTone"
            colors={[COLORS.white, COLORS.lightPink]}
            textStyle={styles.titleMasked}
            start={{ x: 1.5, y: 0 }}
            end={{ x: 1.5, y: 0.5 }}
          />
        </View>
        <CustomMaskedText
          text="Onboarding.LanguageSelection"
          // text="Onboarding.0to100"
          colors={[COLORS.white, COLORS.lightPink]}
          textStyle={styles.subtitle}
        />
      </View>

      {/* FlatList Cards */}
      <View
        style={{
          justifyContent: 'center',
          marginTop: verticalScale(20),
        }}
      >
        <FlatList
          data={cardsData}
          renderItem={renderCard}
          bounces={false}
          showsVerticalScrollIndicator={false}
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

export default RizzTonePicker;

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
      Platform.OS === 'ios' ? responsiveFontSize(30) : responsiveFontSize(29),
  },
  subtitle: {
    fontSize: responsiveFontSize(16),
    textAlign: 'center',
  },
  cardWrapper: {
    width: Platform.OS === 'ios' ? horizontalScale(171) : horizontalScale(172),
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
    borderRadius: 18,
  },
  borderWrapper: {
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    height: '100%',
    width: '100%',
    borderRadius: 15,
  },
  textContainer: {
    position: 'absolute',
    bottom: 12,
    left: Platform.OS === 'ios' ? 10 : 8,
    right: Platform.OS === 'ios' ? 8 : 8,
    zIndex: 1,
  },
  selectedBorderOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 3,
    borderColor: COLORS.white,
    borderRadius: 18,
  },
});
