// Utility function to clean string and capitalize first letter
function cleanAndCapitalize(str: string): string {
  if (!str) return '';
  const cleaned = str
    .replace(/["'`""''‚„‛‟«»‹›〝〞〟＂＇❝❞❮❯⹂→←⇨⇦⇧⇩]/g, '')
    .trim();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}
import Clipboard from '@react-native-clipboard/clipboard';
import { t } from 'i18next';
import React, { FC, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  ImageBackground,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { HapticFeedbackTypes } from 'react-native-haptic-feedback';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import CustomIcon from '../../components/CustomIcon';
import { CustomText } from '../../components/CustomText';
import { KeyboardAvoidingContainer } from '../../components/KeyboardAvoidingComponent';
import Preferences from '../../components/Modal/Preferences';
import PrimaryButton from '../../components/PrimaryButton';
import ReusableLoader from '../../components/ReusableLoader';
import { useNetwork } from '../../Context/NetworkProvider';
import { usePreferencesManager } from '../../hooks/usePreferencesManager';
import { useAppSelector } from '../../redux/store';
import ENDPOINTS from '../../service/ApiEndpoints';
import { postData } from '../../service/ApiService';
import { AddManuallyProps } from '../../typings/routes';
import { RBSheetRef } from '../../typings/type';
import COLORS from '../../utils/Colors';
import { triggerHaptic } from '../../utils/Haptics';
import { showCustomToast, useChangingText } from '../../utils/Helpers';
import { horizontalScale, verticalScale } from '../../utils/Metrics';
import styles from './styles';
import PreferencesSettings from '../../components/Modal/PreferencesSettings';

export interface ManualMessageApiResponse {
  reply: string[];
  translatedText: string[];
}

const messages = [
  'PickupLine.Cooking',
  'PickupLine.TextGame',
  'PickupLine.Optimizing',
  'PickupLine.Strategizing',
  'PickupLine.Crafting',
  'PickupLine.Finalizing',
];

const AddManually: FC<AddManuallyProps> = ({ navigation, route }) => {
  const refRBSheet = useRef<RBSheetRef>(null);
  const [message, setMessage] = useState('');
  const [context, setContext] = useState('');
  const [isGenerated, setIsGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [replies, setReplies] = useState<string[]>([]);
  const [translations, setTranslations] = useState<string[]>([]);
  const [displayedReplies, setDisplayedReplies] = useState<string[]>([]);
  const [displayedTranslations, setDisplayedTranslations] = useState<string[]>(
    [],
  );

  const [textChanged, setTextChanged] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  // Track whether message specifically changed (vs just context)
  const previousMessageRef = useRef<string>('');
  const previousContextRef = useRef<string>('');
  const onlyContextChangedRef = useRef<boolean>(false);
  const isInitializedRef = useRef<boolean>(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Use the unified preferences manager hook
  const { preferences } = usePreferencesManager();
  const {
    selectedLanguage,
    selectedGender,
    selectedDialect,
    selectedTrait,
    genZMode,
  } = preferences;

  const { userData } = useAppSelector(state => state.user);
  const changingLoadingText = useChangingText(messages, 2000);
  const [showCancelButton, setShowCancelButton] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const { isFromOnboard } = route.params || {};

  const { message: savedMessage, context: savedContext } = useAppSelector(
    state => state.manualEntry,
  );

  const { resetPreferencesChanged } = usePreferencesManager();

  const { isConnected, checkConnection } = useNetwork();

  // Utility function to clean string and capitalize first letter
  function cleanAndCapitalize(str: string): string {
    if (!str) return '';
    const cleaned = str
      .replace(/["'`""''‚„‛‟«»‹›〝〞〟＂＇❝❞❮❯⹂→←⇨⇦⇧⇩]/g, '')
      .trim();
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  const handleGenerateReplies = async (options?: {
    isPreferenceChange?: boolean;
    shouldResetDisplayed?: boolean;
    showFullLoader?: boolean;
  }) => {
    const {
      isPreferenceChange = false,
      shouldResetDisplayed = true,
      showFullLoader = true,
    } = options || {};

    triggerHaptic(HapticFeedbackTypes.impactLight);

    if (!userData?.isSubscribed) {
      navigation.navigate('newPaywall', { previousScreen: 'addManually' });
      return;
    }

    // 🛜 Check internet first
    if (!isConnected) {
      checkConnection();
      return;
    }

    if (shouldResetDisplayed) {
      setDisplayedReplies([]);
      setDisplayedTranslations([]);
    }

    previousMessageRef.current = message;
    previousContextRef.current = context;

    if (!message.trim()) {
      triggerHaptic(HapticFeedbackTypes.notificationError);
      showCustomToast('error', 'Please enter a message.');
      return;
    }

    try {
      if (showFullLoader) {
        setLoading(true);
      } else {
        setIsFetching(true);
      }

      const payload = { message, context };

      const response = await postData<ManualMessageApiResponse>(
        ENDPOINTS.ManualMessage,
        payload,
        { 'x-device-id': userData?.deviceId },
      );

      if (response?.data?.success && response?.data?.data?.reply) {
        triggerHaptic(HapticFeedbackTypes.notificationSuccess);

        // Handle replies - if single string with multiple items, split them
        let repliesArray = response.data.data.reply;
        if (
          Array.isArray(repliesArray) &&
          repliesArray.length > 0 &&
          typeof repliesArray[0] === 'string'
        ) {
          // Check if the single string contains numbered replies (e.g., "١. text\n٢. text\n...")
          const singleReply = repliesArray[0];
          if (singleReply.includes('\n')) {
            // Split by newline and filter out empty lines
            repliesArray = singleReply
              .split('\n')
              .filter(line => line.trim().length > 0);
          }
        }

        const newReplies = repliesArray.slice(0, 10);
        const newTranslations = (response.data.data.translatedText || []).slice(
          0,
          10,
        );

        // Handle based on scenario
        if (isPreferenceChange || shouldResetDisplayed) {
          // Preference changed - replace all replies
          setReplies(newReplies);
          setTranslations(newTranslations);
          setIsGenerated(true);
        } else {
          // Appending new replies (all shown, regenerate)
          // Filter out duplicates
          // const filteredNewReplies = newReplies.filter(
          //   reply => !replies.includes(reply),
          // );
          // const filteredNewTranslations = newTranslations.filter(
          //   (trans, index) => !replies.includes(newReplies[index]),
          // );

          // Only append if there are new unique replies
          if (newReplies.length > 0) {
            setReplies(prev => [...prev, ...newReplies]);
            setTranslations(prev => [...prev, ...newTranslations]);
            setIsGenerated(true);

            // Show first new reply from the new batch
            const firstNewReply = newReplies[0];
            const firstNewTrans = newTranslations[0] || null;
            setDisplayedReplies(prev => [firstNewReply, ...prev]);
            if (firstNewTrans) {
              setDisplayedTranslations(prev => [firstNewTrans, ...prev]);
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request cancelled by user');
      } else {
        checkConnection();
        if (!isConnected) {
          showCustomToast('error', 'No Internet Connection.');
        } else {
          console.log('error', error?.message || 'An error occurred.');
        }
        console.log('Error in handleGenerateReplies:', error?.message || error);
      }
    } finally {
      setLoading(false);
      setIsFetching(false);
      setShowCancelButton(false);
      resetPreferencesChanged();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const handleInitialGenerate = async () => {
    // First click on "Rizz Reply" button - generate initial batch
    await handleGenerateReplies({
      isPreferenceChange: false,
      shouldResetDisplayed: true,
      showFullLoader: true,
    });
  };

  const handleRegenerateNextBatch = async () => {
    triggerHaptic(HapticFeedbackTypes.impactMedium);

    // User clicked "Regenerate" button to show next batch
    const alreadyShown = displayedReplies.length;

    if (alreadyShown < replies.length) {
      // Show next reply with delay
      setIsFetching(true);
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsFetching(false);

      const nextIndex = alreadyShown;
      const nextReply = replies[nextIndex];
      const nextTrans = translations?.[nextIndex] || null;

      setDisplayedReplies(prev => [nextReply, ...prev]);
      if (nextTrans) {
        setDisplayedTranslations(prev => [nextTrans, ...prev]);
      }
    } else {
      // All replies shown, fetch new batch
      await handleGenerateReplies({
        isPreferenceChange: false,
        shouldResetDisplayed: false,
        showFullLoader: false,
      });
    }
  };

  const handlePreferencesChange = async () => {
    // When preferences change, do a full reset and regenerate
    await handleGenerateReplies({
      isPreferenceChange: true,
      shouldResetDisplayed: true,
      showFullLoader: true,
    });
  };

  useEffect(() => {
    if (isFromOnboard === 'newPaywall') {
      setMessage(savedMessage || '');
      setContext(savedContext || '');
    }
  }, [isFromOnboard, savedMessage, savedContext]);

  // Initialize refs with current values
  useEffect(() => {
    previousMessageRef.current = message;
    previousContextRef.current = context;
  }, []);

  // Clear stale data when preferences change
  useEffect(() => {
    setReplies([]);
    setTranslations([]);
    setDisplayedReplies([]);
    setDisplayedTranslations([]);
    setIsGenerated(false);
    // Don't reset isGenerated here - only reset it when we actually clear replies in handleCancel
    previousMessageRef.current = message;
    previousContextRef.current = context;
  }, [
    selectedLanguage,
    selectedGender,
    selectedDialect,
    selectedTrait,
    genZMode,
  ]);

  // Reset replies when message text changes (user types in THEIR MESSAGE field)
  useEffect(() => {
    if (!isInitializedRef.current) {
      isInitializedRef.current = true;
      previousMessageRef.current = message;
      return;
    }

    if (message !== previousMessageRef.current) {
      // Message actually changed, reset replies and isGenerated
      setReplies([]);
      setTranslations([]);
      setDisplayedReplies([]);
      setDisplayedTranslations([]);
      setIsGenerated(false);
      previousMessageRef.current = message;
    }
  }, [message]);

  // Auto-show first reply when replies update (only show first reply initially)
  useEffect(() => {
    if (replies.length > 0 && displayedReplies.length === 0) {
      // First time - show only first reply
      const firstReply = replies[0];
      const firstTrans = translations?.[0] || null;
      setDisplayedReplies([firstReply]);
      if (firstTrans) {
        setDisplayedTranslations([firstTrans]);
      }
    }
  }, [replies, displayedReplies]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <ImageBackground
      source={IMAGES.AppBackground}
      style={styles.appBackground}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingContainer>
          <View style={{ flex: 1 }}>
            <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
              <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                  <CustomIcon
                    Icon={ICONS.Sliders}
                    height={32}
                    width={32}
                    onPress={() => {
                      if (!loading) {
                        refRBSheet.current?.open();
                      }
                    }}
                  />
                  <Image
                    source={
                      selectedGender === 'FEMALE'
                        ? IMAGES.FemaleAppLogo
                        : IMAGES.AppLogo
                    }
                    style={styles.appLogo}
                  />
                  <CustomIcon
                    Icon={ICONS.CrossIcon}
                    height={32}
                    width={32}
                    onPress={() => {
                      if (isFromOnboard === 'newPaywall') {
                        triggerHaptic(HapticFeedbackTypes.impactLight);
                        navigation?.getParent()?.reset({
                          index: 0,
                          routes: [
                            {
                              name: 'HomeStack',
                              params: { screen: 'homeScreen' },
                            },
                          ],
                        });
                      } else {
                        triggerHaptic(HapticFeedbackTypes.impactLight);
                        navigation.goBack();
                      }
                    }}
                  />
                </View>

                <View
                  style={{
                    gap: verticalScale(20),
                  }}
                >
                  {/* Their Message Section */}
                  <View
                    style={[styles.inputContainer, { gap: verticalScale(10) }]}
                  >
                    <CustomText
                      fontFamily="syncopateBold"
                      fontSize={14}
                      style={{ letterSpacing: 0.5 }}
                    >
                      AddManually.THEIRMESSAGE
                    </CustomText>
                    <TextInput
                      maxFontSizeMultiplier={1}
                      style={styles.textInput}
                      value={message}
                      editable={!loading}
                      onChangeText={text => {
                        setMessage(text);
                        setTextChanged(true);
                      }}
                      placeholder={t('AddManually.TextInputPlaceHolder')}
                      // placeholder={t('Paste or type thier last message here')}
                      placeholderTextColor={COLORS.subtitle}
                      multiline
                      textAlignVertical="top"
                    />
                  </View>

                  {/* Context Section */}
                  <View
                    style={[styles.inputContainer, { gap: verticalScale(10) }]}
                  >
                    <CustomText
                      fontFamily="syncopateBold"
                      fontSize={14}
                      style={{ letterSpacing: 0.5 }}
                    >
                      AddManually.OptionalContext
                    </CustomText>
                    <TextInput
                      maxFontSizeMultiplier={1}
                      style={styles.textInput1}
                      value={context}
                      editable={!loading}
                      onChangeText={text => {
                        setContext(text);
                        setTextChanged(true);
                      }}
                      placeholder={t('AddManually.PlaceHolderText')}
                      placeholderTextColor={COLORS.subtitle}
                      multiline
                      textAlignVertical="top"
                    />
                  </View>
                  {/* // Show all replies in FlatList */}
                  {replies.length > 0 || loading ? (
                    <View>
                      {loading ? (
                        <View style={styles.cookingLoaderContainer}>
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
                      ) : (
                        <>
                          {/* Regenerate button at top */}
                          {isGenerated && !loading && (
                            <View style={{ marginBottom: verticalScale(15) }}>
                              <PrimaryButton
                                title={t('AddManually.REGENERATE')}
                                onPress={() => {
                                  if (!isFetching) {
                                    handleRegenerateNextBatch();
                                  }
                                }}
                                leftIcon={{
                                  Icon: ICONS.rotateIcon,
                                  height: 24,
                                  width: 24,
                                }}
                                style={{ width: '100%' }}
                                gradientStyle={{
                                  width: '100%',
                                  alignSelf: 'center',
                                  borderRadius: 100,
                                }}
                                bgColor={[COLORS.white, COLORS.lightPink]}
                                textColor={COLORS.darkVoiletShade}
                                isLoading={isFetching}
                                loaderColor={COLORS.darkVoiletShade}
                              />
                            </View>
                          )}

                          <View
                            style={{
                              borderTopWidth: 1,
                              borderColor: COLORS.linearVoilet,
                              paddingBottom: verticalScale(20),
                            }}
                          />

                          {/* FlatList of replies */}
                          <FlatList
                            data={displayedReplies}
                            keyExtractor={(_, index) => index.toString()}
                            showsVerticalScrollIndicator={false}
                            bounces={false}
                            scrollEnabled={false}
                            renderItem={({ item, index }) => (
                              <LinearGradient
                                colors={[
                                  COLORS.lightVoilet,
                                  COLORS.darkVoiletShade,
                                  COLORS.darkVoiletShade,
                                  COLORS.darkVoiletShade,
                                ]}
                                start={{ x: 0, y: 1 }}
                                end={{ x: 0, y: 0 }}
                                style={{
                                  borderRadius: 12,
                                  // minHeight: verticalScale(100),
                                  marginBottom: verticalScale(12),
                                  borderWidth: 0.5,
                                  borderColor: COLORS.linearVoilet,
                                  justifyContent: 'center',
                                }}
                              >
                                <View
                                  style={{
                                    paddingVertical: verticalScale(12),
                                    paddingHorizontal: horizontalScale(16),
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                  }}
                                >
                                  <View style={{ width: '70%' }}>
                                    <CustomText
                                      fontFamily="medium"
                                      fontSize={20}
                                    >
                                      {cleanAndCapitalize(item)}
                                    </CustomText>
                                    {selectedLanguage &&
                                      selectedLanguage.toLowerCase() !==
                                        'english' &&
                                      displayedTranslations.length > 0 &&
                                      displayedTranslations[index] && (
                                        <CustomText
                                          isTranslate={false}
                                          fontFamily="interRegular"
                                          fontSize={12}
                                          color={COLORS.greyVarient}
                                          style={{
                                            marginTop: verticalScale(10),
                                          }}
                                        >
                                          {`Translation: ${displayedTranslations[index]}`}
                                        </CustomText>
                                      )}
                                  </View>
                                  <TouchableOpacity
                                    onPress={() => {
                                      triggerHaptic(
                                        HapticFeedbackTypes.notificationSuccess,
                                      );
                                      Clipboard.setString(item);
                                      showCustomToast('success', 'COPIED');

                                      setCopiedIndex(index);

                                      setTimeout(() => {
                                        setCopiedIndex(null);
                                      }, 2000);
                                    }}
                                    activeOpacity={0.8}
                                  >
                                    <CustomIcon
                                      Icon={
                                        copiedIndex === index
                                          ? ICONS.RightIcon
                                          : ICONS.darkCopyIcon
                                      }
                                      height={copiedIndex === index ? 48 : 48}
                                      width={copiedIndex === index ? 48 : 48}
                                    />
                                  </TouchableOpacity>
                                </View>
                              </LinearGradient>
                            )}
                          />
                        </>
                      )}
                    </View>
                  ) : null}
                </View>
              </View>
            </ScrollView>
          </View>

          <View
            style={{
              gap: verticalScale(10),
              marginTop: verticalScale(20),
            }}
          >
            {!isGenerated && !loading && (
              <PrimaryButton
                title={t('AddManually.RIZZREPLY')}
                onPress={handleInitialGenerate}
                leftIcon={
                  !isGenerated
                    ? undefined
                    : {
                        Icon: ICONS.RotateIcon,
                      }
                }
                style={{ width: '100%' }}
                gradientStyle={{
                  width: '90%',
                  alignSelf: 'center',
                  borderRadius: 50,
                }}
                disabled={loading}
              />
            )}
          </View>
        </KeyboardAvoidingContainer>
        <PreferencesSettings
          ref={refRBSheet}
          hideGender={true}
          updateOnCrossClick={true}
          onCrossClick={() => {
            handlePreferencesChange();
          }}
        />
        {/* <Preferences
          ref={refRBSheet}
          hideGender={true}
          updateOnCrossClick={true}
          onCrossClick={() => {
            handlePreferencesChange();
          }}
        /> */}
      </SafeAreaView>
    </ImageBackground>
  );
};

export default AddManually;
