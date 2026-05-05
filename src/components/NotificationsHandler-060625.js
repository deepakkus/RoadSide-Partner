// src/components/NotificationsHandler.js
import {useEffect, useState} from 'react';
import messaging from '@react-native-firebase/messaging';
import notifee, {AndroidImportance} from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Alert, Platform} from 'react-native';
import Toast from 'react-native-toast-message';
import {navigationRef, navigate} from './RootNavigation';

const NotificationsHandler = () => {
  const [notificationPermissionGranted, setNotificationPermissionGranted] =
    useState(false);

  useEffect(() => {
    const initialize = async () => {
      // Firebase messaging permission
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        Alert.alert('Notification permission denied');
        return;
      }

      // Notifee permission (important on Android 13+)
      const settings = await notifee.requestPermission();
      console.log('🔐 Notifee permission settings:', settings);

      console.log('✅ Notification permission granted');
      setNotificationPermissionGranted(true);
      await getFcmToken();

      // Create Android channel
      await notifee.createChannel({
        id: 'tow-neewds',
        name: 'TowNeeds Notifications',
        importance: AndroidImportance.HIGH,
      });

      // Battery optimization check
      if (Platform.OS === 'android') {
        const isBatteryOptimized = await notifee.isBatteryOptimizationEnabled();
        if (isBatteryOptimized) {
          Toast.show({
            type: 'info',
            text1: 'Battery Optimization is ON',
            text2: 'Tap to disable it for better notification delivery.',
            position: 'top',
            visibilityTime: 10000,
            onPress: async () => {
              await notifee.openBatteryOptimizationSettings();
            },
          });
        }
      }
    };

    initialize();
  }, []);
useEffect(() => {
    const checkNotificationClick = async () => {
      const data = await AsyncStorage.getItem('notificationAction');
      if (data) {
        const {screen, params} = JSON.parse(data);
        await AsyncStorage.removeItem('notificationAction');
        navigationRef.current?.navigate(screen, params);
      }
    };

    checkNotificationClick();
  }, []);
  // Get FCM token and store it
  async function getFcmToken() {
    try {
      const fcmToken = await messaging().getToken();
      if (fcmToken) {
        console.log('FCM Token:', fcmToken);
        await AsyncStorage.setItem('fcmToken', fcmToken);
      }
    } catch (error) {
      console.log('Error getting FCM token:', error);
    }
  }

  // Foreground handler
  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      //const {title, body} = remoteMessage.notification || {};
      const {title, body, otp, phoneNumber, screen, bookingId, ...params} =
        remoteMessage.data || {};

      console.log('📩 Foreground Notification:', {
        title,
        body,
        otp,
        phoneNumber,
      });
      await notifee.createChannel({
        id: 'tow-neewds',
        name: 'TowNeeds Notifications',
        importance: AndroidImportance.HIGH,
      });
      console.log('Navigating to:', screen, 'with params:', params);

      // Toast.show({
      //   type: 'success',
      //   text1: title || 'Notification',
      //   text2: body || '',
      //   position: 'top',
      //   visibilityTime: 10000,
      //   onPress: () =>
      //     navigate({
      //       name: 'ProviderArrived', // ✅ required
      //       params: {bookingId: 'BLK538203062025'},
      //     }),
      // });

      await notifee.displayNotification({
        title,
        body,
        // android: {
        //   channelId: 'tow-neewds',
        //   smallIcon: 'ic_launcher',
        //   pressAction: {id: 'default'},
        // },
        android: {
          channelId: 'tow-neewds',
          smallIcon: 'ic_launcher',
          pressAction: {id: 'navigate'}, // ✅ unique ID for handler
        },
        data: {
          screen: 'ProviderArrived' || '', // pass screen name
          ...params, // pass all other params (like bookingId)
        },
      });
    });

    return unsubscribe;
  }, []);

  // Background click
  useEffect(() => {
    const unsubscribe = messaging().onNotificationOpenedApp(
      async remoteMessage => {
        const {title, body, phoneNumber, otp, screen, ...params} =
          remoteMessage.data || {};

        console.log('🔙 Notification clicked in background:', {
          title,
          body,
          phoneNumber,
          otp,
        });

        // Toast.show({
        //   type: 'success',
        //   text1: title,
        //   text2: body,
        //   position: 'top',
        //   visibilityTime: 10000,
        //   onPress: () =>
        //     navigate({
        //       name: 'ProviderArrived', // ✅ required
        //       params: {bookingId: 'BLK538203062025'},
        //     }),
        // });
        // if (screen) {
        //   navigate(screen, params);
        // }

        await notifee.displayNotification({
          title,
          body,
          // android: {
          //   channelId: 'tow-neewds',
          //   smallIcon: 'ic_launcher',
          //   pressAction: {id: 'default'},
          // },
          android: {
            channelId: 'tow-neewds',
            smallIcon: 'ic_launcher',
            pressAction: {id: 'default'}, // ✅ unique ID for handler
          },
          data: {
            screen: 'ProviderArrived',
            bookingId: 'BLK538203062025', // your param
          },
        });

        //navigate('OtpLogin', {otp, phoneNumber});
      },
    );

    return unsubscribe;
  }, []);

  // App was killed (cold start)
  useEffect(() => {
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage?.data) {
          const {title, body, phoneNumber, otp} = remoteMessage.data;

          console.log(
            '🧊 App opened from killed state via notification:',
            remoteMessage.data,
          );

          Toast.show({
            type: 'success',
            text1: title,
            text2: body,
          });
          if (remoteMessage?.data?.screen) {
            const {screen, ...params} = remoteMessage.data;
            navigationRef?.current?.navigate(screen, params);
          }
          // navigationRef?.current?.navigate('OtpLogin', {otp, phoneNumber});
        }
      });
  }, []);

  // Fallback if background notification was saved manually
  useEffect(() => {
    const checkNotificationAction = async () => {
      const jsonValue = await AsyncStorage.getItem('notificationAction');
      if (jsonValue) {
        const {screen, params} = JSON.parse(jsonValue);
        await AsyncStorage.removeItem('notificationAction');
        navigationRef?.current?.navigate(screen, params);
      }
    };

    checkNotificationAction();
  }, []);

  return null;
};

export default NotificationsHandler;
