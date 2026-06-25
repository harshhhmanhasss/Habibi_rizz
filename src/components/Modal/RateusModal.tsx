// import React, { Dispatch, SetStateAction, useState } from 'react';
// import {
//   StyleSheet,
//   Modal,
//   View,
//   TouchableOpacity,
//   Platform,
// } from 'react-native';
// import InAppReview from 'react-native-in-app-review';
// import { Linking } from 'react-native';
// import CustomIcon from '../CustomIcon';
// import { CustomText } from '../CustomText';
// import { horizontalScale, verticalScale } from '../../utils/Metrics';
// import COLORS from '../../utils/Colors';
// import ICONS from '../../assets/Icons';
// import PrimaryButton from '../PrimaryButton';

// interface RateUsModalProps {
//   isVisible: boolean;
//   setIsVisible: Dispatch<SetStateAction<boolean>>;
// }

// const RateUsModal: React.FC<RateUsModalProps> = ({
//   isVisible,
//   setIsVisible,
// }) => {
//    const [rating, setRating] = useState(0);
//    const [isRated, setIsRated] = useState(false);

//    const closeModal = () => {
//      if (!isRated) {
//        setRating(0);
//      }
//      setIsVisible(false);
//    };

//    const handleRateApp = async () => {
//      if (rating === 0) return;
//      setIsRated(true);
//      setIsVisible(false);

//      try {
//        if (InAppReview.isAvailable()) {
//          const success = await InAppReview.RequestInAppReview();
//          if (!success) {
//            openStore();
//          }
//        } else {
//          openStore();
//        }
//      } catch (error) {
//        console.log('In-app review error:', error);
//        openStore();
//      }
//    };

//    const openStore = () => {
//      const storeUrl =
//        Platform.OS === 'ios'
//          ? 'itms-apps://itunes.apple.com/app/id2193813192'
//          : 'market://details?id=com.mywebsite.myapp';
//      Linking.openURL(storeUrl).catch(err =>
//        console.error('Error opening store:', err),
//      );
//    };

//    return (
//      <Modal
//        visible={isVisible}
//        transparent
//        animationType="fade"
//        onRequestClose={closeModal}
//      >
//        <View style={styles.overlay}>
//          <View style={styles.modalContainer}>
//            {/* Header */}
//            <View style={styles.header}>
//              <CustomIcon Icon={ICONS.Star} height={22} width={22} />
//              <CustomText
//                fontFamily="medium"
//                fontSize={20}
//                style={{ color: COLORS.white }}
//              >
//                RateUs.RateUsTitle
//              </CustomText>
//            </View>

//            {/* Description */}
//            <CustomText
//              fontFamily="regular"
//              fontSize={15}
//              style={{
//                color: COLORS.greish,
//                textAlign: 'center',
//                marginBottom: verticalScale(20),
//              }}
//            >
//              RateUs.RateUsMessage
//            </CustomText>

//            {/* ⭐ Custom Star Row */}
//            <View style={[styles.starRow, isRated && { opacity: 0.5 }]}>
//              {[1, 2, 3, 4, 5].map(num => (
//                <TouchableOpacity
//                  key={num}
//                  onPress={() => !isRated && setRating(num)}
//                  disabled={isRated}
//                >
//                  <CustomIcon
//                    Icon={num <= rating ? ICONS.StarFilled : ICONS.Star}
//                    height={30}
//                    width={30}
//                  />
//                </TouchableOpacity>
//              ))}
//            </View>

//            {/* Buttons */}
//            <View style={styles.buttonContainer}>
//              <PrimaryButton
//                title="RateUs.Cancel"
//                onPress={closeModal}
//                style={{
//                  width: '100%',

//                  borderRadius: 50,
//                }}
//                bgColor={[COLORS.lightPink, COLORS.linearborder]}
//              />
//              <PrimaryButton
//                title="RateUs.Submit"
//                onPress={handleRateApp}
//                style={{
//                  width: '100%',
//                  borderWidth: 0.5,
//                  borderColor: COLORS.pink,
//                  borderRadius: 50,
//                }}
//                bgColor={[COLORS.linearPink, COLORS.pink]}
//              />
//            </View>
//          </View>
//        </View>
//      </Modal>
//    );
// };

// const styles = StyleSheet.create({
//   overlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   modalContainer: {
//     backgroundColor: COLORS.modalBackground,
//     borderRadius: 20,
//     paddingHorizontal: horizontalScale(20),
//     paddingVertical: verticalScale(30),
//     width: '85%',
//   },
//   closeButton: {
//     position: 'absolute',
//     top: verticalScale(10),
//     right: horizontalScale(10),
//     zIndex: 1,
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     gap: horizontalScale(8),
//     marginBottom: verticalScale(12),
//   },
//   starRow: {
//     flexDirection: 'row',
//     justifyContent: 'center',
//     gap: horizontalScale(12),
//     marginBottom: verticalScale(25),
//   },
//   buttonContainer: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     gap: horizontalScale(12),
//   },
//   button: {
//     flex: 1,
//     paddingVertical: verticalScale(12),
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   cancelButton: {
//     backgroundColor: COLORS.greish,
//   },
//   rateButton: {
//     backgroundColor: COLORS.pink || '#FF69B4',
//   },
//   buttonText: {
//     color: COLORS.white,
//   },
// });

// export default RateUsModal;
