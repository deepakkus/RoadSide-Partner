import React, {useEffect, useState} from 'react';
import {Platform, Alert, AppState} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';

// Configure Geolocation
Geolocation.setRNConfiguration({
  skipPermissionRequests: false,
  authorizationLevel: 'whenInUse',
  locationProvider: 'auto', // <-- change from 'playServices' to 'auto'
  enableBackgroundLocationUpdates: false,
  forceRequestLocation: true,
  forceLocationManager: false,
  showLocationDialog: true,
  showSettingsDialog: true,
});

const LocationManager = () => {
  const [isLocationReady, setIsLocationReady] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  useEffect(() => {
  const subscription = AppState.addEventListener('change', async nextAppState => {
    if (nextAppState === 'active') {
      console.log('🔄 App resumed — checking and refreshing location');
      const location = await AsyncStorage.getItem('userLocation');
      if (!location) {
        getCurrentLocation();
      } else {
        console.log('✅ Stored location found on resume');
      }
    }
  });

  return () => subscription.remove();
}, []);

  const requestLocationPermission = async () => {
    try {
      // Check current permission status
      const permission = Platform.select({
        ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
        android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
      });

      const result = await check(permission);

      switch (result) {
        case RESULTS.GRANTED:
          // Permission already granted
          getCurrentLocation();
          break;
        case RESULTS.DENIED:
          // Permission not granted, request it
          const permissionResult = await request(permission);
          if (permissionResult === RESULTS.GRANTED) {
            getCurrentLocation();
          } else {
            Toast.show({
              type: 'error',
              text1: 'Location permission is required',
              text2: 'Please enable location access in settings',
              position: 'bottom',
            });
          }
          break;
        case RESULTS.BLOCKED:
          // Permission is blocked (user selected "Don't ask again")
          Toast.show({
            type: 'error',
            text1: 'Location permission is blocked',
            text2: 'Please enable location access in settings',
            position: 'bottom',
          });
          break;
        default:
          Toast.show({
            type: 'error',
            text1: 'Location permission error',
            text2: 'Please try again',
            position: 'bottom',
          });
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
      Toast.show({
        type: 'error',
        text1: 'Error requesting location permission',
        position: 'bottom',
      });
    }
  };

  // Try to get location with high accuracy, fallback to low accuracy if it fails
  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      async position => {
        try {
          const locationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          await AsyncStorage.setItem(
            'userLocation',
            JSON.stringify(locationData),
          );
          console.log('Location saved:', locationData);
          setIsLocationReady(true);
        } catch (error) {
          console.error('Error saving location:', error);
          Toast.show({
            type: 'error',
            text1: 'Error saving location',
            position: 'bottom',
          });
        }
      },
      error => {
        console.error('Error getting location:', error);
        // If high accuracy fails, try again with low accuracy
        if (
          error.code === error.TIMEOUT ||
          error.code === error.POSITION_UNAVAILABLE
        ) {
          Geolocation.getCurrentPosition(
            async position => {
              try {
                const locationData = {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                };
                await AsyncStorage.setItem(
                  'userLocation',
                  JSON.stringify(locationData),
                );
                console.log('Fallback location saved:', locationData);
                setIsLocationReady(true);
              } catch (error) {
                console.error('Error saving fallback location:', error);
                Toast.show({
                  type: 'error',
                  text1: 'Error saving fallback location',
                  position: 'bottom',
                });
              }
            },
            fallbackError => {
              console.error('Fallback error getting location:', fallbackError);
              Toast.show({
                type: 'error',
                text1: 'Error getting location',
                text2: 'Please check your location settings',
                position: 'bottom',
              });
            },
            {
              enableHighAccuracy: false,
              timeout: 30000, // 30 seconds
              maximumAge: 0,
              distanceFilter: 10,
            },
          );
        } else {
          // Show error as before
          switch (error.code) {
            case error.PERMISSION_DENIED:
              Toast.show({
                type: 'error',
                text1: 'Location permission denied',
                text2: 'Please enable location access in settings',
                position: 'bottom',
              });
              break;
            case error.POSITION_UNAVAILABLE:
              Toast.show({
                type: 'error',
                text1: 'Location unavailable',
                text2: 'Please check your location settings',
                position: 'bottom',
              });
              break;
            case error.TIMEOUT:
              Toast.show({
                type: 'error',
                text1: 'Location request timed out',
                text2: 'Please try again',
                position: 'bottom',
              });
              break;
            default:
              Toast.show({
                type: 'error',
                text1: 'Error getting location',
                text2: 'Please check your location settings',
                position: 'bottom',
              });
          }
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 30000, // 30 seconds
        maximumAge: 0,
        distanceFilter: 10,
      },
    );
  };

  return null;
};

export default LocationManager;

// Helper function to get stored location with retry mechanism
export const getStoredLocation = async (retryCount = 0) => {
  try {
    const locationString = await AsyncStorage.getItem('userLocation');
    if (locationString) {
      console.log(`📍 Found stored location after ${retryCount} retries`);
      return JSON.parse(locationString);
    }

    console.log(`⏳ Location not found, retry ${retryCount}`);

    if (retryCount < 3) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return getStoredLocation(retryCount + 1);
    }

    console.warn('❌ Location not found after maximum retries');
    return null;
  } catch (error) {
    console.error('Error getting stored location:', error);
    return null;
  }
};

