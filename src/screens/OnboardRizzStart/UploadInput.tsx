import { useNavigation } from '@react-navigation/native';
import { t } from 'i18next';
import React, { useState } from 'react';
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { HapticFeedbackTypes } from 'react-native-haptic-feedback';
import { launchImageLibrary } from 'react-native-image-picker';
import FONTS from '../../assets/fonts';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import CustomIcon from '../../components/CustomIcon';
import CustomMaskedText from '../../components/CustomMaskedText';
import { CustomText } from '../../components/CustomText';
import { KeyboardAvoidingContainer } from '../../components/KeyboardAvoidingComponent';
import PrimaryButton from '../../components/PrimaryButton';
import ReusableLoader from '../../components/ReusableLoader';
import { useNetwork } from '../../Context/NetworkProvider';
import { logOnboardingUploadAction } from '../../Firebase/AnalyticsService';
import {
  setManualContext,
  setManualMessage,
} from '../../redux/slices/ManualEntrySlice';
import { setUploadedImage } from '../../redux/slices/UploadSlice';
import { RootState, useAppDispatch, useAppSelector } from '../../redux/store';
import COLORS from '../../utils/Colors';
import { triggerHaptic } from '../../utils/Haptics';
import { useChangingText } from '../../utils/Helpers';
import {
  horizontalScale,
  hp,
  responsiveFontSize,
  verticalScale,
  wp,
} from '../../utils/Metrics';

interface Props {
  onManualStateChange?: (isOpen: boolean) => void;
  onManualTextEntered?: (hasText: boolean) => void;
}

const loadingMessages = [
  'PickupLine.Cooking',
  'PickupLine.TextGame',
  'PickupLine.Optimizing',
  'PickupLine.Strategizing',
  'PickupLine.Crafting',
  'PickupLine.Finalizing',
];

const UploadInput: React.FC<Props> = ({
  onManualStateChange,
  onManualTextEntered,
}) => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const { isConnected, checkConnection } = useNetwork();
  const { message, context } = useAppSelector(s => s.manualEntry);
  const { selectedLanguage } = useAppSelector((s: RootState) => s.preferences);
  const { uploadedImage } = useAppSelector(s => s.upload);

  const [activeIndex, setActiveIndex] = useState<number>(uploadedImage ? 2 : 0);
  const [isGenerating, setIsGenerating] = useState(false);
  const changingLoadingText = useChangingText(loadingMessages, 2000);
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const handleImagePick = () => {
    triggerHaptic(HapticFeedbackTypes.impactLight);

    if (!isConnected) {
      checkConnection();
      return;
    }

    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, response => {
      if (response.didCancel || response.errorCode) return;

      const uri = response.assets?.[0]?.uri;
      if (!uri) return;

      let assetUri = uri;
      if (Platform.OS === 'android' && !uri.startsWith('file://')) {
        assetUri = `file://${uri}`;
      }

      dispatch(setUploadedImage(assetUri));
      logOnboardingUploadAction('uploaded');
      navigation.replace('newPaywall', {
        previousScreen: 'onboarding',
      });
    });
  };

  const hasManualText = (message?.trim().length || context?.trim().length) > 0;

  return (
    <KeyboardAvoidingContainer>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={{ gap: Platform.OS === 'ios' ? 0 : verticalScale(30) }}>
          <View>
            {activeIndex === 1 ? (
              <View
                style={{
                  gap: verticalScale(30),
                  paddingHorizontal: horizontalScale(20),
                }}
              >
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => {
                    if (isGenerating) return; // Disable back button while loading
                    triggerHaptic(HapticFeedbackTypes.selection);
                    setActiveIndex(0);
                    onManualStateChange?.(false);
                  }}
                  disabled={isGenerating}
                >
                  <CustomIcon
                    Icon={ICONS.ArrowBackIcon}
                    height={30}
                    width={30}
                    style={isGenerating ? { opacity: 0.5 } : {}}
                  />
                </TouchableOpacity>

                <View>
                  <CustomText
                    fontFamily="syncopateBold"
                    fontSize={36}
                    style={styles.title}
                  >
                    Onboarding.EnterChat
                  </CustomText>
                  <CustomMaskedText
                    text="Onboarding.MANUALLY"
                    colors={[COLORS.white, COLORS.lightPink]}
                    textStyle={styles.titleMasked}
                    start={{ x: 1.5, y: 0 }}
                    end={{ x: 1.5, y: 0.5 }}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.textWrapper}>
                <View style={{ alignItems: 'center' }}>
                  <CustomText
                    fontFamily="syncopateBold"
                    fontSize={34}
                    style={styles.title}
                  >
                    Onboarding.LetsGiveShot
                  </CustomText>
                  <CustomMaskedText
                    text="Onboarding.Shot"
                    colors={[COLORS.white, COLORS.lightPink]}
                    textStyle={styles.titleMasked}
                    start={{ x: 1.5, y: 0 }}
                    end={{ x: 1.5, y: 0.5 }}
                  />
                </View>
              </View>
            )}
          </View>

          {activeIndex === 0 && (
            <View style={styles.uploadBox}>
              <View style={styles.imageRow}>
                <Image
                  source={IMAGES.StartChat}
                  resizeMode="contain"
                  style={styles.image}
                />
                <Image
                  source={IMAGES.InputHeart}
                  resizeMode="contain"
                  style={styles.image}
                />
              </View>

              <PrimaryButton
                title={'ShareFeedback.uploadScreenShot'}
                onPress={handleImagePick}
                gradientStyle={styles.getStartedButton}
              />

              <View style={styles.orContainer}>
                <CustomText
                  fontFamily="syncopateBold"
                  fontSize={14}
                  color={COLORS.inputGrey}
                  style={styles.centerText}
                >
                  Onboarding.OR
                </CustomText>
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic(HapticFeedbackTypes.selection);
                    setActiveIndex(1);
                    onManualStateChange?.(true);
                  }}
                >
                  {/* text="Onboarding.EnterMannual" */}
                  <CustomMaskedText
                    text="Onboarding.EnterMannual"
                    colors={[COLORS.white, COLORS.lightPink]}
                    textStyle={styles.titleMasked1}
                    start={{ x: 1.5, y: 0 }}
                    end={{ x: 1.5, y: 0.5 }}
                  />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* {uploadedImage && activeIndex === 2 && (
            <View
              style={[
                styles.imageWrapper,
                {
                  marginTop:
                    Platform.OS === 'ios' ? insets.top : verticalScale(5),
                  bottom: selectedLanguage === 'ar' ? verticalScale(10) : 0,
                },
              ]}
            >
              <TouchableOpacity activeOpacity={0.8} onPress={() => {}}>
                <Image
                  key={uploadedImage}
                  source={{ uri: uploadedImage }}
                  style={styles.chatImage}
                  resizeMode="cover"
                />
              </TouchableOpacity>

              <Image source={IMAGES.EllipseImage} style={styles.ellipseLarge} />
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.removeButton}
                onPress={handleRemoveImage}
              >
                <CustomText
                  fontFamily="syncopateBold"
                  fontSize={14}
                  color={COLORS.lightPink}
                >
                  Onboarding.RemoveImage
                </CustomText>
              </TouchableOpacity>
            </View>
          )} */}

          {activeIndex === 1 && (
            <View
              style={{
                marginBottom: verticalScale(30),
                gap: verticalScale(20),
              }}
            >
              <View style={[styles.inputContainer, { gap: verticalScale(10) }]}>
                <CustomText
                  fontFamily="syncopateBold"
                  fontSize={14}
                  style={{ letterSpacing: 0.5 }}
                >
                  AddManually.THEIRMESSAGE
                </CustomText>
                <TextInput
                  style={styles.textInput}
                  value={message}
                  onChangeText={text => {
                    dispatch(setManualMessage(text));
                    onManualTextEntered?.(text.trim().length > 0);
                  }}
                  placeholder={t('AddManually.TextInputPlaceHolder')}
                  placeholderTextColor={COLORS.subtitle}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              <View
                style={[styles.inputContainer1, { gap: verticalScale(10) }]}
              >
                <CustomText
                  fontFamily="syncopateBold"
                  fontSize={14}
                  style={{ letterSpacing: 0.5 }}
                >
                  AddManually.OptionalContext
                </CustomText>
                <TextInput
                  style={styles.textInput1}
                  value={context}
                  onChangeText={text => {
                    dispatch(setManualContext(text));
                    onManualTextEntered?.(
                      text.trim().length > 0 || message.trim().length > 0,
                    );
                  }}
                  placeholder={t('AddManually.PlaceHolderText')}
                  placeholderTextColor={COLORS.subtitle}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              {isGenerating && (
                <View
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: verticalScale(15),
                    paddingVertical: verticalScale(20),
                    paddingHorizontal: horizontalScale(20),
                  }}
                >
                  <CustomText
                    fontFamily="syncopateBold"
                    fontSize={14}
                    color={COLORS.grey}
                    style={{ textAlign: 'center' }}
                  >
                    {changingLoadingText}
                  </CustomText>
                  <ReusableLoader />
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {activeIndex === 1 && !isGenerating && (
        <PrimaryButton
          title={'ShareFeedback.grenerateRizz'}
          onPress={() => {
            triggerHaptic(HapticFeedbackTypes.selection);
            setIsGenerating(true);
            timerRef.current = setTimeout(() => {
              setIsGenerating(false);
              logOnboardingUploadAction('manual');
              navigation.replace('newPaywall', {
                previousScreen: 'onboarding',
              });
            }, 3500); // 3.5 seconds
          }}
          gradientStyle={styles.getStartedButton1}
          disabled={!hasManualText}
        />
      )}
      {activeIndex === 2 && (
        <PrimaryButton
          title={'ShareFeedback.grenerateRizz'}
          onPress={() => {
            triggerHaptic(HapticFeedbackTypes.selection);
            navigation.replace('newPaywall', {
              previousScreen: 'onboarding',
            });
          }}
          gradientStyle={styles.getStartedButton}
        />
      )}
      {activeIndex === 0 && (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            triggerHaptic(HapticFeedbackTypes.selection);
            logOnboardingUploadAction('skipped');
            navigation.replace('newPaywall', {
              image: '',
              isFrom: 'onboard',
              previousScreen: 'onboarding',
            });
          }}
          style={{ marginTop: verticalScale(10) }}
        >
          <CustomText
            fontFamily="syncopateBold"
            fontSize={14}
            color={'#8C8C8C'}
            style={{ textAlign: 'center' }}
          >
            ShareFeedback.Skip
          </CustomText>
        </TouchableOpacity>
      )}
    </KeyboardAvoidingContainer>
  );
};

export default UploadInput;

const styles = StyleSheet.create({
  textWrapper: {
    paddingHorizontal: horizontalScale(20),
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  title: { textAlign: 'center' },
  subtitle: {
    fontSize: responsiveFontSize(16),
    textAlign: 'center',
    marginTop: verticalScale(5),
  },
  titleMasked: {
    fontFamily: FONTS.syncopateBold,
    fontSize: responsiveFontSize(34),
    textAlign: 'center',
  },
  titleMasked1: {
    fontFamily: FONTS.syncopateBold,
    fontSize: responsiveFontSize(14),
    textAlign: 'center',
  },
  uploadBox: {
    padding: verticalScale(20),
    borderRadius: 23,
    backgroundColor: '#FFFFFF10',
    marginHorizontal: horizontalScale(20),
    alignItems: 'center',
    gap: verticalScale(24),
    bottom: Platform.OS === 'ios' ? verticalScale(0) : verticalScale(20),
    marginVertical: verticalScale(30),
  },
  imageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(5),
  },
  image: {
    height: hp(25),
    width: wp(40),
  },
  orContainer: {
    gap: verticalScale(24),
  },
  centerText: { textAlign: 'center' },
  imageWrapper: {
    alignItems: 'center',
    gap: verticalScale(10),
  },

  ellipseLarge: {
    width: '70%',
    height: 43,
    resizeMode: 'contain',
    alignSelf: 'center',
  },
  chatImage: {
    width: wp(45),
    height: hp(42),
    borderRadius: 20,
  },
  removeButton: {
    marginTop: verticalScale(10),
  },
  inputContainer: {
    borderRadius: 10,
    paddingHorizontal: horizontalScale(20),
    marginTop: Platform.OS === 'ios' ? verticalScale(30) : 0,
  },
  inputContainer1: {
    borderRadius: 10,
    paddingHorizontal: horizontalScale(20),
    marginTop: Platform.OS === 'ios' ? verticalScale(5) : 0,
  },
  textInput: {
    minHeight: verticalScale(90),
    padding: verticalScale(15),
    borderWidth: 1,
    borderColor: COLORS.borderColor,
    borderRadius: 12,
    color: COLORS.white,
    fontFamily: FONTS.regular,
    fontSize: 16,
    maxHeight: verticalScale(100),
    letterSpacing: 0.5,
    backgroundColor: '#ffffff10',
  },
  textInput1: {
    minHeight: verticalScale(90),
    padding: verticalScale(15),
    borderWidth: 1,
    borderColor: COLORS.borderColor,
    borderRadius: 12,
    color: COLORS.white,
    fontFamily: FONTS.regular,
    fontSize: 16,
    maxHeight: verticalScale(80),
    letterSpacing: 0.5,
    backgroundColor: '#ffffff10',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  getStartedButton: {
    borderRadius: 40,
    width: '100%',
  },
  getStartedButton1: {
    borderRadius: 40,
    width: '90%',
    alignSelf: 'center',
  },
});
