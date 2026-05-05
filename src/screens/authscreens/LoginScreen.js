import React, {useState, useEffect} from 'react';
import {
  BackHandler,
  Alert,
  Linking,
  Platform,
  Button,
  View,
} from 'react-native';
//import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
//import auth from '@react-native-firebase/auth';
//import {getAuth, onAuthStateChanged} from '@react-native-firebase/auth';
import { GoogleAuthProvider, signInWithCredential, getAuth } from '@react-native-firebase/auth';
 
//import  {firebase, initializeApp } from '@react-native-firebase/app';
 
//import messaging from '@react-native-firebase/messaging';
 
// async function requestUserPermission() {
//   const authStatus = await messaging().requestPermission();
//   const enabled =
//     authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
//     authStatus === messaging.AuthorizationStatus.PROVISIONAL;
 
//   if (enabled) {
//     console.log('Authorization status:', authStatus);
//   }
// }
 
const firebaseConfig = {
  apiKey: 'AIzaSyCBNtrrLR9iGYDVLKom-GUnDWOSBgxI_qE',
  authDomain: 'towpartner-67018.firebaseapp.com',
  projectId: 'towpartner-67018',
  storageBucket: 'towpartner-67018.appspot.com',
  messagingSenderId: '993774040616',
  appId: '1:993774040616:android:ff91eb103a57891e67e71d',
  measurementId: 'YOUR_MEASUREMENT_ID',
};
  
const LoginScreen = ({setIsLoggedIn}) => {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(); 
 
  useEffect(() => {
    // if (firebase.apps.length === 0) {
    //  firebase.initializeApp(firebaseConfig);
    // }
    //firebase.initializeApp(firebaseConfig);
    // Optional: Get the authentication instance
    //const auth = getAuth();
    //const app = initializeApp(firebaseConfig);
    // Configure Google Sign-In
    GoogleSignin.configure({
      webClientId: '993774040616-1a8q3dlhkppv06a6hd5v9iqtrn7mn796.apps.googleusercontent.com',
      offlineAccess: true,
      forceCodeForRefreshToken: true,
    });
  }, []);
 
  async function onGoogleButtonPress() {
    try {
      // Check if your device supports Google Play
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      
      // Get the users ID token
      const { idToken } = await GoogleSignin.signIn();
      
      // Create a Google credential with the token
      const googleCredential = GoogleAuthProvider.credential(idToken);
      
      // Sign-in the user with the credential
      const userCredential = await signInWithCredential(getAuth(), googleCredential);
      
      console.log('User signed in successfully:', userCredential.user);
      setIsLoggedIn(true);
    } catch (error) {
      console.error('Google Sign-In error:', error);
      handleGoogleSignInError(error);
    }
  }
  
 
  const handleGoogleSignInError = error => {
    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      Alert.alert('Sign In Cancelled', 'You cancelled the sign in flow');
    } else if (error.code === statusCodes.IN_PROGRESS) {
      Alert.alert('Sign In In Progress', 'Sign in is already in progress');
    } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      Alert.alert('Play Services Not Available', 'Please update Google Play Services');
    } else if (error.code === statusCodes.DEVELOPER_ERROR) {
      Alert.alert(
        'Configuration Error',
        'Please make sure you have:\n1. Added your SHA-1 fingerprint to Google Cloud Console\n2. Enabled Google Sign-In API\n3. Added the correct OAuth client IDs'
      );
    } else {
      Alert.alert('Error', 'An unexpected error occurred during sign in');
    }
  };
  async function onNormalButtonPress() {
    try {
      setIsLoggedIn(true);
    } catch (error) {
      console.error('Error during sign in: ', error);
      Alert.alert('Error', 'Failed to sign in with Google');
    }
  }
  return (
    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
      <Button title="Sign In with Google" onPress={onNormalButtonPress} />
    </View>
  );
};
 
export default LoginScreen;