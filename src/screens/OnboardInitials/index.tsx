import React, { FC, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  ImageBackground,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import FONTS from '../../assets/fonts';
import IMAGES from '../../assets/Images';
import CustomMaskedText from '../../components/CustomMaskedText';
import { CustomText } from '../../components/CustomText';
import PrimaryButton from '../../components/PrimaryButton';
import i18n from '../../Localization/i18n';
import { setPreferences } from '../../redux/slices/PreferenceSlice';
import { useAppSelector } from '../../redux/store';
import { OnboardInitialsProps } from '../../typings/routes';
import COLORS from '../../utils/Colors';
import {
  hp,
  responsiveFontSize,
  verticalScale,
  wp,
  isTablet,
} from '../../utils/Metrics';
import styles from './style';
import { requestPermission } from '@react-native-firebase/messaging';
import {
  logOnboardingStarted,
  logOnboardingGetStarted,
} from '../../Firebase/AnalyticsService';

const TEXT_SLIDES = [
  {
    id: '1',
    text: 'i’m the kind you don’t hide for long ;)',
    image: IMAGES.chat1,
    tile: IMAGES.tile1,
  },
  {
    id: '2',
    text: 'طيب خلّينا نكمّلها عالواقع، مش عالشاشة',
    image: IMAGES.chat2,
    tile: IMAGES.tile2,
  },
  {
    id: '3',
    text: 'لو الجمال جريمة، إنتِ أول المطلوبين',
    image: IMAGES.chat3,
    tile: IMAGES.tile3,
  },
];

const OnboardInitials: FC<OnboardInitialsProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const autoScrollInterval = useRef<NodeJS.Timeout | null>(null);
  const currentScrollOffset = useRef(0);
  const { appLanguage } = useAppSelector((state: any) => state.preferences);
  const [langOpen, setLangOpen] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);

  // console.log('width', wp(52.84));

  const SLIDE_WIDTH = wp(100);
  const TOTAL_SLIDES_LENGTH = TEXT_SLIDES.length;

  const LOOP_SLIDES = [
    TEXT_SLIDES[TEXT_SLIDES.length - 1],
    ...TEXT_SLIDES,
    TEXT_SLIDES[0],
  ];

  const INITIAL_INDEX = 1;

  const startAutoScroll = () => {
    stopAutoScroll();

    autoScrollInterval.current = setInterval(() => {
      if (isScrolling) return;

      const nextOffset = currentScrollOffset.current + SLIDE_WIDTH;

      flatListRef.current?.scrollToOffset({
        offset: nextOffset,
        animated: true,
      });

      currentScrollOffset.current = nextOffset;
    }, 3500);
  };

  const jumpToIndex = (index: number) => {
    const offset = index * SLIDE_WIDTH;

    requestAnimationFrame(() => {
      flatListRef.current?.scrollToOffset({
        offset,
        animated: false,
      });

      currentScrollOffset.current = offset;
    });
  };
  const stopAutoScroll = () => {
    if (autoScrollInterval.current) {
      clearInterval(autoScrollInterval.current);
      autoScrollInterval.current = null;
    }
  };

  useEffect(() => {
    logOnboardingStarted();
  }, []);

  useEffect(() => {
    startAutoScroll();
    return stopAutoScroll;
  }, [isScrolling]);

  useEffect(() => {
    if (i18n.language !== appLanguage) {
      i18n.changeLanguage(appLanguage);
    }
  }, [appLanguage]);
  useEffect(() => {
    requestAnimationFrame(() => {
      flatListRef.current?.scrollToOffset({
        offset: SLIDE_WIDTH * INITIAL_INDEX,
        animated: false,
      });
      currentScrollOffset.current = SLIDE_WIDTH * INITIAL_INDEX;
      setActiveIndex(0);
    });
  }, []);

  return (
    <ImageBackground
      source={IMAGES.onboardingBg}
      style={styles.appBackground}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.headerRow}>
          <View style={styles.headerSpacer} />
          <Image source={IMAGES.AppLogo} style={styles.appLogo} />

          {/* LANGUAGE SELECTOR */}
          <View style={styles.langSelectorContainer}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setLangOpen(prev => !prev)}
              style={styles.langToggleButton}
            >
              <Image
                source={appLanguage === 'ar' ? IMAGES.UAEImage : IMAGES.USFlag}
                style={styles.langFlagImage}
              />
            </TouchableOpacity>

            {langOpen && (
              <View style={styles.langDropdown}>
                <TouchableOpacity
                  onPress={() => {
                    dispatch(setPreferences({ appLanguage: 'en' }));
                    i18n.changeLanguage('en');
                    setLangOpen(false);
                  }}
                  style={{
                    borderWidth: appLanguage === 'en' ? 2 : 0,
                    borderColor:
                      appLanguage === 'en' ? COLORS.linearPink : 'transparent',
                    borderRadius: 50,
                    padding: 3,
                  }}
                >
                  <Image
                    source={IMAGES.USFlag}
                    style={styles.langDropdownFlagImage}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    dispatch(setPreferences({ appLanguage: 'ar' }));
                    i18n.changeLanguage('ar');
                    setLangOpen(false);
                  }}
                  style={{
                    borderWidth: appLanguage === 'ar' ? 2 : 0,
                    borderColor:
                      appLanguage === 'ar' ? COLORS.linearPink : 'transparent',
                    borderRadius: 50,
                    padding: 3,
                  }}
                >
                  <Image
                    source={IMAGES.UAEImage}
                    style={styles.langDropdownFlagImage}
                  />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        <View style={styles.centerContainer}>
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              position: 'relative',
              flex: 1,
              marginBottom: verticalScale(20),
              marginTop: verticalScale(15),
            }}
          >
            <FlatList
              ref={flatListRef}
              data={LOOP_SLIDES}
              keyExtractor={(item, index) => index.toString()}
              contentContainerStyle={{}}
              horizontal
              pagingEnabled
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
              removeClippedSubviews={false}
              decelerationRate={Platform.OS === 'ios' ? 'fast' : 0.98}
              getItemLayout={(data, index) => ({
                length: SLIDE_WIDTH,
                offset: SLIDE_WIDTH * index,
                index,
              })}
              onMomentumScrollBegin={() => {
                setIsScrolling(true);
                stopAutoScroll();
              }}
              onMomentumScrollEnd={(
                event: NativeSyntheticEvent<NativeScrollEvent>,
              ) => {
                const offsetX = event.nativeEvent.contentOffset.x;
                let index = Math.round(offsetX / SLIDE_WIDTH);

                if (index === LOOP_SLIDES.length - 1) {
                  // Jump without animation to the first real item
                  jumpToIndex(1);
                  index = 1;
                }

                if (index === 0) {
                  // Jump without animation to the last real item
                  jumpToIndex(TEXT_SLIDES.length);
                  index = TEXT_SLIDES.length;
                }

                currentScrollOffset.current = index * SLIDE_WIDTH;
                setActiveIndex(index - 1);
                setIsScrolling(false);
              }}
              onScrollBeginDrag={() => {
                setIsScrolling(true);
                stopAutoScroll();
              }}
              onScrollEndDrag={() => {
                // Don't immediately set to false - let momentum scrolling handle it
                // This prevents auto-scroll from restarting during momentum
              }}
              onTouchStart={() => {
                setIsScrolling(true);
                stopAutoScroll();
              }}
              onTouchEnd={() => {
                // Small delay to ensure momentum detection completes
                setTimeout(() => {
                  setIsScrolling(false);
                }, 100);
              }}
              renderItem={({ item }) => (
                <View
                  style={{
                    width: wp(100),
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Image source={item.image} style={styles.rizzReplies} />
                  {/* <Image
                    source={item.tile}
                    style={{
                      width: 360,
                      height: 64,
                      position: 'absolute',
                      bottom: -10,
                    }}
                  /> */}
                </View>
              )}
            />

            <View style={[styles.paginationWrapper]}>
              {TEXT_SLIDES.map((_, index) => (
                <View
                  key={index}
                  style={
                    index === activeIndex % TOTAL_SLIDES_LENGTH
                      ? styles.activeDot
                      : styles.inactiveDot
                  }
                />
              ))}
              <Image
                source={IMAGES.RizzReplies}
                style={[
                  styles.rizzRepliesImg,
                  isTablet && {
                    alignSelf: 'center',
                    zIndex: 100,
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.textWrapper}>
            <View>
              <CustomText
                fontFamily="syncopateBold"
                fontSize={appLanguage === 'ar' ? 32 : 36}
              >
                Onboarding.Master
              </CustomText>
              <CustomMaskedText
                text="Onboarding.ArabicRizz"
                colors={[COLORS.white, COLORS.lightPink]}
                textStyle={{
                  fontFamily: FONTS.syncopateBold,
                  fontSize:
                    appLanguage === 'ar'
                      ? responsiveFontSize(32)
                      : responsiveFontSize(36),
                }}
                start={{ x: 1.5, y: 0 }}
                end={{ x: 1.5, y: 0.5 }}
              />
            </View>

            <CustomMaskedText
              text="Onboarding.InitialDescription"
              colors={[COLORS.white, COLORS.lightPink]}
              textStyle={{ fontSize: responsiveFontSize(16) }}
            />
          </View>
        </View>

        <PrimaryButton
          title={'Onboarding.GetStarted'}
          onPress={() => {
            logOnboardingGetStarted();
            navigation.navigate('onboardRizzStart');
          }}
          gradientStyle={styles.getStartedButton}
        />
      </SafeAreaView>
    </ImageBackground>
  );
};

export default OnboardInitials;
