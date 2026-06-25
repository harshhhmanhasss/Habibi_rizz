import {
  StyleSheet,
  View,
  TouchableOpacity,
  Platform,
  FlatList,
} from 'react-native';
import { CustomText } from '../../components/CustomText';
import CustomMaskedText from '../../components/CustomMaskedText';
import COLORS from '../../utils/Colors';
import FONTS from '../../assets/fonts';
import {
  horizontalScale,
  hp,
  responsiveFontSize,
  verticalScale,
} from '../../utils/Metrics';
import LinearGradient from 'react-native-linear-gradient';

const DialectPreferences = ({
  selected,
  setSelected,
}: {
  selected: string | null;
  setSelected: (value: string) => void;
}) => {
  const { arabicDialects } = require('../../utils/Seeds');

  const emojis = [
    '🇱🇧',
    '🇵🇸',
    '🇪🇬',
    '🇲🇦',
    '🇩🇿',
    '🇸🇾',
    '🇮🇶',
    '🇯🇴',
    '🇸🇩',
    '🇾🇪',
    '🇹🇳',
    '🇸🇦',
    '🇦🇪',
    '🇰🇼',
    '🇶🇦',
    '🇧🇭',
    '🇴🇲',
    '🇱🇾',
  ];

  const dialects = arabicDialects
    .slice(0, emojis.length)
    .map((d: any, i: number) => ({
      id: d.id,
      name: d.label,
      value: d.value,
      label: emojis[i],
    }));

  return (
    <View>
      {/* Title Section */}
      <View style={styles.textWrapper}>
        <View style={{ alignItems: 'center' }}>
          <CustomText
            fontFamily="syncopateBold"
            fontSize={Platform.OS === 'ios' ? 30 : 29}
            style={styles.title}
          >
            Onboarding.SetDialect
          </CustomText>
          <CustomMaskedText
            text="Onboarding.DIALECT"
            colors={[COLORS.white, COLORS.lightPink]}
            textStyle={styles.titleMasked}
            start={{ x: 1.5, y: 0 }}
            end={{ x: 1.5, y: 0.5 }}
          />
        </View>
        <CustomMaskedText
          // text="Onboarding.SweetTalk"
          text="Onboarding.LanguageSelection"
          colors={[COLORS.white, COLORS.lightPink]}
          textStyle={styles.subtitle}
        />
      </View>

      <View style={{ position: 'relative' }}>
        {/* Dialects List */}
        <FlatList
          data={dialects}
          bounces={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            gap: verticalScale(10),
            paddingBottom: verticalScale(80),
            paddingHorizontal: horizontalScale(20),
          }}
          style={styles.dialectsContainer}
          keyExtractor={(item: any) => item.id.toString()}
          renderItem={({ item }: any) => {
            const isSelected = selected === item.value;

            return (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setSelected(item.value)}
                style={[
                  styles.dialectRow,
                  {
                    backgroundColor: isSelected ? '#ffffff25' : undefined,
                    borderColor: isSelected ? COLORS.white : COLORS.fadePurple,
                  },
                ]}
              >
                <CustomText style={styles.dialectText}>{item.name}</CustomText>
                <CustomText style={styles.dialectText}>{item.label}</CustomText>
              </TouchableOpacity>
            );
          }}
        />
        {/* Bottom Fade Overlay */}
        <LinearGradient
          colors={['#21162900', '#211629']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 0.7 }}
          style={{
            position: 'absolute',
            bottom: -5,
            left: 0,
            right: 0,
            height: verticalScale(80),
            zIndex: 1,
          }}
        />
      </View>
    </View>
  );
};

export default DialectPreferences;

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
  dialectsContainer: {
    marginTop: verticalScale(20),
    gap: verticalScale(10),
    height: hp(55),
  },
  dialectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(15),
    paddingHorizontal: horizontalScale(15),
    borderWidth: 1,
    borderRadius: 16,
    justifyContent: 'space-between',
  },
  dialectText: {
    fontFamily: FONTS.bold,
    fontSize: responsiveFontSize(16),
  },
  dialectImageLarge: {
    width: horizontalScale(120),
    height: verticalScale(20),
  },
  dialectImageLarge1: {
    width: horizontalScale(140),
    height: verticalScale(20),
  },
  dialectImageSmall: {
    width: horizontalScale(20),
    height: verticalScale(20),
  },
  dialectImageMedium: {
    width: horizontalScale(90),
    height: verticalScale(20),
  },
});
