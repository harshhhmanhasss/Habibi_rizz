import { Platform, StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/Metrics';
import COLORS from '../../utils/Colors';

const styles = StyleSheet.create({
  appBackground: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: verticalScale(10),
  },
  appLogo: {
    width: horizontalScale(83),
    height: verticalScale(47),
    resizeMode: 'contain',
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(20),
  },
  langSelectorContainer: {
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: horizontalScale(5),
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
  container: {
    flex: 1,
    gap: verticalScale(25),
    // marginTop: verticalScale(10),
  },
  cardContainer: {
    borderWidth: 1,
    borderColor: COLORS.linearVoilet,
    borderRadius: 11,
    gap: verticalScale(10),
    padding: horizontalScale(12),
    backgroundColor: COLORS.darkVoilet,
    marginHorizontal: horizontalScale(20),
  },
  badgeWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: horizontalScale(5),
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(12),
    zIndex: 1,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: horizontalScale(10),
    gap: horizontalScale(5),
  },
  gradientBorder: {
    borderRadius: 12,
    height: verticalScale(57),
    justifyContent: 'center',
    alignItems: 'center',
  },
  planInner: {
    borderRadius: 11,
    backgroundColor: COLORS.linearVoilet,
    paddingHorizontal: horizontalScale(14),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '99.3%',
    height: '96.5%',
    gap: horizontalScale(10),
  },
  planContainer: {
    flexDirection: 'row',
    // justifyContent: 'space-between',
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(14),
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
  unselectedPlan: {
    backgroundColor: COLORS.darkVoilet,
    borderColor: COLORS.linearVoilet,
  },
  selectedPlan: {
    borderColor: COLORS.purpleShade,
    backgroundColor: '#402B4F',
  },

  headerContainer: {
    position: 'absolute',
    right: 5,
    top: 10,
  },
  textContainer: {},
  centeredText: {
    textAlign: 'center',
  },
  gradientBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
  },
  plansContainer: {},
  yearlyPlan: {},
  yearlyPlanTextContainer: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    alignItems: 'center',
  },
  footerContainer: {
    gap: verticalScale(10),
    paddingHorizontal: horizontalScale(20),
  },
  primaryButton: {},
  footerText: {
    textAlign: 'center',
    width: '90%',
    alignSelf: 'center',
  },
  loading: {
    marginVertical: verticalScale(10),
  },

  card: {
    width: horizontalScale(275),
    padding: horizontalScale(15),
    backgroundColor: COLORS.darkVoilet,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.linearVoilet,
    alignItems: 'center',
    gap: verticalScale(5),
  },
  starRow: {
    flexDirection: 'row',
    marginBottom: verticalScale(5),
    gap: horizontalScale(5),
  },
  freeTrialContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
    paddingRight: horizontalScale(10),
  },
  mainContainer: {
    flex: 1,
  },
  titleCenteredWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: verticalScale(10),
  },
  rizzTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  reviewsGapContainer: {
    gap: Platform.OS === 'ios' ? verticalScale(15) : verticalScale(10),
  },
  plansGapContainer: {
    gap: verticalScale(15),
    paddingHorizontal: horizontalScale(20),
  },
  dividerLine: {
    borderTopWidth: 1,
    borderColor: COLORS.linearVoilet,
  },
  successContainer: {
    flex: 1,
    paddingHorizontal: horizontalScale(20),
  },
  successCenterContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successTextContainer: {
    marginTop: verticalScale(25),
    gap: verticalScale(10),
  },
  planSelectContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(10),
  },
  planPriceDetailsRow: {
    flexDirection: 'row',
  },
  planDetailsWrapper: {
    marginLeft: horizontalScale(5),
  },
  launcherTextMargin: {},
});

export default styles;
