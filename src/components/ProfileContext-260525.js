import React, { createContext, useState, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from './axios';

const ProfileContext = createContext();

export const ProfileProvider = ({ children }) => {
  const [profileData, setProfileData] = useState(null);

  const updateProfileData = async (newData) => {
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
      console.log('userData: ' + userData);
      if (!userData) {
        return;
      }

      const response = await axios.get('provider-profile', {
        headers: {
          'Authorization': `Bearer ${JSON.parse(userData)}`,
        },
      });
      console.log('ram ram response', response.data);
      await AsyncStorage.setItem('profileData', JSON.stringify(response.data));
      setProfileData(response.data);
    } catch (error) {
      console.error('Error refreshing profile data:', error);
    }
  };

  return (
    <ProfileContext.Provider value={{ profileData, updateProfileData, refreshProfileData }}>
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
