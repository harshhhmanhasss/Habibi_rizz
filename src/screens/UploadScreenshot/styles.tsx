import { Platform, StyleSheet } from 'react-native';
import FONTS from '../../assets/fonts';
import COLORS from '../../utils/Colors';
import {
  horizontalScale,
  hp,
  isTablet,
  responsiveFontSize,
  verticalScale,
  wp,
} from '../../utils/Metrics';

const styles = StyleSheet.create({
  appBackground: {
    flex: 1,
    // backgroundColor: COLORS.black,
    backgroundColor: '#362442',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(15),
    gap: verticalScale(20),
    marginTop: Platform.OS === 'ios' ? verticalScale(10) : verticalScale(20),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: verticalScale(20),
  },
  header1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: verticalScale(20),
  },

  appLogo: {
    width: horizontalScale(83),
    height: verticalScale(47),
    resizeMode: 'contain',
  },
  chatContainer: {
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  chatImage: {
    width: isTablet ? horizontalScale(130) : horizontalScale(178),
    height: verticalScale(388),
    borderRadius: 20,
  },
  heart: {
    position: 'absolute',
    resizeMode: 'cover',
    top: isTablet ? -20 : -20,
    left: isTablet ? 70 : 45,
    transform: [{ rotateY: '180deg' }],
  },
  heart2: {
    position: 'absolute',
    top: isTablet ? 145 : 145,
    right: isTablet ? 30 : 10,
  },
  heart3: {
    position: 'absolute',
    left: isTablet ? 40 : 20,
    bottom: isTablet ? 70 : 70,
    transform: [{ rotateY: '180deg' }],
  },
  heartIcon: {
    width: isTablet ? horizontalScale(50) : horizontalScale(39),
    height: isTablet ? verticalScale(45) : verticalScale(31),
  },
  heartIcon1: {
    width: isTablet ? horizontalScale(80) : horizontalScale(69),
    height: isTablet ? verticalScale(70) : verticalScale(63),
  },
  heartIcon2: {
    width: isTablet ? horizontalScale(75) : horizontalScale(62),
    height: isTablet ? verticalScale(65) : verticalScale(56),
  },
  loader: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 10,
    borderColor: '#d81b60',
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
  ellipseLarge: {
    width: '90%',
    height: 43,
    resizeMode: 'contain',
    alignSelf: 'center',
  },
  cookingUpText: {
    textAlign: 'center',
    marginTop: verticalScale(10),
  },
  imageWrapper: {
    alignItems: 'center',
    // gap: verticalScale(10),
  },
  shrinkableImage: {
    width: undefined,
    aspectRatio: 0.45,
    borderRadius: 10,
  },
  ellipseSmall: {
    width: '45%',
    height: undefined,
    aspectRatio: 5,
    resizeMode: 'contain',
    alignSelf: 'center',
    flexShrink: 1,
  },
  gradientWrapper: {
    marginBottom: verticalScale(10),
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // paddingBottom: verticalScale(150),
    // maxHeight: verticalScale(300),
  },
  bottomButtonsWrapper: {
    position: 'absolute',
    bottom: 25,
    gap: verticalScale(10),
    width: '100%',
  },
  primaryBtnGradient: {
    width: '100%',
    alignSelf: 'center',
    borderRadius: 100,
  },
  newScreenshotBtn: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: horizontalScale(10),
    alignSelf: 'center',
  },
  newScreenshotText: {
    fontFamily: FONTS.syncopateBold,
    fontSize: responsiveFontSize(14),
    textAlign: 'center',
  },
  headerLeftSpace: {
    width: wp(11),
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  imageWrapper1: {
    width: wp(100),
    height: hp(80),
    borderRadius: 20,
    gap: verticalScale(10),
    alignItems: 'center',
  },

  image: {
    width: wp(95),
    height: hp(80),
    borderRadius: 20,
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
  },
});

export default styles;
