import { StyleSheet } from 'react-native';
import COLORS from '../../utils/Colors';
import { horizontalScale, hp, responsiveFontSize, verticalScale, wp } from '../../utils/Metrics';
import FONTS from '../../assets/fonts';

export default StyleSheet.create({
  appBackground: {
    flex: 1,
    backgroundColor: '#362442',
    // backgroundColor: COLORS.black,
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

  textContainer: {
    alignItems: 'center',
    gap: verticalScale(20),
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: verticalScale(12),
    paddingHorizontal: horizontalScale(20),
  },
  backButton: {
    backgroundColor: COLORS.darkPurple,
    paddingVertical: verticalScale(15),
    paddingHorizontal: horizontalScale(25),
  },
  startButton: {
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(25),
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderContainer: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(20),
    gap: verticalScale(15),
  },
  textInput: {
    padding: verticalScale(15),
    borderWidth: 1,
    borderColor: '#B0B0B0',
    borderRadius: 12,
    color: COLORS.white,
    fontFamily: FONTS.regular,
    fontSize: responsiveFontSize(16),
    letterSpacing: 0.5,
    backgroundColor: COLORS.darkVoilet,
    marginTop: verticalScale(10),
  },
  wrapper: {
    alignItems: 'center',
  },

  InnerContainer: {
    height: verticalScale(48),
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: '#E7CEF4',
    flexDirection: 'row',
    padding: 2,
    overflow: 'hidden',
  },

  tab: {
    flex: 1,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  activeTab: {
    backgroundColor: 'transparent',
  },

  gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 40,
    alignItems: 'center',
  },

  text: {
    fontSize: responsiveFontSize(14),
    fontFamily: FONTS.syncopateBold,
    zIndex: 2,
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
});
