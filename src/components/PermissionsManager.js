import React, { useEffect, useState } from 'react';
import { Alert, Platform, Linking } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { requestNotificationPermission } from '../utils/requestNotificationPermission';

const PermissionsManager = () => {
  const [notificationGranted, setNotificationGranted] = useState(false);
  const [locationGranted, setLocationGranted] = useState(false);

  useEffect(() => {
    const requestPermissionsSequentially = async () => {
      // 1. Request notification permission using the centralized function
      try {
        const notificationGranted = await requestNotificationPermission();
        if (notificationGranted) {
          setNotificationGranted(true);
          console.log('✅ Notification permission granted');
        } else {
          console.log('❌ Notification permission denied');
          // Continue with location permission even if notification is denied
        }
      } catch (e) {
        console.log('Notification permission error:', e);
        // Continue with location permission even if notification fails
      }

      // 2. Wait longer before requesting location permission (avoid popup conflicts)
      setTimeout(() => {
        requestLocationPermission();
      }, 2000);
    };

    const requestLocationPermission = async () => {
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
        android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
      });

      const status = await check(permission);
      console.log('Location permission status:', status);

      if (status === RESULTS.GRANTED) {
        console.log('Location permission already granted');
        setLocationGranted(true);
        return;
      }

      if (status === RESULTS.BLOCKED) {
        Alert.alert(
          'Location Permission Blocked',
          'Please enable location permission in settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
        return;
      }

      // Request permission if not granted or blocked
      const result = await request(permission);
      console.log('Location permission request result:', result);

      if (result === RESULTS.GRANTED) {
        setLocationGranted(true);
        console.log('Location permission granted');
      } else {
        Alert.alert('Location permission denied');
      }
    };

    requestPermissionsSequentially();
  }, []);

  return null; // or your UI here

};

export default PermissionsManager;
