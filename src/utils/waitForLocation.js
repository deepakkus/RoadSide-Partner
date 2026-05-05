// utils/waitForLocation.js
import AsyncStorage from '@react-native-async-storage/async-storage';

export const waitForStoredLocation = async (retries = 5, delay = 1000) => {
  for (let i = 0; i < retries; i++) {
    const location = await AsyncStorage.getItem('userLocation');
    if (location) {
      return JSON.parse(location);
    }
    console.log(`🔄 Waiting for location... try ${i + 1}`);
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  console.warn('❌ Location not found after waiting');
  return null;
};
