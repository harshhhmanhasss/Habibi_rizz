import { StyleSheet } from 'react-native';
import COLORS from '../../utils/Colors';
import {
  horizontalScale,
  hp,
  responsiveFontSize,
  verticalScale,
  wp,
} from '../../utils/Metrics';
import FONTS from '../../assets/fonts';

export default StyleSheet.create({
  appBackground: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: verticalScale(20),
    paddingHorizontal: horizontalScale(20),
  },
  container: {
    flex: 1,
    gap: verticalScale(20),
  },

  appLogo: {
    width: horizontalScale(80),
    height: verticalScale(45),
    resizeMode: 'contain',
    alignSelf: 'center',
    marginBottom: verticalScale(10),
  },
  preferencesContainer: {
    borderWidth: 1,
    borderColor: COLORS.linearVoilet,
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(20),
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
    justifyContent: 'space-between',
  },
  inputContainer: {
    borderRadius: 10,
  },
  dropdownWrapper: { gap: verticalScale(10) },
  dropdown: {
    paddingHorizontal: horizontalScale(15),
    paddingVertical: verticalScale(15),
    borderWidth: 1,
    borderColor: COLORS.linearVoilet,
    borderRadius: 10,
    backgroundColor: COLORS.darkVoilet,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: {
    flex: 1,
    gap: verticalScale(3),
  },
    textInput1: {
    borderWidth: 1,
    borderColor: COLORS.borderColor,
    borderRadius: 12,
    color: COLORS.white,
    fontFamily: FONTS.regular,
    fontSize: 16,
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
    }
});
