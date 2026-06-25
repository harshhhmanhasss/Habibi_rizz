import { useNavigation } from '@react-navigation/native';
import { t } from 'i18next';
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
  Modal,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import ICONS from '../../assets/Icons';
import { fetchLanguages } from '../../redux/slices/languageSlice';
import {
  savePickupPreferences,
  setPickupPreferences,
} from '../../redux/slices/pickupPreferencesSlice';
import { useAppDispatch, useAppSelector } from '../../redux/store';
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
  maleCardsData,
} from '../../utils/Seeds';
import CustomIcon from '../CustomIcon';
import { CustomText } from '../CustomText';

interface PickupsPreferencesProps {
  hideGender?: boolean;
  updateOnCrossClick?: boolean;
  onCrossClick?: (preferences?: {
    language: string;
    dialect: string | null;
    trait: PersonalityTrait;
    gender: string;
    genZMode: boolean;
  }) => void;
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

const PickupsPreferences = forwardRef<RBSheetRef, PickupsPreferencesProps>(
  ({ hideGender = false, onCrossClick, updateOnCrossClick = false }, ref) => {
    const dispatch = useAppDispatch();
    const { languages, loading: languagesLoading } = useAppSelector(
      state => state.language,
    );
    const pickupPrefsFromRedux = useAppSelector(
      state => state.pickupPreferences,
    );
    const { userData } = useAppSelector(state => state.user);

    // Local state for PickupsPreferences (synced with Redux)
    const [localLanguage, setLocalLanguage] = useState<string>(
      pickupPrefsFromRedux.language,
    );
    const [localDialect, setLocalDialect] = useState<string | null>(
      pickupPrefsFromRedux.dialect,
    );
    const [localTrait, setLocalTrait] = useState<PersonalityTrait>(
      pickupPrefsFromRedux.trait || maleCardsData[0],
    );
    const [localGender, setLocalGender] = useState<string>(
      pickupPrefsFromRedux.gender,
    );
    const [localGenZMode, setLocalGenZMode] = useState<boolean>(
      pickupPrefsFromRedux.genZMode,
    );

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [activeIndex, setActiveIndex] = useState(1);
    const [dialectError, setDialectError] = useState(false);
    const [languageError, setLanguageError] = useState(false);
    const slideAnim = useRef(new Animated.Value(0)).current;

    // Animation
    useEffect(() => {
      Animated.timing(slideAnim, {
        toValue: isModalVisible ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, [isModalVisible]);

    // Fetch languages when modal opens
    useEffect(() => {
      if (isModalVisible && languages.length === 0) {
        dispatch(fetchLanguages(userData?.deviceId));
      }
      // Sync local state with Redux when modal opens
      if (isModalVisible) {
        setLocalLanguage(pickupPrefsFromRedux.language);
        setLocalDialect(pickupPrefsFromRedux.dialect);
        setLocalTrait(pickupPrefsFromRedux.trait || maleCardsData[0]);
        setLocalGender(pickupPrefsFromRedux.gender);
        setLocalGenZMode(pickupPrefsFromRedux.genZMode);
      }
    }, [
      isModalVisible,
      dispatch,
      userData?.deviceId,
      languages.length,
      pickupPrefsFromRedux,
    ]);

    // Expose open/close via ref and also expose the current selections
    useImperativeHandle(ref, () => ({
      open: () => {
        setActiveIndex(1);
        setIsModalVisible(true);
      },
      openDialect: () => {
        setActiveIndex(4);
        setIsModalVisible(true);
      },
      close: () => setIsModalVisible(false),
      getPreferences: () => ({
        language: localLanguage,
        dialect: localDialect,
        trait: localTrait,
        gender: localGender,
        genZMode: localGenZMode,
      }),
    }));

    // Validation before closing

    const canClose = () => {
      if (!localLanguage || localLanguage === '') {
        setLanguageError(true);
        return false;
      }
      if (localLanguage !== 'en' && !localDialect) {
        setDialectError(true);
        return false;
      }
      return true;
    };

    const handleClose = async () => {
      if (!canClose()) return;

      // Save to Redux and AsyncStorage
      const preferences = {
        language: localLanguage,
        dialect: localDialect,
        trait: localTrait,
        gender: localGender,
        genZMode: localGenZMode,
      };
      dispatch(setPickupPreferences(preferences));
      dispatch(savePickupPreferences(preferences));

      // Call onCrossClick with the selected preferences if provided
      if (updateOnCrossClick && onCrossClick) {
        onCrossClick(preferences);
      }

      setIsModalVisible(false);
    };

    // Handlers
    const toggleSwitch = async () => {
      const newGenZMode = !localGenZMode;

      if (newGenZMode && localGender === 'FEMALE') {
        setLocalGender('MALE');
        setLocalGenZMode(newGenZMode);
      } else {
        setLocalGenZMode(newGenZMode);
      }
    };

    const handleSelectTrait = async (trait: PersonalityTrait) => {
      setLocalTrait(trait);
      setActiveIndex(1);
    };


    const handleSelectLanguage = async (item: LanguageOption) => {
      setLocalLanguage(item.value);
      setLanguageError(false);
      if (item.value === 'en') {
        setLocalDialect(null);
        setActiveIndex(1);
      } else {
        setActiveIndex(4);
      }
    };

    // Track if modal was opened directly to dialect
    const [openedDirectToDialect, setOpenedDirectToDialect] = useState(false);

    // Patch openDialect to set this flag
    useImperativeHandle(ref, () => ({
      open: () => {
        setOpenedDirectToDialect(false);
        setActiveIndex(1);
        setIsModalVisible(true);
      },
      openDialect: () => {
        setOpenedDirectToDialect(true);
        setActiveIndex(4);
        setIsModalVisible(true);
      },
      close: () => setIsModalVisible(false),
    }));

    const handleSelectDialect = async (item: ArabicDialect) => {
      setLocalDialect(item.value);
      setDialectError(false);
      if (!openedDirectToDialect) {
        setActiveIndex(1);
      }
    };

    const matchedLanguage = languages.find(
      (l: any) => l.value === localLanguage,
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
                          {/* Language Dropdown */}
                          <View style={styles.fieldGap}>
                            <CustomText fontFamily="interMedium" fontSize={14}>
                              MenuSheet.Language
                            </CustomText>
                            <TouchableOpacity
                              style={[
                                styles.dropdown,
                                languageError && { borderColor: COLORS.red },
                              ]}
                              activeOpacity={0.8}
                              onPress={() => setActiveIndex(3)}
                            >
                              <View style={styles.dropdownText}>
                                <CustomText
                                  fontFamily="interMedium"
                                  fontSize={14}
                                  color={
                                    localLanguage && localLanguage !== ''
                                      ? COLORS.white
                                      : COLORS.white
                                  }
                                >
                                  {localLanguage && localLanguage !== ''
                                    ? matchedLanguage?.label
                                    : t('LanguageModal.SelectLanguage')}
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
                          {localLanguage !== 'en' && (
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
                                  localLanguage === 'en' && {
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
                                      d => d.value === localDialect,
                                    )?.label ||
                                      t('LanguageModal.SelectDialect')}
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
                          const isSelected = localTrait?.value === item?.value;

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
                        {languagesLoading ? (
                          <CustomText>Loading languages...</CustomText>
                        ) : (
                          languages.map((item: any) => {
                            const isSelected = localLanguage === item.value;
                            return (
                              <TouchableOpacity
                                key={item.value}
                                activeOpacity={0.7}
                                style={[
                                  styles.selectionItem,
                                  isSelected &&
                                    localLanguage !== '' &&
                                    styles.selectionItemSelected,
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
                                {isSelected && localLanguage !== '' && (
                                  <CustomIcon
                                    Icon={ICONS.TickIcon}
                                    height={24}
                                    width={24}
                                  />
                                )}
                              </TouchableOpacity>
                            );
                          })
                        )}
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
                                localDialect === item.value && {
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

                              {localDialect === item.value && (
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

export default PickupsPreferences;
