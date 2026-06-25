import { Platform, StyleSheet } from 'react-native';
import COLORS from '../../utils/Colors';
import {
  horizontalScale,
  isTablet,
  verticalScale,
  wp,
} from '../../utils/Metrics';

const styles = StyleSheet.create({
  appBackground: {
    flex: 1,
    backgroundColor: '#362442',
    // backgroundColor: COLORS.black,
  },
  safeArea: {
    flex: 1,
    paddingVertical: verticalScale(15),
    justifyContent: 'space-between',
  },
  appLogo: {
    width: horizontalScale(83),
    height: verticalScale(47),
    resizeMode: 'contain',
    alignSelf: 'center',
  },
  shadowContainer: {
    marginBottom: verticalScale(15),
    borderRadius: 18,
    shadowColor: COLORS.pink,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 5,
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
  selectedBorder: {
    borderWidth: 3,
    borderColor: COLORS.white,
    shadowOpacity: 1,
    elevation: 8,
  },
  cardWrapper: {
    width: Platform.OS === 'ios' ? horizontalScale(171) : horizontalScale(172),
    height: isTablet
      ? Platform.OS === 'ios'
        ? verticalScale(240)
        : verticalScale(240)
      : Platform.OS === 'ios'
      ? verticalScale(220)
      : verticalScale(210),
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

export default styles;
