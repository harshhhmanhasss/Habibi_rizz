import React, { FC, useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  TouchableOpacity,
  ImageBackground,
  Platform,
  Image,
} from 'react-native';
import { CustomText } from '../../components/CustomText';
import COLORS from '../../utils/Colors';
import { horizontalScale, verticalScale } from '../../utils/Metrics';
import CustomIcon from '../../components/CustomIcon';
import ICONS from '../../assets/Icons';
import { PrivacyPolicyProps } from '../../typings/routes';
import IMAGES from '../../assets/Images';
import { SafeAreaView } from 'react-native-safe-area-context';

const PrivacyPolicy: FC<PrivacyPolicyProps> = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>('privacy');

  return (
    <ImageBackground
      source={IMAGES.AppBackground}
      style={styles.appBackground}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.safeArea}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: verticalScale(20),
            marginTop: Platform.OS === 'android' ? verticalScale(25) : 0,
          }}
        >
          <CustomIcon
            Icon={ICONS.BackArrowIcon}
            height={40}
            width={40}
            onPress={() => {
              navigation.goBack();
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              alignItems: 'center',
            }}
          >
            <Image source={IMAGES.AppLogo} style={styles.appLogo} />
          </View>
          <View style={{ width: 40 }} />
        </View>
        {/* Toggle Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'privacy' && styles.activeTab,
            ]}
            onPress={() => setActiveTab('privacy')}
            activeOpacity={0.8}
          >
            <CustomText
              fontFamily={activeTab === 'privacy' ? 'bold' : 'bold'}
              fontSize={14}
              style={{
                color:
                  activeTab === 'privacy'
                    ? COLORS.white
                    : COLORS.darkVoiletShade,
              }}
            >
              PrivacyPolicy.Title
            </CustomText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === 'terms' && styles.activeTab,
            ]}
            onPress={() => setActiveTab('terms')}
            activeOpacity={0.8}
          >
            <CustomText
              fontFamily={activeTab === 'terms' ? 'bold' : 'bold'}
              fontSize={14}
              style={{
                color:
                  activeTab === 'terms' ? COLORS.white : COLORS.darkVoiletShade,
              }}
            >
              TermsConditions.Title
            </CustomText>
          </TouchableOpacity>
        </View>

        {/* Scrollable Content */}
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {activeTab === 'privacy' ? (
            <>
              <CustomText
                fontFamily="bold"
                fontSize={20}
                style={styles.sectionTitle}
              >
                PrivacyPolicy.Title
              </CustomText>

              {/* Section 1 */}
              <CustomText
                fontFamily="bold"
                fontSize={16}
                style={styles.sectionHeading}
              >
                PrivacyPolicy.Section1Title
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.Section1Desc
              </CustomText>

              <CustomText
                fontFamily="bold"
                fontSize={14}
                style={styles.subHeading}
              >
                PrivacyPolicy.PersonalInfoTitle
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.PersonalInfoChat
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.PersonalInfoGender
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.PersonalInfoContact
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.PersonalInfoAccount
              </CustomText>

              <CustomText
                fontFamily="bold"
                fontSize={14}
                style={styles.subHeading}
              >
                PrivacyPolicy.DeviceInfoTitle
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.DeviceInfoDevice
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.DeviceInfoUsage
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.DeviceInfoLocation
              </CustomText>

              <CustomText
                fontFamily="bold"
                fontSize={14}
                style={styles.subHeading}
              >
                PrivacyPolicy.OtherDataTitle
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.OtherDataAnalytics
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.OtherDataCookies
              </CustomText>

              {/* Section 2 */}
              <CustomText
                fontFamily="bold"
                fontSize={16}
                style={styles.sectionHeading}
              >
                PrivacyPolicy.Section2Title
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.Section2Intro
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.Section2Purpose1
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.Section2Purpose2
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.Section2Purpose3
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.Section2Purpose4
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.Section2Purpose5
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                PrivacyPolicy.Section2Purpose6
              </CustomText>

              {/* Repeat for Sections 3–10 following the same structure */}
            </>
          ) : (
            <>
              {/* Terms & Conditions Section */}
              <CustomText
                fontFamily="bold"
                fontSize={20}
                style={styles.sectionTitle}
              >
                TermsConditions.Title
              </CustomText>
              <CustomText
                fontFamily="bold"
                fontSize={16}
                style={styles.sectionHeading}
              >
                TermsConditions.Section1Title
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                TermsConditions.Section1Desc
              </CustomText>

              <CustomText
                fontFamily="bold"
                fontSize={16}
                style={styles.sectionHeading}
              >
                TermsConditions.Section2Title
              </CustomText>
              <CustomText
                fontFamily="medium"
                fontSize={14}
                style={styles.paragraph}
              >
                TermsConditions.Section2Desc
              </CustomText>

              {/* Add remaining T&C content */}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default PrivacyPolicy;

const styles = StyleSheet.create({
  appBackground: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  safeArea: {
    flex: 1,
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(20),
  },
  tabContainer: {
    flexDirection: 'row',
    marginVertical: verticalScale(12),
    backgroundColor: COLORS.white,
    borderRadius: 10,
    overflow: 'hidden',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: verticalScale(14),
    justifyContent: 'center',
  },
  activeTab: {
    backgroundColor: COLORS.linearPink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContainer: {
    paddingVertical: verticalScale(16),
    paddingBottom: verticalScale(40),
  },
  sectionTitle: {
    marginBottom: verticalScale(16),
    color: COLORS.white,
  },
  sectionHeading: {
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
    color: COLORS.white,
  },
  subHeading: {
    marginTop: verticalScale(10),
    marginBottom: verticalScale(4),
    color: COLORS.white,
  },
  paragraph: {
    marginBottom: verticalScale(8),
    color: COLORS.offGrey,
    textAlign: 'justify',
    lineHeight: 20,
  },
  appLogo: {
    width: horizontalScale(83),
    height: verticalScale(47),
    resizeMode: 'contain',
    alignSelf: 'center',
  },
});
