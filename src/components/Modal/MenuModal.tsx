import React, {
  Dispatch,
  SetStateAction,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  FlatList,
  Image,
  Linking,
  Modal,
  Platform,
  Share,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import ReactNativeInAppReview from 'react-native-in-app-review';
import { useDispatch } from 'react-redux';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import i18n from '../../Localization/i18n';
import { setPreferences } from '../../redux/slices/PreferenceSlice';
import { useAppSelector } from '../../redux/store';
import ENDPOINTS from '../../service/ApiEndpoints';
import { patchData } from '../../service/ApiService';
import {
  ArabicDialect,
  LanguageOption,
  PersonalityTrait,
} from '../../typings/type';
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
import DialectModal from './DialectModal';
import LanguageModal from './LanguageModal';
import TraitsModal from './TraitsModal';

export interface UpdateUserPreferencesApiResponse {
  _id: string;
  language: string;
  gender: string;
  dialect: string;
  rizzType: string;
  isGenz: boolean;
  hideGender?: boolean;
}

interface MenuModalProps {
  isVisible: boolean;
  setIsVisible: Dispatch<SetStateAction<boolean>>;
  onPreferencesPress: () => void;
  onPrivacyPolicyPress?: () => void;
  hideGender?: boolean;
  setActiveIndex?: (index: number) => void;
}

const MenuModal: React.FC<MenuModalProps> = ({
  isVisible,
  onPreferencesPress,
  setIsVisible,
  onPrivacyPolicyPress,
  hideGender,
}) => {
  const dispatch = useDispatch();

  const {
    genZMode,
    selectedLanguage,
    selectedDialect,
    selectedTrait,
    selectedGender,
  } = useAppSelector(state => state.preferences);
  const { userData } = useAppSelector(state => state.user);

  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Local modal state
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);
  const [isDialectModalVisible, setIsDialectModalVisible] = useState(false);
  const [isTraitsModalVisible, setIsTraitsModalVisible] = useState(false);
  const [dialectError, setDialectError] = useState(false);

  const opacity = useRef(new Animated.Value(0)).current;
  const isFirstRun = useRef(true);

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

  const openStore = () => {
    const storeUrl =
      Platform.OS === 'ios'
        ? '6749891329'
        : 'market://details?id=com.mywebsite.myapp'; // replace with your real package name

    Linking.openURL(storeUrl).catch(err =>
      console.error('Error opening store:', err),
    );
  };

  const matchedLanguage = languageOptions.find(
    lang => lang.value === selectedLanguage,
  );

  const closeModal = () => {
    if (selectedLanguage !== 'en' && !selectedDialect) {
      setDialectError(true);
      return;
    }

    setIsVisible(false);
    setActiveIndex(0);
  };

  const openEmail = () => {
    const url = 'mailto:Support@habibirizz.app';
    Linking.openURL(url);
  };

  // Update preferences API
  const HandleUpdatePreferences = async () => {
    try {
      if (!userData?.deviceId) return;

      const payload = {
        language: selectedLanguage,
        dialect: selectedLanguage === 'en' ? '' : selectedDialect,
        gender: selectedGender,
        rizzType: selectedTrait?.value,
        isGenz: genZMode,
      };

      await patchData<UpdateUserPreferencesApiResponse>(
        ENDPOINTS.updatePreferences,
        payload,
        { 'x-device-id': userData?.deviceId },
      );
    } catch (error: any) {
      console.log('Error updating user preferences:', error.message);
    }
  };

  const toggleSwitch = () => {
    const newGenZMode = !genZMode;
    if (newGenZMode && selectedGender === 'FEMALE') {
      dispatch(
        setPreferences({
          genZMode: newGenZMode,
          selectedGender: 'MALE',
          selectedTrait: maleCardsData[0],
        }),
      );
    } else {
      dispatch(setPreferences({ genZMode: newGenZMode }));
    }
  };

  const handleSelectLanguage = (item: LanguageOption) => {
    dispatch(setPreferences({ selectedLanguage: item.value }));
    setIsLanguageModalVisible(false);

    // If user selected Arabic or Arabizi, open dialect selection
    // Otherwise return to preferences
    if (item.value !== 'en') {
      setActiveIndex(4); // Open dialect selection
    } else {
      setActiveIndex(1); // Return to preferences for English
    }
  };

  const handleSelectDialect = (item: ArabicDialect) => {
    dispatch(setPreferences({ selectedDialect: item.value }));
    setIsDialectModalVisible(false);
    setDialectError(false);
    // Return to preferences after selection
    setActiveIndex(1);
  };

  const handleSelectTrait = (item: PersonalityTrait) => {
    dispatch(setPreferences({ selectedTrait: item }));
    setIsTraitsModalVisible(false);
    setActiveIndex(1);
  };

  const shareApp = async () => {
    try {
      const isIOS = Platform.OS === 'ios';
      const appUrl = isIOS
        ? 'https://apps.apple.com/app/id6749891329'
        : 'https://play.google.com/store/apps/details?id=com.mywebsite.myapp';
        
      const messageText = isIOS 
        ? 'Download Habibi Rizz App from iOS' 
        : `Download Habibi Rizz App from Android — ${appUrl}`;

      await Share.share({
        message: messageText,
        url: isIOS ? appUrl : undefined,
        title: 'Habibi Rizz',
      });
    } catch (e) {
      console.log('Share error:', e);
    }
  };

  const openFeedbackForm = () => {
    Linking.openURL('https://forms.gle/6WQCu8haU6PrSz9t6').catch(err =>
      console.log('Failed to open feedback form:', err),
    );
  };

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }

    HandleUpdatePreferences();
  }, [
    selectedLanguage,
    selectedGender,
    selectedDialect,
    selectedTrait,
    genZMode,
  ]);

  useEffect(() => {
    if (isVisible) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible]);

  useEffect(() => {
    if (isVisible) {
      setActiveIndex(0);
    }
  }, [isVisible]);

  return (
    <Modal
      visible={isVisible}
      transparent
      // animationType="slide"
      animationType="none"
      onRequestClose={closeModal}
      style={{ flex: 1 }}
    >
      <TouchableWithoutFeedback onPress={closeModal}>
        <View style={styles.overlay}>
          <Animated.View style={[styles.backdrop, { opacity }]} />
          <View
            onStartShouldSetResponder={() => true}
            onResponderRelease={e => e.stopPropagation()}
            style={styles.modalContainer}
          >
            {activeIndex === 1 ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: verticalScale(10),
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: horizontalScale(12),
                  }}
                >
                  <TouchableOpacity
                    onPress={() => {
                      if (selectedLanguage !== 'en' && !selectedDialect) {
                        setDialectError(true);
                        return;
                      }
                      setActiveIndex(0);
                    }}
                    activeOpacity={0.8}
                  >
                    <CustomIcon
                      Icon={ICONS.RightSideIcon}
                      height={24}
                      width={24}
                    />
                  </TouchableOpacity>
                  <CustomText fontFamily="syncopateBold" fontSize={20}>
                    MenuSheet.PreferencesHeader
                  </CustomText>
                </View>
                <TouchableOpacity onPress={closeModal} activeOpacity={0.8}>
                  <CustomIcon Icon={ICONS.CrossX} width={32} height={32} />
                </TouchableOpacity>
              </View>
            ) : activeIndex === 2 || activeIndex === 3 || activeIndex === 4 ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  // marginBottom: verticalScale(10),
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: horizontalScale(12),
                  }}
                >
                  <TouchableOpacity
                    onPress={() => setActiveIndex(1)}
                    activeOpacity={0.8}
                  >
                    <CustomIcon
                      Icon={ICONS.RightSideIcon}
                      height={24}
                      width={24}
                    />
                  </TouchableOpacity>
                  <CustomText fontFamily="syncopateBold" fontSize={20}>
                    {activeIndex === 2
                      ? 'MenuSheet.Tone'
                      : activeIndex === 3
                      ? 'MenuSheet.LanguageHeader'
                      : 'MenuSheet.DialectHeader'}
                  </CustomText>
                </View>
                <TouchableOpacity onPress={closeModal} activeOpacity={0.8}>
                  <CustomIcon Icon={ICONS.CrossX} width={32} height={32} />
                </TouchableOpacity>
              </View>
            ) : (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <CustomText fontFamily="syncopateBold" fontSize={20}>
                  MenuSheet.Menu
                </CustomText>
                <TouchableOpacity
                  style={
                    {
                      // alignSelf: 'flex-end',
                    }
                  }
                  onPress={closeModal}
                >
                  <CustomIcon Icon={ICONS.CrossX} height={32} width={32} />
                </TouchableOpacity>
              </View>
            )}

            {activeIndex === 0 ? (
              <View
                style={{
                  width: '100%',
                  gap: verticalScale(20),
                }}
              >
                <View style={{}}>
                  <TouchableOpacity
                    style={styles.menuItem}
                    activeOpacity={0.8}
                    onPress={shareApp}
                  >
                    <CustomIcon
                      Icon={ICONS.sharenodes}
                      height={24}
                      width={24}
                    />
                    <CustomText fontFamily="interMedium" fontSize={18}>
                      MenuSheet.ShareApp
                    </CustomText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.menuItem}
                    activeOpacity={0.8}
                    onPress={async () => {
                      try {
                        // Close menu modal first
                        setIsVisible(false);

                        // Check if in-app review is supported
                        if (ReactNativeInAppReview.isAvailable()) {
                          const success =
                            await ReactNativeInAppReview.RequestInAppReview();

                          // If user cancels or it fails silently, you can open store as fallback
                          if (!success) {
                            openStore();
                          }
                        } else {
                          openStore();
                        }
                      } catch (error) {
                        console.log('In-app review error:', error);
                        openStore();
                      }
                    }}
                  >
                    <CustomIcon Icon={ICONS.Star} height={24} width={24} />
                    <CustomText fontFamily="interMedium" fontSize={18}>
                      MenuSheet.RateUs
                    </CustomText>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.menuItem}
                    activeOpacity={0.8}
                    onPress={openEmail}
                  >
                    <CustomIcon Icon={ICONS.mailIcon} height={24} width={24} />
                    <CustomText fontFamily="interMedium" fontSize={18}>
                      MenuSheet.EmailUs
                    </CustomText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.menuItem}
                    activeOpacity={0.8}
                    onPress={openFeedbackForm}
                  >
                    <CustomIcon Icon={ICONS.ThumbsUp} height={24} width={24} />
                    <CustomText fontFamily="interMedium" fontSize={18}>
                      MenuSheet.GiveFeedback
                    </CustomText>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.menuItem,
                      {
                        justifyContent: 'space-between',
                      },
                    ]}
                    activeOpacity={0.8}
                    onPress={() => setActiveIndex(1)}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: horizontalScale(12),
                      }}
                    >
                      <CustomIcon Icon={ICONS.Sliders} height={24} width={24} />
                      <CustomText fontFamily="interMedium" fontSize={18}>
                        MenuSheet.Preferences
                      </CustomText>
                    </View>
                    <CustomIcon
                      Icon={ICONS.LeftSideArrow}
                      height={18}
                      width={18}
                    />
                  </TouchableOpacity>
                </View>
                <View style={{}}>
                  <View style={styles.logoContainer}>
                    <Image source={IMAGES.AppLogo} style={styles.appLogo} />
                  </View>
                  <TouchableOpacity
                    onPress={onPrivacyPolicyPress}
                    style={{
                      paddingBottom: verticalScale(10),
                      paddingTop: verticalScale(5),
                    }}
                  >
                    <CustomText
                      fontFamily="interMedium"
                      fontSize={12}
                      style={{
                        textAlign: 'center',
                        color: COLORS.greish,
                      }}
                    >
                      MenuSheet.PrivacyPolicyText
                    </CustomText>
                  </TouchableOpacity>
                </View>
              </View>
            ) : activeIndex === 1 ? (
              <View
                style={{
                  width: '100%',
                  gap: verticalScale(20),
                  height: hp(50.6),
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
                        <CustomText fontFamily="interMedium" fontSize={14}>
                          MenuSheet.Dialect
                        </CustomText>
                        <TouchableOpacity
                          style={[
                            styles.dropdown,
                            selectedLanguage === 'en' && { opacity: 0.5 },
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
                                (d: any) => d.value === selectedDialect,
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

                    {/* Gender Buttons */}
                    {/* {!hideGender && (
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
                  )} */}
                    {/* Gender Buttons */}
                    {/* {!hideGender && (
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
                      </View>
                    </View>
                  )} */}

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

                <View
                  style={{
                    marginTop: verticalScale(24),
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'center',
                      gap: horizontalScale(10),
                      marginVertical: verticalScale(10),
                    }}
                  >
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        dispatch(
                          setPreferences({
                            appLanguage: 'en',
                          }),
                        );
                        i18n.changeLanguage('en');
                      }}
                      style={{
                        borderWidth: i18n.language === 'en' ? 2 : 0,
                        borderColor:
                          i18n.language === 'en'
                            ? COLORS.linearPink
                            : 'transparent',
                        borderRadius: 50,
                        padding: 2,
                      }}
                    >
                      <Image
                        source={IMAGES.USFlag}
                        resizeMode="cover"
                        style={{ height: 24, width: 24 }}
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => {
                        dispatch(
                          setPreferences({
                            appLanguage: 'ar',
                          }),
                        );
                        i18n.changeLanguage('ar');
                      }}
                      style={{
                        borderWidth: i18n.language === 'ar' ? 2 : 0,
                        borderColor:
                          i18n.language === 'ar'
                            ? COLORS.linearPink
                            : 'transparent',
                        borderRadius: 50,
                        padding: 2,
                      }}
                    >
                      <Image
                        source={IMAGES.UAEImage}
                        resizeMode="cover"
                        style={{ height: 24, width: 24 }}
                      />
                    </TouchableOpacity>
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
              </View>
            ) : null}
            {/* ==================== TONE SELECTION (activeIndex === 2) ==================== */}
            {activeIndex === 2 && (
              <View style={styles.selectionContainer}>
                <View style={{ flex: 1 }}>
                  {maleCardsData?.map(item => {
                    const isSelected = selectedTrait?.value === item?.value;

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
                          <CustomText fontFamily="interMedium" fontSize={14}>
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
                          <CustomText fontFamily="interMedium" fontSize={14}>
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
                  style={{ textAlign: 'center', marginTop: verticalScale(20) }}
                >
                  MenuSheet.ChangesSavedAutomatically
                </CustomText>
              </View>
            )}

            {activeIndex === 4 && (
              <View>
                <View
                  style={{
                    height: hp(47.15),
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
                          <CustomText fontFamily="interMedium" fontSize={14}>
                            {item.label}
                          </CustomText>
                          <CustomText fontFamily="interMedium" fontSize={14}>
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
      </TouchableWithoutFeedback>

      {/* Note: Modal components kept for potential future use or backward compatibility */}

      {/* Modals */}
      <LanguageModal
        isVisible={isLanguageModalVisible}
        setIsVisible={setIsLanguageModalVisible}
        onSelect={handleSelectLanguage}
      />
      <DialectModal
        isVisible={isDialectModalVisible}
        setIsVisible={setIsDialectModalVisible}
        onSelect={handleSelectDialect}
      />
      <TraitsModal
        isVisible={isTraitsModalVisible}
        setIsVisible={setIsTraitsModalVisible}
        onSelect={handleSelectTrait}
      />

      {/* <Toast topOffset={insets.top} /> */}
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    // backgroundColor: 'rgba(0, 0, 0, 0.1)',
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
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    right: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: COLORS.linearborder,
    gap: horizontalScale(12),
  },
  appLogo: {
    width: horizontalScale(90),
    height: verticalScale(50),
    resizeMode: 'contain',
    marginVertical: verticalScale(5),
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: verticalScale(40),
  },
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
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  toneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(20),
  },

  toneItem: {
    paddingVertical: verticalScale(16),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedItem: {
    backgroundColor: COLORS.modalInner,
    paddingHorizontal: horizontalScale(12),
    borderRadius: 8,
  },
  dialectListItem: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginRight: horizontalScale(12),
  },
  selectionContainer: {
    height: isTablet ? hp(58) : hp(51.8),
    // paddingBottom: verticalScale(20),
  },

  selectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
    borderRadius: 12,
    // marginVertical: verticalScale(4),
  },

  selectionItemSelected: {
    backgroundColor: '#FFFFFF15',
    borderRadius: 12,
  },

  selectionItemText: {
    flex: 1,
  },
});

export default MenuModal;
