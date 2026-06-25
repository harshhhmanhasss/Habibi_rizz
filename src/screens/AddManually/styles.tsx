import { StyleSheet } from 'react-native';
import COLORS from '../../utils/Colors';
import { horizontalScale, verticalScale } from '../../utils/Metrics';
import FONTS from '../../assets/fonts';

const styles = StyleSheet.create({
  appBackground: {
    flex: 1,
    backgroundColor: '#362442',
    // backgroundColor: COLORS.black,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(10),
  },
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(15),
    gap: verticalScale(20),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(20),
  },
  logoContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  appLogo: {
    width: horizontalScale(83),
    height: verticalScale(47),
    resizeMode: 'contain',
  },
  inputContainer: {
    borderRadius: 10,
  },
  label: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: verticalScale(5),
  },
  textInput: {
    minHeight: verticalScale(90),
    padding: verticalScale(15),
    borderWidth: 1,
    borderColor: COLORS.borderColor,
    borderRadius: 12,
    color: COLORS.white,
    fontFamily: FONTS.regular,
    fontSize: 16,
    maxHeight: verticalScale(100),
    letterSpacing: 0.5,
  },
  textInput1: {
    minHeight: verticalScale(70),
    padding: verticalScale(15),
    borderWidth: 1,
    borderColor: COLORS.borderColor,
    borderRadius: 12,
    color: COLORS.white,
    fontFamily: FONTS.regular,
    fontSize: 16,
    maxHeight: verticalScale(80),
    letterSpacing: 0.5,
  },
  loaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    backgroundColor: COLORS.darkVoiletShade,
  },
  gradientWrapper: {
    marginTop: verticalScale(10),
    borderRadius: 12,
    // shadowColor: COLORS.lightVoilet,
    // shadowOffset: { width: 0, height: 0 },
    // shadowOpacity: 0.5,
    // shadowRadius: 5,
    // elevation: 5,
  },
  gradientInner: {
    borderWidth: 1,
    borderColor: COLORS.linearVoilet,
    borderRadius: 12,
    paddingVertical: verticalScale(15),
    paddingHorizontal: horizontalScale(15),
    gap: verticalScale(5),
    paddingBottom: verticalScale(150),
    // maxHeight: verticalScale(300),
  },
  // gradientInner: {
  //   flex: 1,
  //   borderWidth: 1,
  //   borderColor: COLORS.linearVoilet,
  //   borderRadius: 12,
  //   paddingVertical: verticalScale(15),
  //   paddingHorizontal: horizontalScale(15),
  //   gap: verticalScale(5),
  //   // paddingBottom: verticalScale(30),
  // },
  cookingLoaderContainer: {
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(20),
    gap: verticalScale(15),
  },
  bottomButtonsWrapper: {
    position: 'absolute',
    bottom: 25,
    gap: verticalScale(10),
    width: '100%',
  },
  primaryBtn: {
    width: '100%',
  },
  primaryBtnGradient: {
    width: '90%',
    alignSelf: 'center',
    borderRadius: 50,
  },
});

export default styles;
