import React, { useEffect, useRef, useContext, useState } from 'react';
import { View, StyleSheet, Dimensions, Text, Image, Animated } from 'react-native';
import Video from 'react-native-video';
import SplashScreen from 'react-native-splash-screen';
import { AuthContext } from '../../components/AuthContext';
import { useNavigation } from '@react-navigation/native';

const Splash = ({}) => {
  const navigation = useNavigation();
  const hasNavigated = useRef(false);
  const { userToken } = useContext(AuthContext);
  const [error, setError] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // Don't hide native splash immediately - let it show for a bit
    const hideNativeSplash = setTimeout(() => {
      SplashScreen.hide();
    }, 1000);
    
    // Start animations after a short delay
    const startAnimations = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]).start();
    }, 500);

    // Navigate after 5 seconds total
    const timer = setTimeout(() => {
      handleNavigation();
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearTimeout(hideNativeSplash);
      clearTimeout(startAnimations);
    };
  }, []);

  const handleNavigation = () => {
    if (!hasNavigated.current) {
      hasNavigated.current = true;
      navigation.reset({
        index: 0,
        routes: [{ name: userToken ? 'DrawerNavigator' : 'LoginMainScreen' }],
      });
    }
  };

  const handleVideoEnd = () => {
    handleNavigation();
  };

  const handleVideoError = (error) => {
    console.log('Video Error:', error);
    setError('Error playing video');
    // Navigate after error
    setTimeout(handleNavigation, 2000);
  };

  return (
    <View style={styles.container}>
      {/* Simple white background */}
      <View style={styles.background} />
      
      {/* Logo with animation */}
      <Animated.View 
        style={[
          styles.logoContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          }
        ]}
      >
        <Image
          source={require('../../assets/images/app-icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.appName}>RoadPartner</Text>
      </Animated.View>

      {/* Optional: Video splash (uncomment if you want to use video) */}
      {/*
      <Video
        source={require('../../assets/images/splash.mp4')}
        style={styles.backgroundVideo}
        resizeMode="contain"
        repeat={false}
        onEnd={() => { console.log('Video ended'); handleVideoEnd(); }}
        onError={(e) => { console.log('Video error', e); handleVideoError(e); }}
        onLoad={() => { console.log('Video loaded'); }}
        paused={false}
        controls={false}
        fullscreen={false}
        ignoreSilentSwitch="ignore"
        playInBackground={false}
        playWhenInactive={false}
        rate={1.0}
        volume={1.0}
        muted={false}
        progressUpdateInterval={1000}
      />
      */}
      
      {error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff', // White background
    justifyContent: 'center',
    alignItems: 'center',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#ffffff', // White background
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 200,
    height: 200,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 20,
    textAlign: 'center',
  },
  backgroundVideo: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  errorText: {
    color: '#333333',
    position: 'absolute',
    bottom: 50,
  },
});

export default Splash; 