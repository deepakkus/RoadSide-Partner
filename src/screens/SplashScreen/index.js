// Import React and Component
import React, {useState, useEffect} from 'react';
import {
  TouchableOpacity,
  View,
  StyleSheet,
  Image,
  Text,
  Alert,
  Linking,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import SplashScreenRoot from 'react-native-splash-screen';

const SplashScreen = ({navigation}) => {
  useEffect(() => {
    SplashScreenRoot.hide();
  }, []);
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backgroundImageTouch}
        onPress={() => showVideo()}>
        <Image
          source={require('./src/assets/images/splash.png')}
          style={styles.backgroundImage}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImageTouch: {
    flex: 1,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',

    resizeMode: 'cover', // or 'stretch'
  },
});
