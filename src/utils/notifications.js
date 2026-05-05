import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const requestNotificationPermission = async () => {
  try {
    const authStatus = await messaging().hasPermission();
    const alreadyGranted =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (!alreadyGranted) {
      const newStatus = await messaging().requestPermission();
      if (
        newStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        newStatus === messaging.AuthorizationStatus.PROVISIONAL
      ) {
        console.log('🔔 Notification permission granted');
      } else {
        console.warn('Notification permission denied');
        return;
      }
    }

    // Get the token
    const fcmToken = await messaging().getToken();
    if (fcmToken) {
      console.log('✅ FCM Token:', fcmToken);
      await AsyncStorage.setItem('fcmToken', fcmToken);
    }
  } catch (error) {
    console.error('Notification permission error:', error);
  }
};
