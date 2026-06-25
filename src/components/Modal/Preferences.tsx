import { useNavigation } from '@react-navigation/native';
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Image,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import { usePreferencesManager } from '../../hooks/usePreferencesManager';
import i18n from '../../Localization/i18n';
import { useAppSelector } from '../../redux/store';
import {
  ArabicDialect,
  LanguageOption,
  PersonalityTrait,
  RBSheetRef,
} from '../../Typings/type';
import COLORS from '../../utils/Colors';
import { horizontalScale, hp, verticalScale } from '../../utils/Metrics';
import { arabicDialects, languageOptions } from '../../utils/Seeds';
import CustomIcon from '../CustomIcon';
import CustomSwitch from '../CustomSwitch';
import { CustomText } from '../CustomText';
import NetworkLogger from '../NetworkLogger';
import DialectModal from './DialectModal';
import LanguageModal from './LanguageModal';
import TraitsModal from './TraitsModal';

interface PreferencesProps {
  hideGender?: boolean;
  updateOnCrossClick?: boolean;
  onCrossClick?: () => void;
}

const Preferences = forwardRef<RBSheetRef, PreferencesProps>(
  ({ hideGender = false, onCrossClick, updateOnCrossClick = false }, ref) => {
    const navigation = useNavigation();
    const { appLanguage } = useAppSelector(state => state.preferences);

    // Use the preferences manager hook
    const {
      preferences: {
        genZMode,
        selectedLanguage,
        selectedDialect,
        selectedTrait,
        selectedGender,
      },
      modals: {
        isLanguageModalVisible,
        isDialectModalVisible,
        isTraitsModalVisible,
      },
      openLanguageModal,
      closeLanguageModal,
      openDialectModal,
      closeDialectModal,
      openTraitsModal,
      closeTraitsModal,
      updateLanguage,
      updateDialect,
      updateTrait,
      updateGender,
      updateGenZMode,
      hasPreferencesChanged,
      resetPreferencesChanged,
    } = usePreferencesManager();

    const [dialectError, setDialectError] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const slideAnim = useRef(new Animated.Value(0)).current;

    // Animate content slide up when modal opens
    useEffect(() => {
      if (isModalVisible) {
        Animated.timing(slideAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      } else {
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }
    }, [isModalVisible, slideAnim]);

    // Expose modal methods through ref
    useImperativeHandle(ref, () => ({
      open: () => setIsModalVisible(true),
      close: () => setIsModalVisible(false),
    }));

    // get User Preferences
    const matchedLanguage = languageOptions.find(
      lang => lang.value === selectedLanguage,
    );

    const canCloseMenu = () => {
      if (selectedLanguage !== 'en' && !selectedDialect) {
        setDialectError(true);
        return false;
      }
      return true;
    };

    // Handlers
    const toggleSwitch = async () => {
      const newGenZMode = !genZMode;

      if (newGenZMode && selectedGender === 'FEMALE') {
        // Need to update gender first, then GenZ mode
        await updateGender('MALE');
        await updateGenZMode(newGenZMode);
      } else {
        await updateGenZMode(newGenZMode);
      }
    };

    const handleSelectLanguage = async (item: LanguageOption) => {
      await updateLanguage(item.value);
      // Modal will auto-close via handler
      closeLanguageModal();

      // Show error flag if Arabic or Arabizi is selected (requires dialect)
      if (item.value !== 'en') {
        // setDialectError(true);
      } else {
        // Clear dialect when English is selected
        setDialectError(false);
      }
    };

    const handleSelectDialect = async (item: ArabicDialect) => {
      await updateDialect(item.value);
      closeDialectModal();
      setDialectError(false);
    };

    const handleSelectTrait = async (item: PersonalityTrait) => {
      await updateTrait(item);
      closeTraitsModal();
    };

    const handleSelectGender = async (gender: 'MALE' | 'FEMALE') => {
      // If language is not English and dialect is not selected, show error
      if (selectedLanguage !== 'en' && !selectedDialect) {
        setDialectError(true);
        return;
      }

      if (gender === 'FEMALE' && genZMode) {
        Toast.show({
          type: 'error',
          text1: 'Please turn off Gen Z mode to select Female',
        });
        return;
      }

      if (gender === selectedGender) return;

      await updateGender(gender);

      // Close the modal
      setIsModalVisible(false);
    };

    return (
      <>
        <Modal
          visible={isModalVisible}
          transparent={true}
          animationType="fade"
          statusBarTranslucent
          onRequestClose={async () => {
            if (canCloseMenu()) {
              if (
                hasPreferencesChanged &&
                updateOnCrossClick &&
                onCrossClick
              ) {
                await onCrossClick();
              }
              resetPreferencesChanged();
              setIsModalVisible(false);
            }
          }}
        >
          <TouchableOpacity
            activeOpacity={1}
            onPress={async () => {
              if (canCloseMenu()) {
                // Call parent callback only if preferences actually changed
                if (
                  hasPreferencesChanged &&
                  updateOnCrossClick &&
                  onCrossClick
                ) {
                  await onCrossClick();
                }
                // Reset the flag after closing
                resetPreferencesChanged();
                setIsModalVisible(false);
              }
            }}
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.7)',
              justifyContent: 'flex-end',
            }}
          >
            <View
              onStartShouldSetResponder={() => true}
              onResponderRelease={e => e.stopPropagation()}
            >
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
                  justifyContent: 'flex-end',
                }}
              >
                <View
                  style={{
                    backgroundColor: COLORS.modalBackground,
                    paddingHorizontal: horizontalScale(16),
                    paddingBottom: verticalScale(20),
                    paddingTop: verticalScale(20),
                    borderTopRightRadius: 20,
                    borderTopLeftRadius: 20,
                  }}
                >
                  <View
                    style={{
                      width: '100%',
                      gap: verticalScale(20),
                      marginBottom: verticalScale(30),
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          if (selectedLanguage !== 'en' && !selectedDialect) {
                            setDialectError(true);
                            return;
                          }
                          setIsModalVisible(false);
                          navigation.goBack();
                        }}
                        activeOpacity={0.8}
                      >
                        <CustomIcon
                          Icon={ICONS.ArrowRight}
                          height={24}
                          width={24}
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={async () => {
                          // Prevent closing if language is not English and dialect is not selected
                          if (selectedLanguage !== 'en' && !selectedDialect) {
                            setDialectError(true);
                            return;
                          }
                          if (
                            updateOnCrossClick &&
                            onCrossClick &&
                            hasPreferencesChanged
                          ) {
                            await onCrossClick();
                          }
                          // Reset the flag after calling callback
                          resetPreferencesChanged();
                          setIsModalVisible(false);
                        }}
                        activeOpacity={0.8}
                      >
                        <CustomIcon Icon={ICONS.XIcon} width={30} height={30} />
                      </TouchableOpacity>
                    </View>

                    {/* Gen Z Mode */}
                    <View style={styles.rowBetween}>
                      <CustomText
                        fontFamily="interBold"
                        fontSize={18}
                        style={{ fontWeight: '700' }}
                      >
                        MenuSheet.GenZMode
                      </CustomText>

                      <CustomSwitch
                        value={genZMode}
                        onValueChange={toggleSwitch}
                      />
                    </View>

                    {/* Dropdowns */}
                    <View style={styles.dropdownWrapper}>
                      {/* Trait Dropdown */}
                      <View style={styles.fieldGap}>
                        <CustomText
                          fontFamily="interBold"
                          fontSize={16}
                          style={{ fontWeight: '700' }}
                        >
                          MenuSheet.Trait
                        </CustomText>
                        <TouchableOpacity
                          style={styles.dropdown}
                          activeOpacity={0.8}
                          onPress={openTraitsModal}
                        >
                          <View style={styles.dropdownText}>
                            <CustomText
                              fontFamily="interBold"
                              fontSize={16}
                              color={COLORS.white}
                            >
                              {selectedTrait?.label ||
                                'LanguageModal.SelectTrait'}
                            </CustomText>
                          </View>
                          <CustomIcon Icon={ICONS.DropDown} />
                        </TouchableOpacity>
                      </View>

                      {/* Language Dropdown */}
                      <View style={styles.fieldGap}>
                        <CustomText
                          fontFamily="interBold"
                          fontSize={16}
                          style={{ fontWeight: '700' }}
                        >
                          MenuSheet.Language
                        </CustomText>
                        <TouchableOpacity
                          style={styles.dropdown}
                          activeOpacity={0.8}
                          onPress={openLanguageModal}
                        >
                          <View style={styles.dropdownText}>
                            <CustomText
                              fontFamily="interBold"
                              fontSize={16}
                              color={COLORS.white}
                            >
                              {matchedLanguage?.label}
                            </CustomText>
                          </View>
                          <CustomIcon Icon={ICONS.DropDown} />
                        </TouchableOpacity>
                      </View>

                      {/* Dialect Dropdown */}
                      {selectedLanguage !== 'en' && (
                        <View style={styles.fieldGap}>
                          <CustomText
                            fontFamily="interBold"
                            fontSize={16}
                            style={{ fontWeight: '700' }}
                          >
                            MenuSheet.Dialect
                          </CustomText>
                          <TouchableOpacity
                            style={[
                              styles.dropdown,
                              selectedLanguage === 'en' && { opacity: 0.5 },
                              dialectError && { borderColor: 'red' },
                            ]}
                            activeOpacity={0.8}
                            onPress={openDialectModal}
                          >
                            <View style={styles.dropdownText}>
                              <CustomText
                                fontFamily="interBold"
                                fontSize={16}
                                color={COLORS.white}
                              >
                                {arabicDialects.find(
                                  d => d.value === selectedDialect,
                                )?.label || 'LanguageModal.SelectDialect'}
                              </CustomText>
                            </View>
                            <CustomIcon Icon={ICONS.DropDown} />
                          </TouchableOpacity>
                        </View>
                      )}

                      {/* Gender Buttons */}
                      {!hideGender && (
                        <View style={styles.fieldGap}>
                          <CustomText
                            fontFamily="interBold"
                            fontSize={16}
                            style={{ fontWeight: '700' }}
                          >
                            MenuSheet.Gender
                          </CustomText>
                          <View style={styles.genderContainer}>
                            <TouchableOpacity
                              activeOpacity={0.9}
                              style={styles.genderButtonWrapper}
                              onPress={() => handleSelectGender('MALE')}
                            >
                              <View
                                style={[
                                  styles.genderButton,
                                  selectedGender === 'MALE' && {
                                    borderWidth: 1,
                                    borderColor: COLORS.purpleShade,
                                  },
                                ]}
                              >
                                <CustomText fontFamily="bold" fontSize={18}>
                                  MenuSheet.Male
                                </CustomText>
                                <CustomText
                                  fontFamily="regular"
                                  fontSize={14}
                                  color={COLORS.greyVarient}
                                >
                                  MenuSheet.amhabibi
                                </CustomText>
                              </View>
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.genderButtonWrapper}
                              // onPress={() => !genZMode && handleSelectGender('FEMALE')}
                              onPress={() => handleSelectGender('FEMALE')}
                              activeOpacity={genZMode ? 1 : 0.9}
                            >
                              <View
                                style={[
                                  styles.genderButton,
                                  selectedGender === 'FEMALE' && {
                                    borderWidth: 1,
                                    borderColor: COLORS.purpleShade,
                                  },
                                ]}
                              >
                                <CustomText fontFamily="bold" fontSize={18}>
                                  MenuSheet.Female
                                </CustomText>
                                <CustomText
                                  fontFamily="regular"
                                  fontSize={14}
                                  color={COLORS.greyVarient}
                                >
                                  MenuSheet.amhabibti
                                </CustomText>
                              </View>
                            </TouchableOpacity>
                          </View>
                        </View>
                      )}

                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'center',
                          gap: horizontalScale(20),
                          marginVertical: verticalScale(10),
                        }}
                      >
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={() => {
                            i18n.changeLanguage('en');
                          }}
                          style={{
                            borderWidth: appLanguage === 'en' ? 2 : 0,
                            borderColor:
                              appLanguage === 'en'
                                ? COLORS.linearPink
                                : 'transparent',
                            borderRadius: 50,
                            padding: 2,
                          }}
                        >
                          <Image
                            source={IMAGES.USFlag}
                            resizeMode="cover"
                            style={{ height: 30, width: 30 }}
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={() => {
                            i18n.changeLanguage('ar');
                          }}
                          style={{
                            borderWidth: appLanguage === 'ar' ? 2 : 0,
                            borderColor:
                              appLanguage === 'ar'
                                ? COLORS.linearPink
                                : 'transparent',
                            borderRadius: 50,
                            padding: 2,
                          }}
                        >
                          <Image
                            source={IMAGES.UAEImage}
                            resizeMode="cover"
                            style={{ height: 30, width: 30 }}
                          />
                        </TouchableOpacity>
                      </View>

                      {/* Changes Saved Text */}
                      <CustomText
                        fontFamily="medium"
                        fontSize={16}
                        color="#AAA"
                        style={{ textAlign: 'center' }}
                      >
                        MenuSheet.ChangesSavedAutomatically
                      </CustomText>
                    </View>
                  </View>

                  {/* Modals */}
                  <LanguageModal
                    isVisible={isLanguageModalVisible}
                    setIsVisible={closeLanguageModal as any}
                    onSelect={handleSelectLanguage}
                  />
                  <DialectModal
                    isVisible={isDialectModalVisible}
                    setIsVisible={closeDialectModal as any}
                    onSelect={handleSelectDialect}
                  />
                  <TraitsModal
                    isVisible={isTraitsModalVisible}
                    setIsVisible={closeTraitsModal as any}
                    onSelect={handleSelectTrait}
                  />
                </View>
              </Animated.View>
            </View>
          </TouchableOpacity>
        </Modal>
      </>
    );
  },
);

const styles = StyleSheet.create({
  dropdownWrapper: { gap: verticalScale(15) },
  fieldGap: { gap: verticalScale(10) },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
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
  dropdownText: { flex: 1 },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: horizontalScale(10),
  },
  genderButtonWrapper: {
    flex: 1,
  },
  genderButton: {
    paddingVertical: verticalScale(15),
    paddingHorizontal: horizontalScale(24),
    borderRadius: 11,
    backgroundColor: COLORS.linearPurple,
    alignItems: 'center',
    justifyContent: 'center',
    width: '99%',
    // height: '97%',
    alignSelf: 'center',
    gap: verticalScale(3),
  },
  gradientBorder: {
    borderRadius: 11,
    justifyContent: 'center',
    height: hp(8),
  },
  innerButton: {
    borderRadius: 9,
    backgroundColor: COLORS.darkPurple,
    borderWidth: 0,
    alignItems: 'center',
  },
});

export default Preferences;
