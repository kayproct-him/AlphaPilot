// src/navigation/AppNavigator.js
import React from 'react';
import { createStaticNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Screens that load immediately (needed for initial flow)
import SplashScreen from '../../SplashScreen';
import WelcomeScreen from '../../WelcomeScreen';
import GoogleSignIn from '../../GoogleSignIn';

// Lazy-loaded screens (loaded only when navigated to)
const CustomerHome = React.lazy(() => import('../screens/CustomerHome'));
const DriverHome = React.lazy(() => import('../screens/DriverHome'));
const CustomerProfile = React.lazy(() => import('../screens/CustomerProfile'));
const CustomerViewProfile = React.lazy(() => import('../screens/CustomerViewProfile'));
const Notifications = React.lazy(() => import('../screens/Notifications'));

const RootStack = createNativeStackNavigator({
  initialRouteName: 'Splash',
  screenOptions: {
    headerShown: false,
    animation: 'default',
    gestureEnabled: true,
    contentStyle: {
      backgroundColor: '#000000',
    },
  },
  screens: {
    Splash: {
      screen: SplashScreen,
      options: {
        animation: 'none',
        gestureEnabled: false,
      },
    },
    Welcome: {
      screen: WelcomeScreen,
      options: {
        animation: 'slide_from_right',
        gestureEnabled: false,
      },
    },
    Auth: {
      screen: GoogleSignIn,
      options: {
        animation: 'slide_from_bottom',
        gestureEnabled: false,
      },
    },
    CustomerHome: {
      screen: CustomerHome,
      options: {
        animation: 'fade',
        gestureEnabled: false,
      },
    },
    DriverHome: {
      screen: DriverHome,
      options: {
        animation: 'fade',
        gestureEnabled: false,
      },
    },
    CustomerProfile: {
      screen: CustomerProfile,
      options: {
        animation: 'slide_from_right',
        presentation: 'card',
      },
    },
    CustomerViewProfile: {
      screen: CustomerViewProfile,
      options: {
        animation: 'slide_from_right',
        presentation: 'card',
      },
    },
    Notifications: {
      screen: Notifications,
      options: {
        animation: 'slide_from_right',
        presentation: 'card',
      },
    },
  },
});

export const Navigation = createStaticNavigation(RootStack);