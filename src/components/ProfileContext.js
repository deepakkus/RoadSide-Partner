import React, {createContext, useState, useContext, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from './axios';

const ProfileContext = createContext();

export const ProfileProvider = ({children}) => {
  const [profileData, setProfileData] = useState(null);
  const [appSettings, setAppSettings] = useState(null);

  const updateProfileData = async newData => {
    try {
      await AsyncStorage.setItem('profileData', JSON.stringify(newData));
      setProfileData(newData);
    } catch (error) {
      console.error('Error updating profile data:', error);
    }
  };

  const refreshProfileData = async () => {
    console.log('ram ram');
    try {
      const userData = await AsyncStorage.getItem('userData');
      console.log('userData con==' + userData);
      if (!userData) {
        return;
      }

      const response = await axios.get('provider-profile', {
        headers: {
          Authorization: `Bearer ${JSON.parse(userData)}`,
        },
      });
      console.log('refreshhDataProfile--' + JSON.stringify(response?.data));
      const profile = response?.data;
      await AsyncStorage.setItem('profileData', JSON.stringify(profile));
      setProfileData(profile);
    } catch (error) {
      console.error('Error refreshing profile data:', error);
    }
  };

  const fetchAppSettings = async () => {
    try {
      const response = await axios.get('getCurrencyCode'); // 👈 Your API

      //await AsyncStorage.setItem('appSettings', JSON.stringify(response.data));
      // setAppSettings(response.data);
      setAppSettings(response.data.data);
      const settings = response?.data?.data;

      if (settings) {
        await AsyncStorage.setItem('appSettings', JSON.stringify(settings));
        setAppSettings(settings);
      } else {
        console.warn('No app settings found in response.');
      }
    } catch (error) {
      console.error('Error fetching app settings:', error);
    }
  };

  useEffect(() => {
    const loadDataFromStorage = async () => {
      try {
        const storedProfile = await AsyncStorage.getItem('profileData');
        const storedSettings = await AsyncStorage.getItem('appSettings');

        if (storedProfile) setProfileData(JSON.parse(storedProfile));
        if (storedSettings) setAppSettings(JSON.parse(storedSettings));
      } catch (error) {
        console.error('Error loading stored data:', error);
      }
    };

    loadDataFromStorage();
  }, []);

  useEffect(() => {
    console.log('appSettings inside context:', appSettings);
  }, [appSettings]);

  return (
    <ProfileContext.Provider
      value={{
        profileData,
        updateProfileData,
        refreshProfileData,
        appSettings,
        fetchAppSettings,
      }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};
