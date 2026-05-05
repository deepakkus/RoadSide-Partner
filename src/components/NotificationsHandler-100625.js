// src/components/NotificationsHandler.js
import {useEffect, useState} from 'react';
import messaging from '@react-native-firebase/messaging';
import notifee, {AndroidImportance, EventType} from '@notifee/react-native';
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

  const displayedNotifications = new Set();
  // Foreground message handler

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      const id = remoteMessage.messageId;
      if (displayedNotifications.has(id)) return;

      displayedNotifications.add(id);

      const {title, body, screen, ...params} = remoteMessage.data || {};

      await notifee.displayNotification({
        id: params.bookingId || remoteMessage.messageId || undefined, // unique id
        title,
        body,
        android: {
          channelId: 'tow-neewds',
          smallIcon: 'ic_launcher',
          pressAction: {id: 'default'},
        },
        data: {
          screen,
          ...params,
        },
      });
    });

    return unsubscribe;
  }, []);

  // Handle notification press events while app is in foreground

  useEffect(() => {
    const unsubscribe = notifee.onForegroundEvent(async ({type, detail}) => {
      console.log('📥 onForegroundEvent triggered:', type, detail);

      if (type === EventType.PRESS) {
        console.log('👉 Notification press event:', detail);

        const screen = detail.notification?.data?.screen;
        const params = {...detail.notification?.data};
        delete params.screen;

        // Show an alert when notification is pressed
        // Alert.alert(
        //   'Notification Pressed',
        //   `You pressed notification with title: ${notification.title}`
        // );

        console.log('➡️ Navigating to:', screen, params);

        if (screen) {
          navigationRef.current?.navigate(screen, params);
          await notifee.cancelNotification(detail.notification.id);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Background notification opened handler
  useEffect(() => {
    const unsubscribe = messaging().onNotificationOpenedApp(
      async remoteMessage => {
        const {title, body, screen, ...params} = remoteMessage?.data || {};

        console.log('🔙 Notification clicked in background:', {
          title,
          body,
          screen,
          params,
        });

        if (screen) {
          navigationRef.current?.navigate(screen, params);
        }
      },
    );

    return unsubscribe;
  }, []);

  // App launched from quit state via notification

  useEffect(() => {
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage?.data?.screen) {
          const {screen, ...params} = remoteMessage.data;
          navigationRef.current?.navigate(screen, params);
        }
      });
  }, []);

  // Fallback check for stored notification action
  useEffect(() => {
    const checkNotificationAction = async () => {
      const jsonValue = await AsyncStorage.getItem('notificationAction');
      if (jsonValue) {
        const {screen, params} = JSON.parse(jsonValue);
        console.log(
          '➡️ Navigating to screen from notification:',
          screen,
          params,
        );

        // const interval = setInterval(() => {
        //   if (navigationRef.current?.navigate) {
        //     clearInterval(interval);
        //     navigationRef.current?.navigate(screen, params);
        //     AsyncStorage.removeItem('notificationAction');
        //   }
        // }, 500); // check every 500ms

        console.log('⏳ Waiting for navigationRef...');

        const interval = setInterval(() => {
          if (navigationRef.current?.navigate) {
            console.log('🚀 Navigation is ready, navigating now...');
            clearInterval(interval);
            navigationRef.current.navigate(screen, params);
            AsyncStorage.removeItem('notificationAction');
          } else {
            console.log('⛔ navigationRef not ready yet...');
          }
        }, 500);
      }
    };

    checkNotificationAction();
  }, []);

  return null;
};

export default NotificationsHandler;
