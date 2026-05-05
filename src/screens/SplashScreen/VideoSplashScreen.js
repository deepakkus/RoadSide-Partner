import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Video from 'react-native-video';
import SplashScreen from 'react-native-splash-screen';
import { useNavigation } from '@react-navigation/native';

const VideoSplashScreen = ({}) => {
  const navigation = useNavigation();
  const hasNavigated = useRef(false);

  useEffect(() => {
    SplashScreen.hide(); // Hide native splash as soon as JS loads
  }, []);

  const goToLogin = () => {
    if (!hasNavigated.current) {
      hasNavigated.current = true;
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  };

  return (
    <View style={styles.container}>
      <Video
        source={require('../assets/images/splash.mp4')}
        style={styles.backgroundVideo}
        resizeMode="cover"
        repeat={false}
        onEnd={goToLogin}
        onError={goToLogin}
        paused={false}
        controls={false}
        fullscreen={true}
        ignoreSilentSwitch="obey"
        playInBackground={false}
        playWhenInactive={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  backgroundVideo: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
});

export default VideoSplashScreen; 