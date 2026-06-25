import { t } from 'i18next';
import React, { FC, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  ImageBackground,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { HapticFeedbackTypes } from 'react-native-haptic-feedback';
import { launchImageLibrary } from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import ICONS from '../../assets/Icons';
import IMAGES from '../../assets/Images';
import CustomIcon from '../../components/CustomIcon';
import { CustomText } from '../../components/CustomText';
import MenuModal, {
  UpdateUserPreferencesApiResponse,
} from '../../components/Modal/MenuModal';
import PrimaryButton from '../../components/PrimaryButton';
import { useNetwork } from '../../Context/NetworkProvider';
import { setPreferences } from '../../redux/slices/PreferenceSlice';
import { useAppSelector } from '../../redux/store';
import ENDPOINTS from '../../service/ApiEndpoints';
import { fetchData, postData } from '../../service/ApiService';
import { HomeProps } from '../../typings/routes';
import COLORS from '../../utils/Colors';
import { triggerHaptic } from '../../utils/Haptics';
import { horizontalScale, verticalScale } from '../../utils/Metrics';
import {
  femaleCardsData,
  maleCardsData,
  personalityTraits,
} from '../../utils/Seeds';
import styles from './styles';

export interface getDataByImageApiResponse {
  reply: string[];
}

const HomeScreen: FC<HomeProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  // const [isRateUsVisible, setIsRateUsVisible] = useState(false);
  const { selectedGender, selectedTrait } = useAppSelector(
    state => state.preferences,
  );
  const { userData } = useAppSelector(state => state.user);

  const [loading, setLoading] = useState(false);
  const [isUserDeleted, setIsUserDeleted] = useState(false);

  const cardsData = selectedGender === 'MALE' ? maleCardsData : femaleCardsData;
  const { isConnected, checkConnection } = useNetwork();
  const [logoTapCount, setLogoTapCount] = useState(0);
  const logoTapTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Function to call deleteUserData API and block app on success
  const handleDeleteUserData = async () => {
    try {
      const response = await postData(
        ENDPOINTS.deleteUserData,
        {},
        { 'x-device-id': userData?.deviceId },
      );
      if (response?.data?.success) {
        setIsUserDeleted(true);
        Alert.alert('Success', 'User data deleted successfully.');
      } else {
        Alert.alert(
          'Error',
          response?.data?.message || 'Failed to delete user data.',
        );
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to delete user data.');
    }
  };

  // Function to handle AppLogo tap
  const handleLogoTap = () => {
    setLogoTapCount(prev => {
      const newCount = prev + 1;
      if (newCount === 6) {
        handleDeleteUserData();
        return 0;
      }
      // Reset counter after 2 seconds of inactivity
      if (logoTapTimerRef.current) clearTimeout(logoTapTimerRef.current);
      logoTapTimerRef.current = setTimeout(() => setLogoTapCount(0), 2000);
      return newCount;
    });
  };

  const handleImagePick = () => {
    triggerHaptic(HapticFeedbackTypes.impactLight);
    // 🛜 Check internet first
    if (!isConnected) {
      checkConnection();
      return;
    }
    if (!userData?.isSubscribed) {
      navigation.navigate('newPaywall', { previousScreen: 'homeScreen' });
      return;
    }
    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
      } else if (response.assets && response.assets.length > 0) {
        const asset = response.assets[0];
        if (asset && asset.uri) {
          navigation.navigate('uploadScreenShot', {
            image: asset.uri,
          });
        }
      } else {
        console.log('No image selected or unexpected response:', response);
      }
    });
  };

  const renderCard = ({ item, index }: { item: any; index: number }) => {
    const isSelected = selectedTrait?.value === item.value;

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          setSelectedIndex(isSelected ? null : index);
          dispatch(setPreferences({ selectedTrait: item }));
          // Add haptic feedback for tone change
          triggerHaptic(HapticFeedbackTypes.selection);
        }}
        style={styles.cardWrapper}
      >
        <View style={styles.borderWrapper}>
          <Image source={item.image} style={styles.image} resizeMode="cover" />
          <LinearGradient
            colors={
              isSelected
                ? ['transparent', 'transparent', 'rgba(0,0,0,0.7)']
                : ['transparent', 'rgba(0,0,0,0.55)']
            }
            style={StyleSheet.absoluteFillObject}
          />
          <View style={styles.textContainer}>
            <CustomText
              fontFamily="syncopateBold"
              fontSize={14}
              color={COLORS.white}
            >
              {t(item.label).toUpperCase()}
            </CustomText>

            <CustomText
              fontFamily="medium"
              fontSize={13}
              color={'rgb(242,233,237)'}
              numberOfLines={2}
              ellipsizeMode="tail"
              style={{
                width: '98%',
                letterSpacing: 0.5,
                marginTop: verticalScale(1),
              }}
            >
              {item.subtitle}
            </CustomText>
          </View>

          {isSelected && <View style={styles.selectedBorderOverlay} />}
          {!isSelected && <View style={styles.overlay} />}
        </View>
      </TouchableOpacity>
    );
  };

  const fetchUserPreferences = async () => {
    try {
      if (!userData?.deviceId) return;

      const response = await fetchData<UpdateUserPreferencesApiResponse>(
        ENDPOINTS.profilePreferences,
        {},
        { 'x-device-id': userData?.deviceId },
      );

      if (response?.data?.success && response.data.data) {
        const userData = response.data.data;

        // Find correct objects from Seeds
        const matchedTrait =
          personalityTraits.find(trait => trait.value === userData.rizzType) ||
          maleCardsData[0];

        dispatch(
          setPreferences({
            genZMode: userData?.isGenz,
            selectedLanguage: userData?.language,
            selectedDialect: userData?.dialect,
            selectedGender:
              userData?.gender === 'MALE' || userData?.gender === 'FEMALE'
                ? userData.gender
                : 'MALE',
            selectedTrait: matchedTrait,
          }),
        );
      }
    } catch (error: any) {
      console.log('Error fetching user preferences:', error.message);
    }
  };

  useEffect(() => {
    fetchUserPreferences();
  }, []);

  return (
    <ImageBackground
      source={IMAGES.AppBackground}
      style={styles.appBackground}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Block everything if user deleted */}
        {isUserDeleted && (
          <View
            style={{
              ...StyleSheet.absoluteFillObject,
              backgroundColor: 'rgba(0,0,0,0.8)',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 999,
            }}
            pointerEvents="auto"
          >
            <CustomText
              fontFamily="syncopateBold"
              fontSize={20}
              color={COLORS.white}
              style={{ textAlign: 'center', marginBottom: 20 }}
            >
              YOUR DATA HAS BEEN DELETED. PLEASE RESTART THE APP.
            </CustomText>
          </View>
        )}
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingHorizontal: horizontalScale(25),
            marginTop: Platform.OS === 'android' ? verticalScale(20) : 0,
          }}
        >
          <CustomIcon
            Icon={ICONS.menuIcon}
            height={40}
            width={40}
            onPress={() => !isUserDeleted && setIsModalVisible(true)}
            disabled={isUserDeleted}
          />
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={!isUserDeleted ? handleLogoTap : undefined}
            disabled={isUserDeleted}
          >
            <Image
              source={
                selectedGender === 'FEMALE'
                  ? IMAGES.FemaleAppLogo
                  : IMAGES.AppLogo
              }
              style={styles.appLogo}
            />
          </TouchableOpacity>

          <CustomIcon
            Icon={ICONS.HeartStar}
            height={40}
            width={40}
            onPress={() => {
              if (!isUserDeleted) {
                triggerHaptic(HapticFeedbackTypes.impactLight);
                navigation.navigate('pickups');
              }
            }}
            disabled={isUserDeleted}
          />
        </View>
        <View
          style={{
            justifyContent: 'center',
            paddingVertical: verticalScale(10),
          }}
        >
          <FlatList
            data={cardsData}
            renderItem={renderCard}
            bounces={false}
            showsVerticalScrollIndicator={false}
            // keyExtractor={(_, index) => index.toString()}
            keyExtractor={item => item.value}
            numColumns={2}
            columnWrapperStyle={{
              justifyContent: 'center',
              gap: horizontalScale(10),
            }}
            contentContainerStyle={{
              gap: 10,
            }}
            scrollEnabled={!isUserDeleted}
          />
        </View>
        <View
          style={{
            paddingHorizontal: horizontalScale(20),
            gap: verticalScale(20),
            marginBottom: verticalScale(15),
          }}
        >
          <TouchableOpacity
            style={{
              paddingTop: verticalScale(10),
              alignItems: 'center',
            }}
            activeOpacity={0.8}
            onPress={() => {
              if (!isUserDeleted) {
                triggerHaptic(HapticFeedbackTypes.impactLight);
                if (!userData?.isSubscribed) {
                  navigation.navigate('newPaywall', {
                    previousScreen: 'homeScreen', navigateTo: 'addManually'
                  });
                } else {
                  navigation.navigate('addManually', { hideGender: true });
                }
              }
            }}
            disabled={isUserDeleted}
          >
            <CustomText fontFamily="syncopateBold" fontSize={16} color="#DDD">
              HomeScreen.AddManually
            </CustomText>
          </TouchableOpacity>
          <PrimaryButton
            title={loading ? 'Uploading...' : 'HomeScreen.UploadScreenshot'}
            isLoading={loading}
            leftIcon={{
              Icon: ICONS.upload,
              height: 20,
              width: 20,
            }}
            onPress={handleImagePick}
            disabled={isUserDeleted}
          />
          <CustomText
            fontFamily="medium"
            fontSize={15}
            style={{ textAlign: 'center', color: COLORS.lightGrey }}
          >
            HomeScreen.AcceptsConversations
          </CustomText>
        </View>
        {isModalVisible && (
          <MenuModal
            isVisible={isModalVisible}
            setIsVisible={setIsModalVisible}
            onPreferencesPress={() => {}}
            // onRateUsPress={() => {
            //   setIsModalVisible(false);
            //   setTimeout(() => setIsRateUsVisible(true), 400);
            // }}
            onPrivacyPolicyPress={() => {
              setIsModalVisible(false);
              setTimeout(() => navigation.navigate('privacyPolicy'), 400);
            }}
          />
        )}
      </SafeAreaView>
    </ImageBackground>
  );
};

export default HomeScreen;
