import Clipboard from '@react-native-clipboard/clipboard';
import { useIsFocused } from '@react-navigation/native';
import { t } from 'i18next';
import React, { FC, useEffect, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  Easing,
  FlatList,
  Image,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import BackgroundActions from 'react-native-background-actions';
import { HapticFeedbackTypes } from 'react-native-haptic-feedback';
import { launchImageLibrary } from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import CustomIcon from '../../components/CustomIcon';
import { CustomText } from '../../components/CustomText';
import PreferencesSettings from '../../components/Modal/PreferencesSettings';
import PrimaryButton from '../../components/PrimaryButton';
import ReusableLoader from '../../components/ReusableLoader';
import { useNetwork } from '../../Context/NetworkProvider';
import { setResponseData } from '../../redux/slices/ResponseSlice';
import { useAppSelector } from '../../redux/store';
import ENDPOINTS from '../../service/ApiEndpoints';
import { postFormData } from '../../service/ApiService';
import { UploadScreenShotProps } from '../../typings/routes';
import { RBSheetRef } from '../../typings/type';
import COLORS from '../../utils/Colors';
import { triggerHaptic } from '../../utils/Haptics';
import { showCustomToast, useChangingText } from '../../utils/Helpers';
import { verticalScale } from '../../utils/Metrics';
import styles from './styles';

export interface getDataByImageApiResponse {
  reply: {
    replies: string[];
    translatedText: string[];
  };
}

const messages = [
  'PickupLine.Cooking',
  'PickupLine.TextGame',
  'PickupLine.Optimizing',
  'PickupLine.Strategizing',
  'PickupLine.Crafting',
  'PickupLine.Finalizing',
];

const UploadScreenshot: FC<UploadScreenShotProps> = ({ navigation, route }) => {
  const { uploadedImage } = useAppSelector(state => state.upload);
  const refRBSheet = useRef<RBSheetRef>(null);
  const isFocused = useIsFocused();
  const dispatch = useDispatch();
  const { isFrom } = route.params;
  const [image, setImage] = useState<string | null>(
    route.params?.isFrom === 'newPaywall'
      ? uploadedImage
      : route.params?.image || null,
  );

  const [textInputValue, setTextInputValue] = useState<string>('');
  const [showFullImage, setShowFullImage] = useState(false);
  const {
    selectedLanguage,
    selectedDialect,
    selectedTrait,
    genZMode,
    selectedGender,
  } = useAppSelector((state: any) => state.preferences);
  const { userData } = useAppSelector(state => state.user);
  const hasLoadedOnce = useRef(false);
  const currentRequestId = useRef<string | null>(null);
  const lastProcessedUri = useRef<string | null>(null);
  const animatedValue = useRef(new Animated.Value(0)).current;
  const fadeInAnim = useRef(new Animated.Value(0)).current;
  const slideUpAnim = useRef(new Animated.Value(50)).current;
  const previousReplyCount = useRef(0);
  const previousContextRef = useRef<string>('');
  const currentBatchStartIndex = useRef(0);
  const currentBatchShown = useRef(0);
  const changingLoadingText = useChangingText(messages, 2000);
  const { isConnected, checkConnection } = useNetwork();
  const appState = useRef(AppState.currentState);
  const { replies: savedReplies, translations: savedTranslations } =
    useAppSelector(state => state.response);
  const hasResponseData = savedReplies?.length > 0;
  const [isLoading, setIsLoading] = useState(!hasResponseData);
  const [displayedReplies, setDisplayedReplies] = useState<string[]>([]);
  const [displayedTranslations, setDisplayedTranslations] = useState<string[]>(
    [],
  );
  const [isButtonLoading, setIsButtonLoading] = useState(false);
  const imageScale = useRef(new Animated.Value(1)).current;
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Utility function to clean string and capitalize first letter
  function cleanAndCapitalize(str: string): string {
    if (!str) return '';
    const cleaned = str
      .replace(/["'`""''‚„‛‟«»‹›〝〞〟＂＇❝❞❮❯⹂→←⇨⇦⇧⇩]/g, '')
      .trim();
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  const float1 = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, -15, 0],
  });
  const float2 = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 15, 0],
  });
  const float3 = animatedValue.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -10, 0, 10, 0],
  });

  const rotate1 = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '15deg', '0deg'],
  });
  const rotate2 = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '-20deg', '0deg'],
  });
  const rotate3 = animatedValue.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: ['0deg', '10deg', '0deg', '-10deg', '0deg'],
  });

  // Calculate dynamic image height based on number of displayed replies
  const getImageHeight = () => {
    const replyCount = displayedReplies.length;
    if (replyCount === 0 || replyCount === 1) {
      return 269; // Original size for 1st response
    } else if (replyCount === 2) {
      return 220; // Shrink for 2nd response
    } else if (replyCount === 3) {
      return 170; // More shrink for 3rd response
    } else {
      return 120; // Minimum size for 4th and beyond, then scroll
    }
  };

  // Calculate dynamic ellipse width based on number of displayed replies
  const getEllipseWidth = () => {
    const replyCount = displayedReplies.length;
    if (replyCount === 0 || replyCount === 1) {
      return 230; // Original size for 1st response
    } else if (replyCount === 2) {
      return 170; // Shrink for 2nd response
    } else if (replyCount === 3) {
      return 140; // More shrink for 3rd response
    } else {
      return 100; // Minimum size for 4th and beyond
    }
  };

  // Calculate ellipse opacity - fade out as replies increase
  const getEllipseOpacity = () => {
    const replyCount = displayedReplies.length;
    if (replyCount <= 2) {
      return 1;
    } else if (replyCount === 3) {
      return 0.5;
    } else {
      return 0.2;
    }
  };

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;

    if (isLoading) {
      loop = Animated.loop(
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 4000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );
      loop.start();
    } else {
      animatedValue.stopAnimation(() => {
        animatedValue.setValue(0);
      });
    }

    return () => {
      loop?.stop?.();
    };
  }, [isLoading]);

  const processImage = async (uri: string) => {
    if (!userData?.isSubscribed) {
      setIsLoading(false);
      navigation.navigate('newPaywall', { previousScreen: 'uploadScreenShot' });
      return;
    }
    if (!uri) return;

    // Prevent duplicate requests for same uri
    if (lastProcessedUri.current === uri && savedReplies?.length) {
      return;
    }

    const requestId = Date.now().toString();
    currentRequestId.current = requestId;

    const executeUpload = async () => {
      setIsLoading(true);
      try {
        const formData = new FormData();
        formData.append('image', {
          uri,
          type: 'image/jpeg',
          name: `upload_${Date.now()}.jpg`,
        });

        const response = await postFormData<getDataByImageApiResponse>(
          ENDPOINTS.getResponseByImage,
          formData,
          {
            'x-device-id': userData?.deviceId,
          },
        );

        // if a newer request exists, ignore this one
        if (currentRequestId.current !== requestId) return;

        if (response?.data?.success) {
          triggerHaptic(HapticFeedbackTypes.notificationSuccess);
          const replies = (response.data.data.reply.replies || []).slice(0, 10);
          const translations = (
            response.data.data.reply.translatedText || []
          ).slice(0, 10);

          dispatch(setResponseData({ replies, translations }));

          // Always set first reply when processing image
          setDisplayedReplies([replies[0]]);
          if (translations.length > 0) {
            setDisplayedTranslations([translations[0]]);
          }

          setTextInputValue(''); // Clear context when preferences change and API hits

          // Reset batch tracking for fresh start
          currentBatchStartIndex.current = 0;
          currentBatchShown.current = 1;
          previousReplyCount.current = replies.length;

          // remember that we processed this URI successfully
          lastProcessedUri.current = uri;
        } else {
          console.warn(
            'processImage: api returned success:false',
            response?.data,
          );
          const apiErrorMsg =
            response?.data?.message ||
            'Failed to generate replies for the image.';
          showCustomToast('error', apiErrorMsg);
          setTimeout(() => {
            navigation.goBack();
          }, 3000);
        }
      } catch (err: any) {
        console.error('Error processing image:', err);
        let errorMsg = 'Unable to process image. Try again.';
        if (err?.message) {
          errorMsg = err.message;
        } else if (typeof err === 'string') {
          errorMsg = err;
        } else if (err?.status) {
          errorMsg = `Error ${err.status}: ${err.message || errorMsg}`;
        }
        await checkConnection();
        if (!isConnected) {
          showCustomToast(
            'error',
            'Connection lost. Please check your network.',
          );
          setTimeout(() => {
            navigation.goBack();
          }, 3000);
        } else {
          showCustomToast('error', errorMsg);
          setTimeout(() => {
            navigation.goBack();
          }, 3000);
        }
      } finally {
        if (currentRequestId.current === requestId) {
          setIsLoading(false);
        }
      }
    };

    if (Platform.OS === 'ios') {
      try {
        await BackgroundActions.start(() => executeUpload(), {
          taskName: 'ProcessingImage',
          taskTitle: 'Habibi Rizz',
          taskDesc: 'Analyzing screenshot...',
          taskIcon: { name: 'ic_launcher', type: 'mipmap' },
          linkingURI: 'habibi-rizz://screen/upload',
          progressBar: { max: 100, value: 0, indeterminate: true },
        });
      } catch (err) {
        console.log('Error starting background task:', err);
        await executeUpload();
      }
    } else {
      await executeUpload();
    }
  };

  const handleImagePick = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, response => {
      if (response.didCancel) return;
      if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
        return;
      }

      if (response.assets?.length) {
        const asset = response.assets[0];
        if (asset?.uri) {
          // 🆕 Reset state
          setImage(asset.uri);

          // Call API for new screenshot
          processImage(asset.uri);
        }
      }
    });
  };

  const handleGenerate = async () => {
    if (!userData?.isSubscribed) {
      navigation.navigate('newPaywall', { previousScreen: 'uploadScreenshot' });
      return;
    }
    Keyboard.dismiss();
    triggerHaptic(HapticFeedbackTypes.impactMedium);

    const currentReplies = savedReplies || [];
    const shownCount = displayedReplies.length;

    const hasNewContext = textInputValue.trim().length > 0;
    const contextChanged =
      hasNewContext && textInputValue.trim() !== previousContextRef.current;

    const executeApiCall = async (isNewContext: boolean) => {
      const requestId = Date.now().toString();
      currentRequestId.current = requestId;

      try {
        const formData = new FormData();
        formData.append('image', {
          uri: image,
          type: 'image/jpeg',
          name: `upload_${Date.now()}.jpg`,
        });

        const newContext = textInputValue.trim();
        if (newContext) {
          formData.append('context', newContext);
          previousContextRef.current = newContext;
        } else if (previousContextRef.current && !isNewContext) {
          formData.append('context', previousContextRef.current);
        }

        const response = await postFormData<getDataByImageApiResponse>(
          ENDPOINTS.getResponseByImage,
          formData,
          { 'x-device-id': userData?.deviceId },
        );

        if (currentRequestId.current !== requestId) return;

        if (response.data.success) {
          const newReplies = (response.data.data.reply.replies || []).slice(
            0,
            10,
          );
          const newTranslations = (
            response.data.data.reply.translatedText || []
          ).slice(0, 10);

          if (isNewContext) {
            const allReplies = [...newReplies, ...currentReplies];
            const allTranslations = [
              ...newTranslations,
              ...(savedTranslations || []),
            ];

            dispatch(
              setResponseData({
                replies: allReplies,
                translations: allTranslations,
              }),
            );
            setDisplayedReplies(prev => [newReplies[0], ...prev]);
            setDisplayedTranslations(prev => [newTranslations[0], ...prev]);

            currentBatchStartIndex.current = 0;
            currentBatchShown.current = 1;
            previousReplyCount.current = allReplies.length;
          } else {
            const allReplies = [...currentReplies, ...newReplies];
            const allTranslations = [
              ...(savedTranslations || []),
              ...newTranslations,
            ];

            dispatch(
              setResponseData({
                replies: allReplies,
                translations: allTranslations,
              }),
            );
            setDisplayedReplies(prev => [newReplies[0], ...prev]);
            setDisplayedTranslations(prev => [newTranslations![0], ...prev]);

            currentBatchStartIndex.current = currentReplies.length;
            currentBatchShown.current = 1;
          }
        }
      } catch (err) {
        console.log('❌ Error:', err);
        showCustomToast('error', 'Oops! Something went wrong. Please retry');
      } finally {
        if (currentRequestId.current === requestId) {
          setIsButtonLoading(false);
        }
      }
    };

    if (contextChanged) {
      console.log('📝 New or changed context detected! Fetching new batch...');
      if (!image) return;

      setIsButtonLoading(true);

      // iOS: Use background actions
      if (Platform.OS === 'ios') {
        try {
          await BackgroundActions.start(() => executeApiCall(true), {
            taskName: 'GeneratingReplies',
            taskTitle: 'Habibi Rizz',
            taskDesc: 'Generating pickup lines...',
            taskIcon: { name: 'ic_launcher', type: 'mipmap' },
            linkingURI: 'habibi-rizz://screen/upload',
            progressBar: { max: 100, value: 0, indeterminate: true },
          });
        } catch (err) {
          console.log('Error starting background task:', err);
          await executeApiCall(true);
        }
      } else {
        // Android: Direct call (already working fine)
        await executeApiCall(true);
      }
      return;
    }

    const batchSize = 10;
    if (currentBatchShown.current < batchSize) {
      setIsButtonLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));

      const nextIndex =
        currentBatchStartIndex.current + currentBatchShown.current;
      setDisplayedReplies(prev => [currentReplies[nextIndex], ...prev]);
      if (savedTranslations?.[nextIndex]) {
        setDisplayedTranslations(prev => [
          savedTranslations![nextIndex],
          ...prev,
        ]);
      }

      currentBatchShown.current += 1;
      setIsButtonLoading(false);
      return;
    }

    if (!image) return;

    setIsButtonLoading(true);

    // iOS: Use background actions
    if (Platform.OS === 'ios') {
      try {
        await BackgroundActions.start(() => executeApiCall(false), {
          taskName: 'GeneratingReplies',
          taskTitle: 'Habibi Rizz',
          taskDesc: 'Generating pickup lines...',
          taskIcon: { name: 'ic_launcher', type: 'mipmap' },
          linkingURI: 'habibi-rizz://screen/upload',
          progressBar: { max: 100, value: 0, indeterminate: true },
        });
      } catch (err) {
        console.log('Error starting background task:', err);
        await executeApiCall(false);
      }
    } else {
      // Android: Direct call (already working fine)
      await executeApiCall(false);
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextState => {
      // Detect: backgrounding → active
      if (
        appState.current.match(/inactive|background/) &&
        nextState === 'active'
      ) {
        console.log('App returned from background');

        // Safety check: If image exists but no replies, re-process
        if (image && isLoading === false && !savedReplies?.length) {
          console.log('Re-processing image after app resume...');
          setIsLoading(true);
          processImage(image);
        }
      }

      appState.current = nextState;
    });

    return () => {
      subscription.remove();
    };
  }, [image, savedReplies, isLoading]);

  useEffect(() => {
    if (isFocused && image && hasLoadedOnce.current) {
      currentRequestId.current = null;
      // Clear only what's displayed to user
      setDisplayedReplies([]);
      setDisplayedTranslations([]);
      previousReplyCount.current = 0;
    }
  }, [
    isFocused,
    selectedLanguage,
    selectedDialect,
    selectedTrait,
    genZMode,
    selectedGender,
    image,
  ]);

  useEffect(() => {
    if (!isLoading) {
      fadeInAnim.setValue(0);
      slideUpAnim.setValue(50);

      // 🪄 Run both slide and fade animations together
      Animated.parallel([
        Animated.spring(slideUpAnim, {
          toValue: 0,
          friction: 5,
          useNativeDriver: true,
        }),
        Animated.timing(fadeInAnim, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isLoading]);

  useEffect(() => {
    const uriFromParams = route?.params?.image ?? null;
    const uri = uriFromParams || uploadedImage || null;
    console.log('UploadScreenshot useEffect triggered', {
      uriFromParams,
      uploadedImage,
      isFrom: route?.params?.isFrom,
    });

    if (!uri) {
      console.log('No URI found in params or Redux, returning');
      return;
    }

    // Special case: Coming from paywall screen
    if (route?.params?.isFrom === 'newPaywall') {
      setImage(uri);
      if (savedReplies && savedReplies.length > 0) {
        setDisplayedReplies([savedReplies[0]]);
        setDisplayedTranslations([savedTranslations[0]]);
        currentBatchShown.current += 1;
        setIsLoading(false);
      } else {
        // If we don't have replies yet (e.g. first time from onboarding), process the image
        setIsLoading(true);
        processImage(uri);
      }
      return;
    }

    // Prevent re-processing same image
    if (lastProcessedUri.current === uri) {
      setImage(uri);
      return;
    }

    // New image detected - process it
    console.log('New image detected in useEffect, processing...');
    setImage(uri);
    processImage(uri);
  }, [route?.params?.image, uploadedImage, route?.params?.isFrom]);

  useEffect(() => {
    if (isFocused && image && hasLoadedOnce.current) {
      setDisplayedReplies([]);
      setDisplayedTranslations([]);
      previousReplyCount.current = 0;
    }
  }, [
    isFocused,
    selectedLanguage,
    selectedDialect,
    selectedTrait,
    genZMode,
    selectedGender,
    image,
  ]);

  return (
    <ImageBackground
      source={IMAGES.AppBackground}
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
            nestedScrollEnabled
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1 }}
          >
            <View style={styles.safeArea}>
              {isLoading ? (
                <View style={[styles.container]}>
                  {/* Header */}
                  <View style={styles.header1}>
                    <Image
                      source={IMAGES.AppLogo}
                      style={styles.appLogo}
                      resizeMode="contain"
                    />
                    <View style={{ position: 'absolute', right: 0 }}>
                      {isFrom !== 'onboard' && (
                        <CustomIcon
                          Icon={ICONS.CrossIcon}
                          height={40}
                          width={40}
                          onPress={() => {
                            if (isFrom === 'newPaywall') {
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
                              navigation.goBack();
                            }
                          }}
                        />
                      )}
                    </View>
                  </View>
                  {/* Chat Screenshot */}
                  <View style={styles.chatContainer}>
                    {image || uploadedImage ? (
                      <Image
                        source={{ uri: image || uploadedImage! }}
                        style={styles.chatImage}
                        resizeMode="cover"
                      />
                    ) : null}

                    <Animated.View
                      style={[
                        styles.heart,
                        {
                          transform: [
                            { translateY: float1 },
                            { rotate: rotate1 },
                          ],
                        },
                      ]}
                    >
                      <Image
                        source={IMAGES.HeartImg}
                        resizeMode="contain"
                        style={styles.heartIcon}
                      />
                    </Animated.View>

                    <Animated.View
                      style={[
                        styles.heart2,
                        {
                          transform: [
                            { translateY: float2 },
                            { rotate: rotate2 },
                          ],
                        },
                      ]}
                    >
                      <Image
                        source={IMAGES.HeartImg}
                        resizeMode="contain"
                        style={styles.heartIcon1}
                      />
                    </Animated.View>

                    <Animated.View
                      style={[
                        styles.heart3,
                        {
                          transform: [
                            { translateY: float3 },
                            { rotate: rotate3 },
                          ],
                        },
                      ]}
                    >
                      <Image
                        source={IMAGES.HeartImg}
                        resizeMode="contain"
                        style={styles.heartIcon2}
                      />
                    </Animated.View>
                  </View>
                  <Image
                    source={IMAGES.EllipseImage}
                    style={styles.ellipseLarge}
                  />
                  <CustomText
                    fontFamily="syncopateBold"
                    fontSize={15}
                    color={COLORS.grey}
                    style={styles.cookingUpText}
                  >
                    {changingLoadingText}
                  </CustomText>
                  <ReusableLoader />
                </View>
              ) : hasResponseData ? (
                <Animated.View
                  style={[
                    styles.container,
                    {
                      // opacity: fadeInAnim,
                      transform: [{ translateY: slideUpAnim }],
                    },
                  ]}
                >
                  {/* Header */}
                  <View style={styles.header}>
                    <CustomIcon
                      Icon={ICONS.UploadSetting}
                      height={32}
                      width={32}
                      onPress={() => {
                        if (!isLoading && !isButtonLoading) {
                          refRBSheet.current?.open();
                        }
                      }}
                    />
                    <View style={{}}>
                      <Image source={IMAGES.AppLogo} style={styles.appLogo} />
                    </View>
                    <CustomIcon
                      Icon={ICONS.UploadX}
                      height={32}
                      width={32}
                      onPress={() => {
                        if (isFrom === 'newPaywall') {
                          navigation.replace('homeScreen');
                        } else {
                          navigation.goBack();
                        }
                      }}
                    />
                  </View>

                  <View style={styles.imageWrapper}>
                    <View style={{ position: 'relative' }}>
                      {image || uploadedImage ? (
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={() => setShowFullImage(true)}
                        >
                          <Image
                            source={{ uri: image || uploadedImage! }}
                            style={[
                              styles.shrinkableImage,
                              { height: getImageHeight() },
                            ]}
                            resizeMode="cover"
                          />
                        </TouchableOpacity>
                      ) : null}

                      {/* Icon positioned on top right corner of image */}
                      <TouchableOpacity
                        style={{
                          position: 'absolute',
                          top: -15,
                          right: -15,
                          zIndex: 10,
                        }}
                        activeOpacity={0.8}
                        onPress={() => {
                          triggerHaptic(HapticFeedbackTypes.impactMedium);
                          handleImagePick();
                        }}
                      >
                        <CustomIcon
                          Icon={ICONS.NewImage}
                          height={40}
                          width={40}
                        />
                      </TouchableOpacity>
                    </View>

                    <Image
                      source={IMAGES.EllipseImage}
                      style={[
                        styles.ellipseSmall,
                        {
                          width: getEllipseWidth(),
                          opacity: getEllipseOpacity(),
                        },
                      ]}
                    />
                  </View>

                  {/* Context input - user can provide context for replies */}
                  <TextInput
                    maxFontSizeMultiplier={1}
                    style={styles.textInput}
                    placeholder={t('AddManually.PlaceHolderText')}
                    placeholderTextColor={'#B0B0B0'}
                    multiline
                    editable={!isButtonLoading && !isLoading}
                    textAlignVertical="top"
                    value={textInputValue}
                    onChangeText={setTextInputValue}
                  />

                  <PrimaryButton
                    title={'PickupLine.getAnother'}
                    onPress={() => {
                      triggerHaptic(HapticFeedbackTypes.impactMedium);
                      handleGenerate();
                    }}
                    bgColor={[COLORS.white, COLORS.lightPink]}
                    leftIcon={{
                      Icon: ICONS.rotateIcon,
                      height: 24,
                      width: 24,
                    }}
                    textColor={COLORS.darkVoiletShade}
                    gradientStyle={styles.primaryBtnGradient}
                    gradientStart={{ x: 0, y: 0 }}
                    gradientEnd={{ x: 0, y: 1 }}
                    isLoading={isButtonLoading}
                    loaderColor={COLORS.darkVoiletShade}
                  />

                  <View
                    style={{
                      borderTopWidth: 1,
                      borderColor: COLORS.linearVoilet,
                    }}
                  />

                  <FlatList
                    data={displayedReplies}
                    keyboardShouldPersistTaps="handled"
                    keyExtractor={(item, index) => index.toString()}
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                    renderItem={({ item, index }) => (
                      <Animated.View style={{ opacity: fadeInAnim }}>
                        <LinearGradient
                          colors={[
                            COLORS.lightVoilet,
                            COLORS.darkVoiletShade,
                            COLORS.darkVoiletShade,
                            COLORS.darkVoiletShade,
                          ]}
                          start={{ x: 0, y: 1 }}
                          end={{ x: 0, y: 0 }}
                          style={styles.gradientWrapper}
                        >
                          <View style={styles.gradientInner}>
                            <View style={{ width: '70%' }}>
                              <CustomText fontFamily="medium" fontSize={20}>
                                {cleanAndCapitalize(item)}
                              </CustomText>
                              {selectedLanguage &&
                                selectedLanguage.toLowerCase() !== 'english' &&
                                displayedTranslations?.[index] && (
                                  <CustomText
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
                            {/* </ScrollView> */}
                          </View>

                          {/* </ScrollView> */}
                        </LinearGradient>
                        {/* <View style={styles.bottomButtonsWrapper}>
                <PrimaryButton
                  title={'uploadScreenShot.REGENERATE'}
                  onPress={() => {
                    triggerHaptic(HapticFeedbackTypes.impactMedium);
                    handleGenerate();
                  }}
                  bgColor={[COLORS.linearPurple, COLORS.linear]}
                  leftIcon={{
                    Icon: ICONS.rotateIcon,
                    height: 22,
                    width: 22,
                  }}
                  textColor={COLORS.white}
                  style={styles.primaryBtn}
                  gradientStyle={styles.primaryBtnGradient}
                />

                <PrimaryButton
                  title={
                    isCopied
                      ? 'uploadScreenShot.COPIED'
                      : 'uploadScreenShot.Copy'
                  }
                  onPress={handleCopy}
                  bgColor={[COLORS.white, COLORS.lightPink]}
                  leftIcon={{
                    Icon: isCopied ? ICONS.RightIcon : ICONS.copyIcon,
                    height: 22,
                    width: 22,
                  }}
                  textColor={COLORS.darkVoiletShade}
                  style={styles.primaryBtn}
                  gradientStyle={styles.primaryBtnGradient}
                />
              </View> */}
                      </Animated.View>
                    )}
                  />

                  {/* <TouchableOpacity
              style={styles.newScreenshotBtn}
              activeOpacity={0.8}
              onPress={() => {
                triggerHaptic(HapticFeedbackTypes.impactMedium);
                handleImagePick();
              }}
            >
              <CustomIcon Icon={ICONS.upload} height={24} width={24} />
              <CustomMaskedText
                text="uploadScreenShot.NewScreenshot"
                colors={[COLORS.white, COLORS.lightPink]}
                textStyle={styles.newScreenshotText}
              />
            </TouchableOpacity> */}
                </Animated.View>
              ) : null}
              <PreferencesSettings
                ref={refRBSheet}
                hideGender={true}
                updateOnCrossClick={true}
                onCrossClick={() => {
                  // Reset all state when preferences modal closes
                  // Clear Redux data
                  dispatch(setResponseData({ replies: [], translations: [] }));

                  // Reset display state
                  setDisplayedReplies([]);
                  setDisplayedTranslations([]);

                  // Reset context and batch tracking
                  setTextInputValue('');
                  previousContextRef.current = '';
                  previousReplyCount.current = 0;
                  currentBatchStartIndex.current = 0;
                  currentBatchShown.current = 0;

                  // Reset identifiers to force a fresh request
                  lastProcessedUri.current = null;
                  currentRequestId.current = null;

                  // Re-process image with new preferences AFTER modal fully closes
                  if (image) {
                    setIsLoading(true);
                    setTimeout(() => {
                      processImage(image);
                    }, 120);
                  }
                }}
              />
              {/* 🆕 Full screen image modal */}
              <Modal
                visible={showFullImage}
                transparent={true}
                animationType="none"
                onRequestClose={() => setShowFullImage(false)}
              >
                <TouchableWithoutFeedback
                  onPress={() => setShowFullImage(false)}
                >
                  <View style={styles.modalBackground}>
                    {image && (
                      <View style={styles.imageWrapper1}>
                        {/* <TouchableOpacity onPress={() => setShowFullImage(false)}>
                    <CustomText
                      fontSize={18}
                      fontFamily="bold"
                      style={{ textAlign: 'right' }}
                    >
                      Close
                    </CustomText>
                  </TouchableOpacity> */}
                        <Image
                          source={{ uri: image }}
                          style={styles.image}
                          resizeMode="contain"
                        />
                      </View>
                    )}
                  </View>
                </TouchableWithoutFeedback>
              </Modal>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default UploadScreenshot;
