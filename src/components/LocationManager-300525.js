import React, {useEffect, useState} from 'react';
import {
  Platform,
  Alert,
  PermissionsAndroid,
  NativeModules,
  Linking,
} from 'react-native';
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

  const promptToEnableLocation = () => {
    Alert.alert(
      'Location services disabled',
      'Please enable GPS or network location in system settings.',
      [
        {
          text: 'Open Settings',
          onPress: () => Linking.openSettings(),
        },
        {text: 'Cancel', style: 'cancel'},
      ],
    );
  };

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
          checkLocationProviders(); // ⬅️ check GPS/network status
          // Permission already granted
          await getCurrentLocation();
          break;
        case RESULTS.DENIED:
          // Permission not granted, request it
          const permissionResult = await request(permission);
          if (permissionResult === RESULTS.GRANTED) {
            await getCurrentLocation();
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
  const getCurrentLocation = async () => {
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
                if (error.code === 2) {
                  promptToEnableLocation();
                }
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
              if (fallbackError) {
                promptToEnableLocation();
              }
              if (fallbackError.code === 2) {
                // POSITION_UNAVAILABLE
                promptToEnableLocation();
              }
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
              forceRequestLocation: true,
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
        forceRequestLocation: true,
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
      return JSON.parse(locationString);
    }

    // If no location found and we haven't exceeded retry limit, wait and try again
    if (retryCount < 3) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second
      return getStoredLocation(retryCount + 1);
    }

    return null;
  } catch (error) {
    console.error('Error getting stored location:', error);
    return null;
  }
};
