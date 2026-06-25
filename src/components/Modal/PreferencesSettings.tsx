import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  FlatList,
  Image,
  Modal,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import { usePreferencesManager } from '../../hooks/usePreferencesManager';
import i18n from '../../Localization/i18n';
import { useAppSelector } from '../../redux/store';
import { setPreferences } from '../../redux/slices/PreferenceSlice';
import {
  ArabicDialect,
  LanguageOption,
  PersonalityTrait,
  RBSheetRef,
} from '../../Typings/type';
import COLORS from '../../utils/Colors';
import {
  horizontalScale,
  hp,
  isTablet,
  verticalScale,
} from '../../utils/Metrics';
import {
  arabicDialects,
  femaleCardsData,
  languageOptions,
  maleCardsData,
} from '../../utils/Seeds';
import CustomIcon from '../CustomIcon';
import CustomSwitch from '../CustomSwitch';
import { CustomText } from '../CustomText';
import { useDispatch } from 'react-redux';

interface PreferencesSettingsProps {
  hideGender?: boolean;
  updateOnCrossClick?: boolean;
  onCrossClick?: () => void;
}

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

const dialects = arabicDialects.slice(0, emojis.length).map((d, i) => ({
  id: d.id,
  value: d.value,
  name: d.label,
  label: emojis[i],
}));

const PreferencesSettings = forwardRef<RBSheetRef, PreferencesSettingsProps>(
  ({ hideGender = false, onCrossClick, updateOnCrossClick = false }, ref) => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const { appLanguage } = useAppSelector(state => state.preferences);

    const {
      preferences: {
        genZMode,
        selectedLanguage,
        selectedDialect,
        selectedTrait,
        selectedGender,
      },
      updateLanguage,
      updateDialect,
      updateTrait,
      updateGender,
      updateGenZMode,
      hasPreferencesChanged,
      resetPreferencesChanged,
    } = usePreferencesManager();

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [activeIndex, setActiveIndex] = useState(1);
    const [dialectError, setDialectError] = useState(false);
    const slideAnim = useRef(new Animated.Value(0)).current;

    // Animation
    useEffect(() => {
      Animated.timing(slideAnim, {
        toValue: isModalVisible ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, [isModalVisible]);

    // Expose open/close via ref
    useImperativeHandle(ref, () => ({
      open: () => {
        setActiveIndex(1);
        setIsModalVisible(true);
      },
      close: () => setIsModalVisible(false),
    }));

    // Validation before closing
    const canClose = () => {
      if (selectedLanguage !== 'en' && !selectedDialect) {
        setDialectError(true);
        return false;
      }
      return true;
    };

    const handleClose = async () => {
      if (!canClose()) return;

      // Only call onCrossClick if preferences actually changed in this session
      if (hasPreferencesChanged && updateOnCrossClick && onCrossClick) {
        onCrossClick();
        setTimeout(() => {
          resetPreferencesChanged();
        }, 200);
      } else {
        // Reset flag immediately if no preferences changed
        resetPreferencesChanged();
      }

      setIsModalVisible(false);
    };

    // Handlers
    const toggleSwitch = async () => {
      const newGenZMode = !genZMode;

      if (newGenZMode && selectedGender === 'FEMALE') {
        await updateGender('MALE');
        await updateGenZMode(newGenZMode);
      } else {
        updateGenZMode(newGenZMode);
      }
    };

    const handleSelectTrait = async (trait: PersonalityTrait) => {
      updateTrait(trait);
      setActiveIndex(1);
    };

    const handleSelectLanguage = async (item: LanguageOption) => {
      updateLanguage(item.value);

      if (item.value === 'en') {
        setActiveIndex(1);
      } else {
        setActiveIndex(4);
      }
    };

    const handleSelectDialect = async (item: ArabicDialect) => {
      updateDialect(item.value);
      setDialectError(false);
      setActiveIndex(1);
    };

    const matchedLanguage = languageOptions.find(
      l => l.value === selectedLanguage,
    );

    return (
      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={handleClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={handleClose}
          style={styles.backdrop}
        >
          <View onStartShouldSetResponder={() => true}>
            <Animated.View
              style={{
                transform: [
                  {
                    translateY: slideAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [500, 0],
                    }),
                  },
                ],
              }}
            >
              <View style={styles.modalContainer}>
                {/* Header */}
                {activeIndex !== 1 ? (
                  <View style={styles.header}>
                    <TouchableOpacity onPress={() => setActiveIndex(1)}>
                      <CustomIcon Icon={ICONS.RightSideIcon} />
                    </TouchableOpacity>
                    <CustomText fontFamily="syncopateBold" fontSize={20}>
                      {activeIndex === 2
                        ? 'MenuSheet.Tone'
                        : activeIndex === 3
                        ? 'MenuSheet.LanguageHeader'
                        : 'MenuSheet.DialectHeader'}
                    </CustomText>
                  </View>
                ) : (
                  <View
                    style={[styles.header, { justifyContent: 'space-between' }]}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      <CustomText fontFamily="syncopateBold" fontSize={20}>
                        MenuSheet.PreferencesHeader
                      </CustomText>
                    </View>
                    <TouchableOpacity onPress={handleClose}>
                      <CustomIcon Icon={ICONS.CrossX} height={30} width={30} />
                    </TouchableOpacity>
                  </View>
                )}

                {/* Main Content */}
                <View style={styles.content}>
                  {activeIndex === 1 ? (
                    <View
                      style={{
                        width: '100%',
                        gap: verticalScale(20),
                        height: Platform.OS === 'ios' ? hp(40) : hp(42),
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        {/* Dropdowns */}
                        <View style={styles.dropdownWrapper}>
                          {/* Trait Dropdown */}
                          <View style={styles.fieldGap}>
                            <CustomText fontFamily="interMedium" fontSize={14}>
                              MenuSheet.Trait
                            </CustomText>
                            <TouchableOpacity
                              style={styles.dropdown}
                              activeOpacity={0.8}
                              onPress={() => setActiveIndex(2)}
                            >
                              <View style={styles.dropdownText}>
                                <CustomText
                                  fontFamily="interMedium"
                                  fontSize={14}
                                  color={COLORS.white}
                                >
                                  {selectedTrait?.label ||
                                    'LanguageModal.SelectTrait'}
                                </CustomText>
                              </View>
                              <CustomIcon
                                Icon={ICONS.LeftSideArrow}
                                height={18}
                                width={18}
                              />
                            </TouchableOpacity>
                          </View>

                          {/* Language Dropdown */}
                          <View style={styles.fieldGap}>
                            <CustomText fontFamily="interMedium" fontSize={14}>
                              MenuSheet.Language
                            </CustomText>
                            <TouchableOpacity
                              style={styles.dropdown}
                              activeOpacity={0.8}
                              onPress={() => setActiveIndex(3)}
                            >
                              <View style={styles.dropdownText}>
                                <CustomText
                                  fontFamily="interMedium"
                                  fontSize={14}
                                  color={COLORS.white}
                                >
                                  {matchedLanguage?.label}
                                </CustomText>
                              </View>
                              <CustomIcon
                                Icon={ICONS.LeftSideArrow}
                                height={18}
                                width={18}
                              />
                            </TouchableOpacity>
                          </View>

                          {/* Dialect Dropdown */}
                          {selectedLanguage !== 'en' && (
                            <View style={styles.fieldGap}>
                              <CustomText
                                fontFamily="interMedium"
                                fontSize={14}
                              >
                                MenuSheet.Dialect
                              </CustomText>
                              <TouchableOpacity
                                style={[
                                  styles.dropdown,
                                  selectedLanguage === 'en' && {
                                    opacity: 0.5,
                                  },
                                  dialectError && { borderColor: 'red' },
                                ]}
                                activeOpacity={0.8}
                                onPress={() => {
                                  setActiveIndex(4);
                                }}
                              >
                                <View style={styles.dropdownText}>
                                  <CustomText
                                    fontFamily="interMedium"
                                    fontSize={14}
                                    color={COLORS.white}
                                  >
                                    {arabicDialects.find(
                                      d => d.value === selectedDialect,
                                    )?.label || 'LanguageModal.SelectDialect'}
                                  </CustomText>
                                </View>
                                <CustomIcon
                                  Icon={ICONS.LeftSideArrow}
                                  height={18}
                                  width={18}
                                />
                              </TouchableOpacity>
                            </View>
                          )}

                          {/* Gen Z Mode */}
                          <View style={styles.rowBetween}>
                            <CustomText fontFamily="interBold" fontSize={14}>
                              MenuSheet.GenZMode
                            </CustomText>

                            <CustomSwitch
                              value={genZMode}
                              onValueChange={toggleSwitch}
                              thumbColorOff="white"
                              trackColorOff={['#78788050', '#78788050']}
                            />
                          </View>
                        </View>
                      </View>

                      <View style={{}}>
                        {/* Changes Saved Text */}
                        <CustomText
                          fontFamily="regular"
                          fontSize={12}
                          color="#AAA"
                          style={{ textAlign: 'center' }}
                        >
                          MenuSheet.ChangesSavedAutomatically
                        </CustomText>
                      </View>
                    </View>
                  ) : null}
                  {/* ==================== TONE SELECTION (activeIndex === 2) ==================== */}
                  {activeIndex === 2 && (
                    <View style={styles.selectionContainer}>
                      <View style={{ flex: 1 }}>
                        {maleCardsData?.map(item => {
                          const isSelected =
                            selectedTrait?.value === item?.value;

                          return (
                            <TouchableOpacity
                              key={item.label}
                              activeOpacity={0.7}
                              style={[
                                styles.selectionItem,
                                isSelected && styles.selectionItemSelected,
                              ]}
                              onPress={() => {
                                const allTraits = [
                                  ...maleCardsData,
                                  ...femaleCardsData,
                                ];
                                const matched = allTraits.find(
                                  t => t.label === item.label,
                                );
                                if (matched) {
                                  handleSelectTrait(matched);
                                }
                              }}
                            >
                              <View style={styles.selectionItemText}>
                                <CustomText
                                  fontFamily="interMedium"
                                  fontSize={14}
                                >
                                  {item.label}
                                </CustomText>
                                <CustomText
                                  fontFamily="regular"
                                  fontSize={12}
                                  color="#AEAEAE"
                                >
                                  {item.subtitle}
                                </CustomText>
                              </View>

                              {isSelected && (
                                <CustomIcon
                                  Icon={ICONS.TickIcon}
                                  height={24}
                                  width={24}
                                />
                              )}
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                      <CustomText
                        fontFamily="interRegular"
                        fontSize={12}
                        color="#AAA"
                        style={{ textAlign: 'center' }}
                      >
                        MenuSheet.ChangesSavedAutomatically
                      </CustomText>
                    </View>
                  )}

                  {/* ==================== LANGUAGE SELECTION (activeIndex === 3) ==================== */}
                  {activeIndex === 3 && (
                    <View style={styles.selectionContainer}>
                      <View style={{ flex: 1 }}>
                        {languageOptions.map(item => {
                          const isSelected = selectedLanguage === item.value;

                          return (
                            <TouchableOpacity
                              key={item.value}
                              activeOpacity={0.7}
                              style={[
                                styles.selectionItem,
                                isSelected && styles.selectionItemSelected,
                              ]}
                              onPress={() => {
                                handleSelectLanguage(item);
                              }}
                            >
                              <View>
                                <CustomText
                                  fontFamily="interMedium"
                                  fontSize={14}
                                >
                                  {item.label}
                                </CustomText>
                                <CustomText
                                  fontFamily="regular"
                                  fontSize={14}
                                  color="#AEAEAE"
                                >
                                  {item.subtitle}
                                </CustomText>
                              </View>

                              {isSelected && (
                                <CustomIcon
                                  Icon={ICONS.TickIcon}
                                  height={24}
                                  width={24}
                                />
                              )}
                            </TouchableOpacity>
                          );
                        })}
                      </View>

                      <CustomText
                        fontFamily="interRegular"
                        fontSize={12}
                        color="#AAA"
                        style={{
                          textAlign: 'center',
                        }}
                      >
                        MenuSheet.ChangesSavedAutomatically
                      </CustomText>
                    </View>
                  )}

                  {activeIndex === 4 && (
                    <View>
                      <View
                        style={{
                          height: isTablet
                            ? Platform.OS === 'ios'
                              ? hp(35.2)
                              : hp(35.2)
                            : Platform.OS === 'ios'
                            ? hp(36)
                            : hp(37.78),
                          marginBottom: verticalScale(24),
                        }}
                      >
                        <FlatList
                          data={dialects}
                          keyExtractor={(item: any) => item.value}
                          scrollEnabled={true}
                          bounces={false}
                          nestedScrollEnabled={true}
                          scrollEventThrottle={16}
                          renderItem={({ item }: { item: any }) => (
                            <TouchableOpacity
                              style={[
                                styles.dialectListItem,
                                selectedDialect === item.value && {
                                  backgroundColor: '#FFFFFF15',
                                  paddingHorizontal: horizontalScale(12),
                                  borderRadius: 8,
                                },
                              ]}
                              onPress={() => {
                                handleSelectDialect(item);
                              }}
                            >
                              <View
                                style={{
                                  flexDirection: 'row',
                                  alignItems: 'center',
                                  gap: horizontalScale(12),
                                }}
                              >
                                <CustomText
                                  fontFamily="interMedium"
                                  fontSize={14}
                                >
                                  {item.label}
                                </CustomText>
                                <CustomText
                                  fontFamily="interMedium"
                                  fontSize={14}
                                >
                                  {item.name}
                                </CustomText>
                              </View>

                              {selectedDialect === item.value && (
                                <CustomIcon
                                  Icon={ICONS.TickIcon}
                                  height={24}
                                  width={24}
                                />
                              )}
                            </TouchableOpacity>
                          )}
                        />
                      </View>
                      {/* Changes Saved Text */}
                      <CustomText
                        fontFamily="regular"
                        fontSize={12}
                        color="#AAA"
                        style={{ textAlign: 'center' }}
                      >
                        MenuSheet.ChangesSavedAutomatically
                      </CustomText>
                    </View>
                  )}
                </View>
              </View>
            </Animated.View>
          </View>
        </TouchableOpacity>
      </Modal>
    );
  },
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: COLORS.modalBackground,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(40),
    paddingTop: verticalScale(20),
    gap: verticalScale(15),
    shadowColor: COLORS.white,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  content: { gap: verticalScale(20) },
  dropdownWrapper: { gap: verticalScale(15) },
  fieldGap: { gap: verticalScale(8) },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.darkVoilet,
    borderWidth: 1,
    borderColor: COLORS.linearVoilet,
    paddingHorizontal: horizontalScale(15),
    paddingVertical: verticalScale(15),
    borderRadius: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  flagContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginVertical: 10,
  },
  flagWrapper: { padding: 4, borderRadius: 50 },
  flagSelected: { borderWidth: 2, borderColor: COLORS.linearPink },
  flag: { width: 28, height: 28, borderRadius: 14 },
  selectionContainer: {
    height: isTablet
      ? Platform.OS === 'ios'
        ? hp(40.07)
        : hp(40.07)
      : Platform.OS === 'ios'
      ? hp(40.7)
      : hp(42.6),
  },
  selectionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(16),
    borderRadius: 12,
  },
  selected: { backgroundColor: '#FFFFFF15' },
  dialectItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(12),
  },
  dialectSelected: {
    backgroundColor: '#FFFFFF15',
    borderRadius: 8,
    paddingHorizontal: horizontalScale(12),
  },
  dropdownText: { flex: 1 },
  dialectListItem: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginRight: horizontalScale(12),
  },
  selectionItemText: {
    flex: 1,
  },
  selectionItemSelected: {
    backgroundColor: '#FFFFFF15',
    borderRadius: 12,
  },
});

export default PreferencesSettings;
