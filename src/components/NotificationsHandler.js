// src/components/NotificationsHandler.js
import { useEffect, useState } from 'react';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, Platform } from 'react-native';
import Toast from 'react-native-toast-message';
import { navigationRef } from './RootNavigation';
import { requestNotificationPermission } from '../utils/requestNotificationPermission';

const NotificationsHandler = ({ shouldInit = false }) => {
  const [notificationPermissionGranted, setNotificationPermissionGranted] = useState(false);

useEffect(() => {
  console.log('🔔 NotificationsHandler mounted on ' + Platform.OS);
  // Remove the duplicate permission request here as it's handled in the main initialization
}, []);

// Permission requests are now handled centrally

  // ✅ INIT ONLY IF shouldInit === true
  useEffect(() => {
    if (!shouldInit) return;

    const initialize = async () => {
      try {
        // Use centralized permission function
        const permissionGranted = await requestNotificationPermission();
        if (permissionGranted) {
          setNotificationPermissionGranted(true);
          await getFcmToken();

          // Create notification channel for Android
          await notifee.createChannel({
            id: 'road-partner',
            name: 'RoadPartner Notifications',
            importance: AndroidImportance.HIGH,
          });

          // Check battery optimization on Android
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
        }
      } catch (err) {
        console.error('❌ Error initializing notifications:', err);
      }
    };

    initialize();
  }, [shouldInit]);

  // 🔁 Foreground notifications
  const displayedNotifications = new Set();

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      const id = remoteMessage.messageId;
      if (displayedNotifications.has(id)) return;

      displayedNotifications.add(id);

      const { title, body, screen, ...params } = remoteMessage.data || {};

      await notifee.displayNotification({
        id: params.bookingId || remoteMessage.messageId || undefined,
        title,
        body,
        android: {
          channelId: 'tow-neewds',
          smallIcon: 'ic_launcher',
          pressAction: { id: 'default' },
        },
        data: {
          screen,
          ...params,
        },
      });
    });

    return unsubscribe;
  }, []);

  // 🔘 Foreground notification press
  useEffect(() => {
    const unsubscribe = notifee.onForegroundEvent(async ({ type, detail }) => {
      if (type === EventType.PRESS) {
        const screen = detail.notification?.data?.screen;
        const params = { ...detail.notification?.data };
        delete params.screen;

        if (screen) {
          navigationRef.current?.navigate(screen, params);
          await notifee.cancelNotification(detail.notification.id);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // 🔙 Background notification opened
  useEffect(() => {
    const unsubscribe = messaging().onNotificationOpenedApp(async remoteMessage => {
      const { screen, ...params } = remoteMessage?.data || {};
      if (screen) {
        navigationRef.current?.navigate(screen, params);
      }
    });

    return unsubscribe;
  }, []);

  // 🚀 Notification click from quit state
  useEffect(() => {
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage?.data?.screen) {
          const { screen, ...params } = remoteMessage.data;
          navigationRef.current?.navigate(screen, params);
        }
      });
  }, []);

  // 🧠 Fallback retry: stored notificationAction in AsyncStorage
  useEffect(() => {
    const checkNotificationAction = async () => {
      const jsonValue = await AsyncStorage.getItem('notificationAction');
      if (jsonValue) {
        const { screen, params } = JSON.parse(jsonValue);

        const interval = setInterval(() => {
          if (navigationRef.current?.navigate) {
            clearInterval(interval);
            navigationRef.current.navigate(screen, params);
            AsyncStorage.removeItem('notificationAction');
          }
        }, 500);
      }
    };

    checkNotificationAction();
  }, []);

  // 🔐 FCM token
  const getFcmToken = async () => {
    try {
      const fcmToken = await messaging().getToken();
      if (fcmToken) {
        console.log('📱 FCM Token:', fcmToken);
        await AsyncStorage.setItem('fcmToken', fcmToken);
      }
    } catch (error) {
      console.log('❌ Error getting FCM token:', error);
    }
  };

  return null;
};

export default NotificationsHandler;
