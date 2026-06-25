import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import 'react-native-gesture-handler';
import AddManually from '../screens/AddManually';
import HomeScreen from '../screens/HomeScreen';
import NewPaywall from '../screens/NewPaywall';
import OnboardInitials from '../screens/OnboardInitials';
import OnboardRizzStart from '../screens/OnboardRizzStart';
import Pickups from '../screens/Pickups';
import PrivacyPolicy from '../screens/PrivacyPolicy';
import Splash from '../screens/Splash';
import SubmitPickups from '../screens/SubmitPickups';
import UploadScreenshot from '../screens/UploadScreenshot';
import {
  HomeStackParams,
  OnBoardingStackParams,
  RootStackParams,
} from '../typings/routes';
import { Platform } from 'react-native';

const Stack = createNativeStackNavigator<RootStackParams>();
const OnBoardingStackNavigator =
  createNativeStackNavigator<OnBoardingStackParams>();
const HomeStackNavigator = createNativeStackNavigator<HomeStackParams>();

const animation: 'ios_from_right' | 'slide_from_right' =
  Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right';

const MyTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#362442',
  },
};

export default function Routes() {
  const navigatorScreenOptions = {
    headerShown: false,
    animation,
    contentStyle: { backgroundColor: '#362442' },
  };

  function OnBoardingStack() {
    return (
      <OnBoardingStackNavigator.Navigator
        screenOptions={navigatorScreenOptions}
      >
        <OnBoardingStackNavigator.Screen
          name="onboardInitials"
          component={OnboardInitials}
        />
        <OnBoardingStackNavigator.Screen
          name="onboardRizzStart"
          component={OnboardRizzStart}
        />
      </OnBoardingStackNavigator.Navigator>
    );
  }

  function HomeStack() {
    return (
      <HomeStackNavigator.Navigator screenOptions={navigatorScreenOptions}>
        <HomeStackNavigator.Screen
          name="homeScreen"
          component={HomeScreen}
          options={{
            headerShown: false,
            animation:
              Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right',
          }}
        />
        <HomeStackNavigator.Screen
          name="addManually"
          component={AddManually}
          options={{
            headerShown: false,
            animation:
              Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right',
          }}
        />
        <HomeStackNavigator.Screen
          name="uploadScreenShot"
          component={UploadScreenshot}
          options={{
            headerShown: false,
            animation:
              Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right',
          }}
        />
        <HomeStackNavigator.Screen
          name="pickups"
          component={Pickups}
          options={{
            headerShown: false,
            animation:
              Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right',
          }}
        />
        <HomeStackNavigator.Screen
          name="privacyPolicy"
          component={PrivacyPolicy}
          options={{
            headerShown: false,
            animation:
              Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right',
          }}
        />
        <HomeStackNavigator.Screen
          name="submitPickups"
          component={SubmitPickups}
          options={{
            headerShown: false,
            animation:
              Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right',
          }}
        />

        <HomeStackNavigator.Screen
          name="newPaywall"
          component={NewPaywall}
          options={{
            headerShown: false,
            animation:
              Platform.OS === 'ios' ? 'ios_from_right' : 'slide_from_right',
          }}
        />
      </HomeStackNavigator.Navigator>
    );
  }

  return (
    <NavigationContainer theme={MyTheme}>
      <Stack.Navigator screenOptions={navigatorScreenOptions}>
        <Stack.Screen name="splash" component={Splash} />
        <Stack.Screen name="OnBoardingStack" component={OnBoardingStack} />
        <Stack.Screen name="newPaywall" component={NewPaywall} />
        <Stack.Screen name="HomeStack" component={HomeStack} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
