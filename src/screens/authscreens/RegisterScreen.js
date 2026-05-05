import React, { useState, useContext, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  PixelRatio,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { AuthContext } from '../../components/AuthContext';
import Toast from 'react-native-toast-message';
import axios from '../../components/axios';
import qs from 'qs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getStoredLocation } from '../../components/LocationManager';

// dimension
const { width, height } = Dimensions.get('window');

const widthToDp = number => {
  let givenWidth = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((width * givenWidth) / 100);
};

const heightToDp = number => {
  let givenheight = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((height * givenheight) / 100);
};

const RegisterScreen = ({ navigation }) => {
  const { login } = useContext(AuthContext);
  const [pre_loader, setPreLoader] = useState(false);
  const [sia, setSia] = useState(1); // 1 for Yes, 0 for No
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [location, setLocation] = useState(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);

  const [base_info, setBaseInfo] = useState({
    first_name: '',
    last_name: '',
    email: '',
    birth_date: '',
    postcode: '',
    password: '',
  });

  useEffect(() => {
    loadLocation();
  }, []);

  const loadLocation = async () => {
    try {
      setIsLoadingLocation(true);
      const storedLocation = await getStoredLocation();
      console.log('Stored location:', storedLocation);
      if (storedLocation) {
        setLocation(storedLocation);
      } else {
        // If no location found, show a toast
        Toast.show({
          type: 'error',
          text1: 'Unable to get location. Please try again.',
          position: 'bottom',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('Error loading location:', error);
      Toast.show({
        type: 'error',
        text1: 'Error loading location',
        position: 'bottom',
        visibilityTime: 3000,
      });
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split('T')[0];
      setBaseInfo(prevstate => ({ ...prevstate, birth_date: formattedDate }));
    }
  };

  const validateFields = () => {
    if (
      base_info.first_name === '' ||
      base_info.last_name === '' ||
      base_info.email === '' ||
      base_info.birth_date === '' ||
      base_info.postcode === '' ||
      base_info.password === ''
    ) {
      Toast.show({
        type: 'error',
        text1: 'All fields are required!',
        position: 'bottom',
        visibilityTime: 3000,
      });
      return false;
    }

    if (base_info.first_name.charAt(0).match(/^[0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+$/)) {
      Toast.show({
        type: 'error',
        text1: 'First name should start with alphabet only!',
        position: 'bottom',
        visibilityTime: 3000,
      });
      return false;
    }

    if (base_info.last_name.charAt(0).match(/^[0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+$/)) {
      Toast.show({
        type: 'error',
        text1: 'Last name should start with alphabet only!',
        position: 'bottom',
        visibilityTime: 3000,
      });
      return false;
    }

    if (!base_info.email.match(/\S+@\S+\.\S+/)) {
      Toast.show({
        type: 'error',
        text1: 'Please enter a valid email!',
        position: 'bottom',
        visibilityTime: 3000,
      });
      return false;
    }

    if (base_info.password.length < 8) {
      Toast.show({
        type: 'error',
        text1: 'Password should be at least 8 characters!',
        position: 'bottom',
        visibilityTime: 3000,
      });
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateFields()) return;

    // If location is still loading, show a message
    if (isLoadingLocation) {
      Toast.show({
        type: 'error',
        text1: 'Please wait while we get your location',
        position: 'bottom',
        visibilityTime: 3000,
      });
      return;
    }

    setPreLoader(true);
    try {
      const data = {
        first_name: base_info.first_name,
        last_name: base_info.last_name,
        email: base_info.email,
        birth_date: base_info.birth_date,
        postcode: base_info.postcode,
        password: base_info.password,
        sia_license: sia,
        latitude: location?.latitude || '',
        longitude: location?.longitude || '',
      };
      console.log('Sending data:', data);
      const options = {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        data: qs.stringify(data),
        url: 'create-provider',
      };

      const res = await axios(options);
      console.log('ress=='+ JSON.stringify(res))
      setPreLoader(false);

      if (res.data.status === '200') {
        Toast.show({
          type: 'success',
          text1: 'Registration successful!',
          position: 'bottom',
          visibilityTime: 3000,
        });
        login(res.data.access_token, res.data.id);
      } else {
        Toast.show({
          type: 'error',
          text1: res.data.message,
          position: 'bottom',
          visibilityTime: 3000,
        });
      }
    } catch (err) {
      console.log('Registration error:', err);
      setPreLoader(false);
      Toast.show({
        type: 'error',
        text1: 'Server problem occurred!',
        position: 'bottom',
        visibilityTime: 3000,
      });
    }
  };

  return (
    <View style={styles.main__container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <TouchableOpacity 
        style={styles.backBtn}
        onPress={() => navigation.navigate('LoginMainScreen')}>
        <Ionicons name="arrow-back" size={widthToDp(7)} color="#222" />
      </TouchableOpacity>
      <ScrollView contentContainerStyle={{ paddingBottom: heightToDp('0%') }}>
        <View style={styles.upper__container}>
          <Text style={styles.upper__text}>Create Account</Text>
        </View>

        <View style={styles.middle__container}>
          <View style={styles.middle__text__container}>
            <TextInput
              value={base_info.first_name}
              onChangeText={text =>
                setBaseInfo(prevstate => ({ ...prevstate, first_name: text }))
              }
              placeholder="First Name"
              style={styles.middle__text__style}
            />
            <TextInput
              value={base_info.last_name}
              onChangeText={text =>
                setBaseInfo(prevstate => ({ ...prevstate, last_name: text }))
              }
              placeholder="Last Name"
              style={styles.middle__text__style}
            />
            <TextInput
              value={base_info.email}
              onChangeText={text =>
                setBaseInfo(prevstate => ({ ...prevstate, email: text }))
              }
              placeholder="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.middle__text__style}
            />
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={styles.middle__text__style}>
              <Text style={styles.dateText}>
                {base_info.birth_date || 'Birth Date (YYYY-MM-DD)'}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={base_info.birth_date ? new Date(base_info.birth_date) : new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDateChange}
                maximumDate={new Date()}
              />
            )}
            <TextInput
              value={base_info.postcode}
              onChangeText={text =>
                setBaseInfo(prevstate => ({ ...prevstate, postcode: text }))
              }
              placeholder="Postcode"
              keyboardType="number-pad"
              style={styles.middle__text__style}
            />
            <TextInput
              value={base_info.password}
              onChangeText={text =>
                setBaseInfo(prevstate => ({ ...prevstate, password: text }))
              }
              placeholder="Password"
              secureTextEntry
              style={styles.middle__text__style}
            />

            <View style={styles.siaContainer}>
              <Text style={styles.siaLabel}>Do you have SIA License?</Text>
              <View style={styles.radioContainer}>
                <TouchableOpacity
                  style={styles.radioButton}
                  onPress={() => setSia(1)}>
                  <View style={[styles.radio, sia === 1 && styles.radioSelected]} />
                  <Text style={styles.radioText}>Yes</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.radioButton}
                  onPress={() => setSia(0)}>
                  <View style={[styles.radio, sia === 0 && styles.radioSelected]} />
                  <Text style={styles.radioText}>No</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {pre_loader && <ActivityIndicator color="red" size={40} />}

        <View style={styles.lower__Container}>
          <TouchableOpacity
            onPress={handleRegister}
            style={styles.lower__txt__container}>
            <Text style={styles.lower__txt__style}>Continue</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  main__container: {
    backgroundColor: '#ffff',
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 40,
    paddingHorizontal: widthToDp('5%'),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    paddingBottom: heightToDp('5%'),
  },
  backBtn: {
    position: 'absolute',
    left: widthToDp(4),
    top: heightToDp(8),
    zIndex: 10,
  },
  upper__container: {
    marginTop: heightToDp('3%'),
  },
  upper__text: {
    fontSize: widthToDp('7%'),
    alignSelf: 'center',
    color: '#000000B2',
    fontFamily: 'Montserrat-SemiBold',
  },
  middle__container: {
    paddingHorizontal: widthToDp('7%'),
    marginTop: heightToDp('5%'),
  },
  middle__text__style: {
    backgroundColor: '#C4C4C473',
    paddingHorizontal: widthToDp('5%'),
    marginTop: heightToDp('3%'),
    borderRadius: 8,
    height: 48,
  },
  lower__txt__container: {
    borderRadius: 30,
    backgroundColor: '#000000',
    alignSelf: 'center',
    width: widthToDp('90%'),
    alignItems: 'center',
    paddingHorizontal: widthToDp('1.7%'),
    height: 48,
    justifyContent: 'center',
    marginTop: 20,
  },
  lower__Container: {
    color: '#FFFFFF',
    marginTop: heightToDp('0.5%'),
  },
  lower__txt__style: {
    color: '#FFFFFF',
    fontSize: widthToDp('4.5%'),
    fontFamily: 'Montserrat-Regular',
  },
  siaContainer: {
    marginTop: heightToDp('3%'),
    paddingHorizontal: widthToDp('2%'),
  },
  siaLabel: {
    fontSize: widthToDp('4%'),
    color: '#000000B2',
    marginBottom: heightToDp('2%'),
  },
  radioContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: widthToDp('40%'),
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radio: {
    height: 20,
    width: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    backgroundColor: '#000',
  },
  radioText: {
    marginLeft: widthToDp('2%'),
    fontSize: widthToDp('4%'),
    color: '#000000B2',
  },
  dateText: {
    color: '#000000B2',
    fontSize: widthToDp('4%'),
    paddingVertical: heightToDp('1.5%'),
  },
});

export default RegisterScreen; 