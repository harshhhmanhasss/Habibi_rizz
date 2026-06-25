import React from 'react';
import { StyleSheet, View, TouchableOpacity, Platform } from 'react-native';
import CustomMaskedText from '../../components/CustomMaskedText';
import { CustomText } from '../../components/CustomText';
import COLORS from '../../utils/Colors';
import FONTS from '../../assets/fonts';
import {
  horizontalScale,
  responsiveFontSize,
  verticalScale,
} from '../../utils/Metrics';

interface Props {
  selected: boolean;
  setSelected: (value: boolean) => void;
}

const GenzSelection: React.FC<Props> = ({ selected, setSelected }) => {
  const options = [
    {
      id: 'normal',
      title: 'Onboarding.Normal',
      subtitle: 'Onboarding.ClassicSubText',
    },
    {
      id: 'genz',
      title: 'Onboarding.Genz',
      subtitle: 'Onboarding.GenzSubTitle',
    },
  ];

  return (
    <View>
      {/* Header Section */}
      <View style={styles.headerContainer}>
        <View style={{ alignItems: 'center' }}>
          <CustomText
            fontFamily="syncopateBold"
            fontSize={Platform.OS === 'ios' ? 30 : 29}
            style={styles.title}
          >
            Onboarding.Choose
          </CustomText>
          <CustomMaskedText
            text="Onboarding.TextingStyle"
            colors={[COLORS.white, COLORS.lightPink]}
            textStyle={styles.titleMasked}
            start={{ x: 1.5, y: 0 }}
            end={{ x: 1.5, y: 0.5 }}
          />
        </View>

        <CustomMaskedText
          text="Onboarding.ChangeSettings"
          colors={[COLORS.white, COLORS.lightPink]}
          textStyle={styles.subtitle}
        />
      </View>

      {/* Selection Options */}
      <View style={styles.optionContainer}>
        {options.map(option => {
          const isSelected =
            (option.id === 'genz' && selected === true) ||
            (option.id === 'normal' && selected === false);

          return (
            <TouchableOpacity
              key={option.id}
              activeOpacity={0.9}
              onPress={() => {
                const isGenz = option.id === 'genz';
                setSelected(isGenz);
              }}
              style={[styles.optionBlock, isSelected && styles.selectedBlock]}
            >
              <CustomMaskedText
                text={option.title}
                colors={[COLORS.white, COLORS.lightPink]}
                textStyle={styles.optionTitle}
              />
              <CustomMaskedText
                text={option.subtitle}
                colors={[COLORS.white, COLORS.lightPink]}
                textStyle={styles.optionSubtitle}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default GenzSelection;

const styles = StyleSheet.create({
  headerContainer: {
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
    marginTop: verticalScale(30),
    gap: verticalScale(5),
  },
  title: {
    textAlign: 'center',
  },
  titleMasked: {
    fontFamily: FONTS.syncopateBold,
    fontSize:
      Platform.OS === 'ios' ? responsiveFontSize(30) : responsiveFontSize(29),
    textAlign: 'center',
  },
  subtitle: {
    fontSize: responsiveFontSize(16),
    textAlign: 'center',
  },
  optionContainer: {
    marginTop: verticalScale(25),
    gap: verticalScale(15),
  },
  optionBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: verticalScale(10),
    borderWidth: 1,
    borderColor: COLORS.fadePurple,
    marginHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(28),
    borderRadius: 16,
    overflow: 'hidden',
  },
  selectedBlock: {
    backgroundColor: '#ffffff25',
    borderColor: COLORS.white,
  },
  optionTitle: {
    fontFamily: FONTS.bold,
    fontSize: responsiveFontSize(24),
  },
  optionSubtitle: {
    fontFamily: FONTS.medium,
    fontSize: responsiveFontSize(16),
  },
});
