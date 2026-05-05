import { Platform, Alert, PermissionsAndroid } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const requestNotificationPermission = async () => {
  try {
    console.log('🔔 Requesting notification permission...');
    console.log('Platform:', Platform.OS);
    console.log('Android Version:', Platform.Version);

    let permissionGranted = false;

    if (Platform.OS === 'ios') {
      // For iOS, use notifee for permission request (more reliable)
      try {
        const settings = await notifee.requestPermission();
        console.log('Notifee permission result:', settings);
        
        if (settings.authorizationStatus >= 1) {
          permissionGranted = true;
          console.log('✅ iOS notification permission granted via notifee');
        } else {
          console.log('❌ iOS notification permission denied via notifee');
          Alert.alert('Notification Permission Required', 'Please enable notifications in Settings to receive updates.');
          return false;
        }
      } catch (notifeeError) {
        console.log('Notifee error:', notifeeError);
        Alert.alert('Error', 'Failed to request notification permission. Please try again.');
        return false;
      }
    } else if (Platform.OS === 'android' && Platform.Version >= 33) {
      // For Android 13+, use native permission request
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          {
            title: 'Notification Permission',
            message: 'This app needs notification permission to send you updates.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          permissionGranted = true;
          console.log('✅ Android notification permission granted');
        } else {
          console.log('❌ Android notification permission denied:', granted);
          Alert.alert('Notification Permission Required', 'Please enable notifications in Settings to receive updates.');
          return false;
        }
      } catch (err) {
        console.log('Android permission request error:', err);
        return false;
      }
    } else {
      // For Android < 13, permission is auto-granted
      permissionGranted = true;
      console.log('✅ Android < 13: notification permission auto-granted');
    }

    if (permissionGranted) {
      try {
        // Create notification channel for Android
        await notifee.createChannel({
          id: 'road-partner',
          name: 'RoadPartner Notifications',
          importance: AndroidImportance.HIGH,
        });

        // Try to get FCM token (optional, don't fail if it doesn't work)
        try {
          if (Platform.OS === 'ios') {
            await messaging().registerDeviceForRemoteMessages();
          }
          
          const fcmToken = await messaging().getToken();
          if (fcmToken) {
            console.log('📲 FCM Token:', fcmToken);
            await AsyncStorage.setItem('fcmToken', fcmToken);
          }
        } catch (fcmError) {
          console.log('FCM token error (non-critical):', fcmError);
          // Don't fail the whole process if FCM doesn't work
        }

        console.log('✅ All notification permissions granted and configured');
        return true;
      } catch (tokenError) {
        console.log('Token/channel creation error:', tokenError);
        // Even if token creation fails, permission was granted
        return true;
      }
    }

    return false;
  } catch (error) {
    console.error('❌ Notification permission error:', error);
    Alert.alert('Error', 'Failed to request notification permission. Please try again.');
    return false;
  }
};
