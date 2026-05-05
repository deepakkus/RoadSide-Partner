import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {createDrawerNavigator} from '@react-navigation/drawer';

import LoginMainScreen from '../screens/authscreens/LoginMainScreen';
import LoginEmailScreen from '../screens/authscreens/LoginEmailScreen';
import RegisterScreen from '../screens/authscreens/RegisterScreen';
import ForgotPasswordScreen from '../screens/authscreens/ForgotPasswordScreen';
import WelcomeScreen from '../screens/mainscreens/WelcomeScreen';
import LoginMobileScreen from '../screens/authscreens/LoginMobileScreen';
import OtpLoginScreen from '../screens/authscreens/OtpLoginScreen';
const Stack = createStackNavigator();

const AuthRoute = () => {
  return (
    <Stack.Navigator
      initialRouteName="LoginMainScreen"
      screenOptions={{
        headerShown: false,
        headerStyle: {backgroundColor: '#0163d2'},
        headerTintColor: '#fff',
        headerTitleAlign: 'center',
      }}>
      <Stack.Screen name="LoginMainScreen" component={LoginMainScreen} />

      <Stack.Screen name="LoginEmailScreen" component={LoginEmailScreen} />
      <Stack.Screen name="RegisterScreen" component={RegisterScreen} />
      <Stack.Screen
        name="ForgotPasswordScreen"
        component={ForgotPasswordScreen}
      />
      <Stack.Screen name="LoginMobileScreen" component={LoginMobileScreen} />
      <Stack.Screen name="OtpLoginScreen" component={OtpLoginScreen} />
    </Stack.Navigator>
  );
};

export default AuthRoute;
