import React, { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../components/axios';
import { InteractionManager } from 'react-native';
import { navigationRef } from './RootNavigation';

const RedirectHandler = ({ navigationReady, userToken }) => {
  useEffect(() => {
    if (!navigationReady || !userToken) return;

    const checkRedirectScreen = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (!userId) return;

        const response = await axios.get('redirect-screen', {
          params: { provider_id: JSON.parse(userId) },
        });

        if (
          response?.data?.status === 200 &&
          response?.data?.data?.redirect_screen
        ) {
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

          // Delay navigation until after all animations/rendering finish
          InteractionManager.runAfterInteractions(() => {
            if (navigationRef.isReady()) {
              navigationRef.navigate(redirect_screen, {
                bookingId,
                firstName,
                lastName,
                distance,
                price,
                s_latitude,
                s_longitude,
                status,
              });
            }
          });
        }
      } catch (err) {
        console.error('RedirectHandler error:', err);
      }
    };

    checkRedirectScreen();
  }, [navigationReady, userToken]);

  return null;
};

export default RedirectHandler;
