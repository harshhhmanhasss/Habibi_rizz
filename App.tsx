import { useEffect } from 'react';
import { Image, LogBox, StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import IMAGES from './src/assets/Images';
import { CustomText } from './src/components/CustomText';
import CustomToast from './src/components/CustomToast';
import NetworkLogger from './src/components/NetworkLogger';
import { NetworkProvider } from './src/Context/NetworkProvider';
import { RevenueCatProvider } from './src/Context/RevenueCatProvider';
import { initializeFirebaseMessaging } from './src/Firebase/NotificationService';
import { LanguageProvider } from './src/Localization/LanguageContext';
import { store } from './src/redux/store';
import Routes from './src/routes';
import COLORS from './src/utils/Colors';
import { horizontalScale, verticalScale } from './src/utils/Metrics';

LogBox.ignoreAllLogs();

function App() {
  useEffect(() => {
    initializeFirebaseMessaging();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#362442' }}>
      <NetworkProvider>
        <RevenueCatProvider>
          <Provider store={store}>
            <LanguageProvider>
              <SafeAreaProvider>
                <StatusBar barStyle={'light-content'} />
                <Routes />
                {__DEV__ && <NetworkLogger />}
                <Toast
                  config={{
                    customToast: props => (
                      <CustomToast {...props} type={props?.type} />
                    ),
                    inAppNotification: ({ text1, text2, props }: any) => (
                      <View style={styles.notificationContainer}>
                        {/* App Logo or Icon */}
                        <View style={styles.iconContainer}>
                          {props.icon ? (
                            <Image source={props.icon} style={styles.logo} />
                          ) : (
                            <Image
                              source={IMAGES.AppLogo}
                              style={styles.logo}
                            />
                          )}
                        </View>

                        <View style={styles.textContainer}>
                          <CustomText fontFamily="bold" fontSize={14}>
                            {text1}
                          </CustomText>
                          <CustomText fontSize={12}>{text2}</CustomText>
                        </View>
                      </View>
                    ),
                  }}
                  position="top"
                  topOffset={50}
                />
              </SafeAreaProvider>
            </LanguageProvider>
          </Provider>
        </RevenueCatProvider>
      </NetworkProvider>
    </GestureHandlerRootView>
  );
}

export default App;

const styles = StyleSheet.create({
  notificationContainer: {
    width: '90%',
    backgroundColor: COLORS.darkPurple, // Dark theme
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(15),
    paddingVertical: verticalScale(10),
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  iconContainer: {
    marginRight: 12,
  },
  logo: {
    width: 30,
    height: 30,
    borderRadius: 8,
    resizeMode: 'contain',
  },
  textContainer: {
    flex: 1,
  },
});
