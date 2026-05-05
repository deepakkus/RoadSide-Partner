import 'react-native-gesture-handler';
import React, { useState, useEffect, useReducer, useMemo, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Alert } from 'react-native';
import SplashScreen from 'react-native-splash-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { Platform } from 'react-native';

import DrawerNavigator from './src/routes/DrawerNavigator';
import AuthRoute from './src/routes/AuthRoute';
import Splash from './src/screens/authscreens/Splash';

import { AuthContext } from './src/components/AuthContext';
import { ProfileProvider } from './src/components/ProfileContext';
import PermissionsManager from './src/components/PermissionsManager';
import LocationManager from './src/components/LocationManager';
import NotificationsHandler from './src/components/NotificationsHandler';

import { navigationRef } from './src/components/RootNavigation';

// Firebase messaging and notifee are now handled by NotificationsHandler component
// Notification permission is now handled by NotificationsHandler component
import { toastConfig } from './src/components/ToastConfig';
import firebase from '@react-native-firebase/app';

const Stack = createStackNavigator();

export default function App() {
  // Notification permission state is now managed by NotificationsHandler component
  const [navigationReady, setNavigationReady] = useState(false);

  const locationManagerRef = useRef();

  // Auth State Reducer
  const [authState, dispatch] = useReducer(
    (prevState, action) => {
      switch (action.type) {
        case 'LOGIN':
          return {
            ...prevState,
            isLoading: false,
            userToken: action.userToken,
            userId: action.userId,
          };
        case 'LOGOUT':
          return {
            ...prevState,
            isLoading: false,
            userToken: null,
            userId: null,
          };
        case 'RETRIEVE_TOKEN':
          return {
            ...prevState,
            isLoading: false,
            userToken: action.userToken,
            userId: action.userId,
          };
        default:
          return prevState;
      }
    },
    {
      isLoading: true,
      userToken: null,
      userId: null,
    },
  );
  // useEffect(() => {
  //   console.log('🔍 App mounted');
  //   requestNotificationPermission();
  // }, []);
  // Auth context methods
  const authContext = useMemo(() => ({
    login: async (userToken, userId) => {
      try {
        await AsyncStorage.setItem('userData', JSON.stringify(userToken));
        await AsyncStorage.setItem('userId', JSON.stringify(userId));
        dispatch({ type: 'LOGIN', userToken, userId });
      } catch (err) {
        console.error('Login error:', err);
      }
    },
    logout: async () => {
      try {
        await AsyncStorage.removeItem('userData');
        await AsyncStorage.removeItem('userId');
        dispatch({ type: 'LOGOUT' });
      } catch (err) {
        console.error('Logout error:', err);
      }
    },
  }), []);

  // Optional: Just a check, no need to initialize manually
  console.log('Firebase initialized?', firebase?.app?.());


  // Retrieve token on app start
  useEffect(() => {
    const loadAuthData = async () => {
      // Add a minimum delay to ensure splash screen is visible
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const userToken = await AsyncStorage.getItem('userData');
      const userId = await AsyncStorage.getItem('userId');
      dispatch({
        type: 'RETRIEVE_TOKEN',
        userToken: userToken ? JSON.parse(userToken) : null,
        userId: userId ? JSON.parse(userId) : null,
      });
    };
    loadAuthData();
  }, []);

  // Hide splash screen after auth check with delay
  useEffect(() => {
    if (!authState.isLoading) {
      // Delay hiding splash screen to ensure it's visible
      setTimeout(() => {
        SplashScreen.hide();
      }, 2000);
    }
  }, [authState.isLoading]);

  // Initialize Notifications - handled by NotificationsHandler component
  // Removed duplicate permission request to prevent conflicts

  // FCM Token is now handled by NotificationsHandler component

  // Navigate on notification click ONLY after auth is ready
  useEffect(() => {
    const checkNotificationAction = async () => {
      if (!authState.userToken || !navigationReady) {
        return;
      }
      const jsonValue = await AsyncStorage.getItem('notificationAction');
      if (jsonValue) {
        const { screen, params } = JSON.parse(jsonValue);
        console.log('➡️ Navigating from notification:', screen, params);

        await AsyncStorage.removeItem('notificationAction');
        setTimeout(() => {
          if (navigationRef.current?.navigate) {
            navigationRef.current.navigate(screen, params);
          }
        }, 100);
      }
    };

    checkNotificationAction();
  }, [authState.userToken, navigationReady]);




  // Clear notification action when logged out
  useEffect(() => {
    if (!authState.userToken) {
      AsyncStorage.removeItem('notificationAction');
    }
  }, [authState.userToken]);

  // Handle permission callback from LocationManager
  const handleLocationPermissionGranted = () => {
    console.log('📍 Location permission granted. You can now request notifications.');
  };

  return (
    <AuthContext.Provider value={authContext}>
      <ProfileProvider>
        {/* <PermissionsManager /> */}
        <LocationManager
          ref={locationManagerRef}
          onLocationPermissionGranted={handleLocationPermissionGranted}
        />
        <NotificationsHandler shouldInit={true} />
        <NavigationContainer ref={navigationRef} onReady={() => {
          console.log('✅ Navigation is ready!');
          setNavigationReady(true);
        }}>
          {authState.isLoading ? (
            <Splash />
          ) : authState.userToken == null ? (
            <AuthRoute />
          ) : (
            <DrawerNavigator />
          )}
          <Toast />
        </NavigationContainer>
      </ProfileProvider>
    </AuthContext.Provider>
  );
}
