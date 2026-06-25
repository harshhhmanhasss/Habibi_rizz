import { StyleSheet } from 'react-native';
import { hp, wp } from '../../utils/Metrics';
import COLORS from '../../utils/Colors';

const styles = StyleSheet.create({
  appBackground: {
    flex: 1,
    backgroundColor: COLORS.black,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    height: hp(32),
    width: wp(32),
    resizeMode: 'contain',
    alignSelf: 'center',
  },
});

export default styles;
