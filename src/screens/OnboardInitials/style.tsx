import { Platform, StyleSheet } from 'react-native';
import { horizontalScale, hp, verticalScale, wp } from '../../utils/Metrics';
import COLORS from '../../utils/Colors';

const styles = StyleSheet.create({
  appBackground: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  container: {
    flex: 1,
    paddingVertical:
      Platform.OS === 'ios' ? verticalScale(5) : verticalScale(15),
  },
  appLogo: {
    width: wp(22),
    height: hp(6),
    resizeMode: 'contain',
    flex: 1,
  },
  mainWrapper: {
    flex: 1,
  },
  rizzReplies: {
    height: hp(80),
    resizeMode: 'contain',
    width: wp(95),
    alignSelf: 'center',
  },
  textBackground: {
    width: wp(90),
    alignSelf: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    paddingVertical: verticalScale(50),
    position: 'absolute',
    bottom: -25,
    justifyContent: 'center',
  },
  chatContainer: {
    paddingHorizontal: horizontalScale(20),
    textAlign: 'center',
    marginBottom: verticalScale(5),
  },

  textWrapper: {
    paddingHorizontal: wp(5),
    marginBottom: hp(4), // Increased margin for more space below text
  },
  paginationWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: wp(1.5),
    paddingHorizontal: wp(5),
    width: wp(100),
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  activeDot: {
    width: wp(2),
    height: wp(2),
    backgroundColor: COLORS.white,
    borderRadius: wp(2),
  },
  inactiveDot: {
    width: wp(2),
    height: wp(2),
    backgroundColor: COLORS.voilet,
    borderRadius: wp(2),
  },
  getStartedButton: {
    marginHorizontal: horizontalScale(20),
    marginTop: hp(2), // Add margin above button for spacing
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
  },
  rizzRepliesImg: {
    height: hp(10),
    width: wp(28),
    alignSelf: 'flex-end',
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? hp(-8) : hp(-8),
    right: Platform.OS === 'ios' ? wp(11) : wp(9),
    resizeMode: 'contain',
  },
  langBox: {
    backgroundColor: COLORS.modalSelected,
    borderWidth: 1,
    borderColor: COLORS.linearVoilet,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: 6,
    borderRadius: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    paddingTop: Platform.OS === 'ios' ? verticalScale(0) : verticalScale(15),
  },
  headerSpacer: {
    flex: 1,
  },
  langSelectorContainer: {
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: wp(1.5),
    flex: 1,
  },
  langToggleButton: {
    height: 34,
    width: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  langFlagImage: {
    height: 26,
    width: 26,
    borderRadius: 50,
  },
  langDropdown: {
    position: 'absolute',
    top: verticalScale(40),
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: verticalScale(10),
    borderRadius: 12,
    gap: verticalScale(8),
    alignItems: 'center',
    zIndex: 100,
    elevation: 100,
  },
  langDropdownFlagImage: {
    height: 24,
    width: 24,
    borderRadius: 50,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  slideContentContainer: {
    alignItems: 'center',
  },
  paginationMarginTop: {},
});

export default styles;
