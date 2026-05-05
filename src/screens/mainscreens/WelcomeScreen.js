import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  PermissionsAndroid,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {widthToDp, heightToDp} from '../../utils/responsive';
import {verticalScale} from '../../components/scale';
import Geocoder from '../../components/Geocoder';
import {getStoredLocation} from '../../components/LocationManager';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useProfile} from '../../components/ProfileContext';

const WelcomeScreen = ({navigation, route}) => {
  const [onDuty, setOnDuty] = React.useState(true);
  const {getAddressFromCoordinates, address, loading, error} = Geocoder();
  const [serviceAddress, setServiceAddress] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [storedAsyn, setStoredAsyn] = useState(null);
  const [isloading, setIsLoading] = useState(true);
  const {profileData, refreshProfileData, appSettings} = useProfile();

  // useEffect(() => {
  //   // loadLocation();
  //   const fetchUserLocation = async () => {
  //     const location = await getStoredLocation();

  //     if (location) {
  //       //setUserLocation(location);
  //       const serviceAddress = await getAddressFromCoordinates(
  //         location.latitude,
  //         location.longitude,
  //       );
  //       setServiceAddress(serviceAddress);
  //       // await fetchBooking(location);

  //       // console.log('serviceAddress', serviceAddress);
  //     } else {
  //       //console.error('Failed to get location');
  //       console.warn('User location is still unavailable.');
  //     }
  //     setUserLocation(location);
  //   };
  //   fetchUserLocation();
  // }, []);
  useEffect(() => {
    refreshProfileData();
  }, []);

  useEffect(() => {
    console.log('👤 Profile Data:', profileData);
  }, [profileData]);

  useEffect(() => {
    const fetchUserLocation = async () => {
      setIsLoading(true); // 🔹 Start loading
      
      // Give LocationManager time to initialize
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const location = await getStoredLocation();

      if (location) {
        setUserLocation(location); // ✅ only set if valid

        const serviceAddress = await getAddressFromCoordinates(
          location.latitude,
          location.longitude,
        );
        setServiceAddress(serviceAddress);
        // Optionally call fetchBooking(location);
      } else {
        console.warn('⚠️ User location is still unavailable.');
      }
      setIsLoading(false); // 🔹 End loading
    };

    fetchUserLocation();
  }, []);

  const loadLocation = async () => {
    const storedLocation = await getStoredLocation();
    console.log('storedLocation', storedLocation);
  };

  const handleDutyToggle = () => {
    setOnDuty(prev => !prev);
    navigation.navigate('DriverHome');
  };
  if (isloading) {
    return <ActivityIndicator size="large" color="#000" />;
  }
  if (!profileData) {
    return <ActivityIndicator size="large" color="#000" />;
  }

  return (
    <View style={welcomeStyles.container}>
      {/* Top bar */}
      <View style={welcomeStyles.topBar}>
        <TouchableOpacity style={welcomeStyles.menuBtn}>
          {/* <MenuLines /> */}
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            welcomeStyles.statusContainer,
            {backgroundColor: onDuty ? '#00C853' : '#D32F2F'},
          ]}
          onPress={handleDutyToggle}>
          <Text style={welcomeStyles.statusText}>
            {onDuty ? 'On Duty' : 'Off Duty'}
          </Text>
          <View style={welcomeStyles.iconCircle}>
            {/* Placeholder car icon */}
            <Text style={{fontSize: 18}}>🚗</Text>
          </View>
        </TouchableOpacity>
        <Text style={welcomeStyles.distanceText}>0-7 km</Text>
      </View>
      {/* Mechanic Illustration */}
      <View style={welcomeStyles.centerContent}>
        {/* Replace with your SVG or image if available */}
        <Image
          source={require('../../assets/images/mechanic.png')}
          style={welcomeStyles.mechanicImg}
          resizeMode="contain"
        />
        {/* <Text>{JSON.stringify(userLocation)}</Text>
          <Text>{JSON.stringify(serviceAddress)}</Text> */}
      </View>
    </View>
  );
};

const welcomeStyles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  topBar: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingRight: 20,
  },
  menuBtn: {
    width: 40,
    height: 40,
    backgroundColor: '#fff',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowOffset: {width: 0, height: 1},
  },
  menuLine: {
    width: 22,
    height: 3,
    backgroundColor: '#222',
    marginVertical: 2,
    borderRadius: 2,
  },
  statusContainer: {
    flexDirection: 'row',
    paddingVertical: 5,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
    gap: 4,
  },
  statusText: {
    color: '#fff',
    marginRight: 5,
    fontWeight: 'bold',
    fontSize: 16,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 10,
  },
  distanceText: {
    fontWeight: '600',
    fontSize: 15,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: verticalScale(90),
  },
  mechanicImg: {
    width: 140,
    height: 140,
  },
});

export default WelcomeScreen;
