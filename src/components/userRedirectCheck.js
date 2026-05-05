import React, { useEffect } from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from './axios';

const userRedirectCheck = () => {
  const navigation = useNavigation();

  const checkRedirectScreen = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        console.log('No userData found in AsyncStorage');
        return;
      }
      const response = await axios.get('redirect-screen', {
        params: {
          provider_id: userId
        },
      });
      console.log('redirect45-' + JSON.stringify(response));

      if (response?.data?.status === 200 && response?.data?.data?.redirect_screen) {
        const {
          redirect_screen,
          bookingId,
          firstName,
          lastName,
          distance,
          price,
          s_latitude,
          s_longitude,
          status,
        } = response.data.data;

        navigation.navigate(redirect_screen, {
          bookingId,
          firstName,
          lastName,
          distance,
          price,
          s_latitude,
          s_longitude,
          status,
        });
      } else {
         navigation.navigate('Welcome');
        console.log('No redirect screen. Staying on current page.');
      }
    } catch (error) {
      console.error('Error checking redirect screen:', error);
    }
  };

  useEffect(() => {
    checkRedirectScreen();
  }, []);
};

export default userRedirectCheck;
