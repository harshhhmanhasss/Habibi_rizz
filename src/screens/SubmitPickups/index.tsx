import { t } from 'i18next';
import React, { FC, useEffect, useRef, useState } from 'react';
import {
  Image,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { HapticFeedbackTypes } from 'react-native-haptic-feedback';
import { SafeAreaView } from 'react-native-safe-area-context';
import FONTS from '../../assets/fonts';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import CustomIcon from '../../components/CustomIcon';
import CustomMaskedText from '../../components/CustomMaskedText';
import { CustomText } from '../../components/CustomText';
import PickupsPreferences from '../../components/Modal/PickupsPreferences';
import PrimaryButton from '../../components/PrimaryButton';
import { fetchLanguages } from '../../redux/slices/languageSlice';
import { useAppDispatch, useAppSelector } from '../../redux/store';
import ENDPOINTS from '../../service/ApiEndpoints';
import { postData } from '../../service/ApiService';
import { SubmitPickupsProps } from '../../typings/routes';
import { RBSheetRef as BaseRBSheetRef } from '../../typings/type';
import COLORS from '../../utils/Colors';
import { triggerHaptic } from '../../utils/Haptics';
import { showCustomToast } from '../../utils/Helpers';
import { responsiveFontSize, verticalScale } from '../../utils/Metrics';
import { arabicDialects } from '../../utils/Seeds';
import styles from './styles';

type RBSheetRef = BaseRBSheetRef & {
  openDialect?: () => void;
};

export interface getPickupLineApiResponse {
  pickupLine: string[];
  translatedText: string[];
}
const SubmitPickups: FC<SubmitPickupsProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const refRBSheet = useRef<RBSheetRef>(null);
  const { selectedGender } = useAppSelector(state => state.preferences);
  const { languages } = useAppSelector(state => state.language);
  const { userData } = useAppSelector(state => state.user);
  const [isLoading, setIsLoading] = useState(false);
  const [pickupText, setPickupText] = useState('');
  const pickupPreferences = useAppSelector(state => state.pickupPreferences);

  // Fetch languages from Redux on mount
  useEffect(() => {
    dispatch(fetchLanguages(userData?.deviceId));
  }, []);

  const clean = (text: string) => {
    const noNumbers = text.replace(/^\s*\d+[\.\)]\s*/g, '');
    const trimmed = noNumbers.replace(/['"“”‘’`«»‹›]/g, '').trim();

    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  };

  const handleSubmitPickup = async () => {
    if (pickupText.trim().length === 0) {
      return;
    }
    setIsLoading(true);
    try {
      const cleanedText = clean(pickupText);
      const response = await postData(
        ENDPOINTS.submitPickups,
        {
          pickupLine: cleanedText,
          lng: pickupPreferences.language,
          dia: pickupPreferences.dialect,
          deviceId: userData?.deviceId,
        },
        { 'x-device-id': userData?.deviceId },
      );
      console.log('Pickup line submitted successfully:', response.data.data);

      // Show success message
      showCustomToast(
        'success',
        'Thank you! Your pickup line has been submitted successfully.',
      );

      setPickupText('');
    } catch (error) {
      console.error('Error submitting pickup line:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ImageBackground
      source={IMAGES.PickupBackground}
      style={styles.appBackground}
      resizeMode="cover"
    >
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={false}
            scrollEnabled={!isLoading}
          >
            <TouchableWithoutFeedback
              onPress={() => Keyboard.dismiss()}
              accessible={false}
            >
              <View style={styles.safeArea}>
                <View style={styles.container}>
                  <View style={{ gap: verticalScale(36) }}>
                    {/* Header */}
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <CustomIcon
                        Icon={ICONS.BackArrowIcon}
                        height={40}
                        onPress={() => {
                          navigation.goBack();
                        }}
                        width={40}
                      />
                      <View
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          alignItems: 'center',
                        }}
                      >
                        <Image
                          source={
                            selectedGender === 'FEMALE'
                              ? IMAGES.FemaleAppLogo
                              : IMAGES.AppLogo
                          }
                          style={styles.appLogo}
                        />
                      </View>
                    </View>

                    <CustomMaskedText
                      text={'PickupLine.SUBMITPICKUPLINE'}
                      colors={[COLORS.white, COLORS.lightPink]}
                      textStyle={{
                        fontFamily: FONTS.syncopateBold,
                        fontSize: responsiveFontSize(24),
                      }}
                      start={{ x: 1.5, y: 0 }}
                      end={{ x: 1.5, y: 0.9 }}
                    />
                  </View>
                  {/* Dropdowns */}
                  <View style={styles.dropdownWrapper}>
                    {/* Language Dropdown */}
                    <View style={{ gap: verticalScale(10) }}>
                      <CustomText fontFamily="interMedium" fontSize={14}>
                        PickupLine.Language
                      </CustomText>

                      <TouchableOpacity
                        style={styles.dropdown}
                        activeOpacity={0.8}
                        onPress={() => {
                          if (!isLoading) {
                            triggerHaptic(HapticFeedbackTypes.selection);
                            refRBSheet.current?.open();
                          }
                        }}
                      >
                        <View style={styles.dropdownText}>
                          <CustomText
                            fontFamily="interMedium"
                            fontSize={14}
                            color={COLORS.white}
                            style={{ fontWeight: '600' }}
                          >
                            {languages.find(
                              l => l.value === pickupPreferences.language,
                            )?.label || t('LanguageModal.SelectLanguage')}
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
                    {pickupPreferences.language !== 'en' && (
                      <View style={{ gap: verticalScale(10) }}>
                        <CustomText fontFamily="interMedium" fontSize={14}>
                          PickupLine.Dialect
                        </CustomText>
                        <TouchableOpacity
                          style={styles.dropdown}
                          activeOpacity={0.8}
                          onPress={() => {
                            if (!isLoading) {
                              triggerHaptic(HapticFeedbackTypes.selection);
                              if (refRBSheet.current?.openDialect) {
                                refRBSheet.current?.openDialect();
                              } else {
                                refRBSheet.current?.open();
                              }
                            }
                          }}
                        >
                          <View style={styles.dropdownText}>
                            <CustomText
                              fontFamily="interMedium"
                              fontSize={14}
                              color={COLORS.white}
                              style={{ fontWeight: '600' }}
                            >
                              {arabicDialects.find(
                                d => d.value === pickupPreferences.dialect,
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
                  </View>
                  <View
                    style={[styles.inputContainer, { gap: verticalScale(10) }]}
                  >
                    <CustomText fontFamily="syncopateBold" fontSize={14}>
                      {t('PickupLine.LETSRIZZ')}
                    </CustomText>
                    <TextInput
                      maxFontSizeMultiplier={1}
                      style={styles.textInput1}
                      placeholder={t('PickupLine.EnterLine')}
                      placeholderTextColor={'#A1A1A1'}
                      multiline
                      textAlignVertical="top"
                      value={pickupText}
                      onChangeText={setPickupText}
                    />
                    <CustomText
                      fontFamily="interRegular"
                      fontSize={12}
                      color={COLORS.greyinput}
                    >
                      {t('PickupLine.ReviewedByAdmmin')}
                    </CustomText>
                  </View>
                </View>
                <View style={{ marginVertical: verticalScale(10) }}>
                  <PrimaryButton
                    title={t('PickupLine.SUBMIT')}
                    onPress={handleSubmitPickup}
                    style={{
                      width: '100%',
                      borderRadius: 50,
                    }}
                    disabled={pickupText.trim().length === 0}
                    isLoading={isLoading}
                  />
                </View>
              </View>
            </TouchableWithoutFeedback>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      <PickupsPreferences
        ref={refRBSheet}
        hideGender={true}
        updateOnCrossClick={true}
        onCrossClick={preferences => {
          console.log('SubmitPickups preferences updated:', preferences);
        }}
      />
    </ImageBackground>
  );
};

export default SubmitPickups;
