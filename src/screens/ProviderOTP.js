import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {widthToDp, heightToDp} from '../utils/responsive';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import axios from '../components/axios';
import {launchCamera} from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import qs from 'qs';

const ProviderOTP = ({navigation, route}) => {
  //navigation.navigate('WorkSummary',{bookingId:'BLK908504062025'});

  const {bookingId, firstName, lastName, address, distance, price} =
    route.params;
  const [otp, setOtp] = useState(['', '', '', '']);
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRefs = [useRef(), useRef(), useRef(), useRef()];
  const insets = useSafeAreaInsets();

  // Clear image data on mount and unmount
  useEffect(() => {
    clearImageData();
    return () => {
      clearImageData();
    };
  }, []);

  const clearImageData = () => {
    setImage(null);
    setImageBase64(null);
  };

  // Handler for OTP input
  const handleOtpChange = (value, idx) => {
    const newOtp = [...otp];
    newOtp[idx] = value.replace(/[^0-9]/g, '').slice(0, 1);
    setOtp(newOtp);
    if (value && idx < 3) {
      inputRefs[idx + 1].current.focus();
    }
    if (!value && idx > 0) {
      inputRefs[idx - 1].current.focus();
    }
  };

  // Image picker with runtime permission
  const handleImagePick = async () => {
    try {
      // Clear any existing image data before taking new photo
      clearImageData();

      if (Platform.OS === 'android') {
        try {
          const permissions = [PermissionsAndroid.PERMISSIONS.CAMERA];

          // Add storage permissions based on Android version
          if (Platform.Version <= 32) {
            permissions.push(
              PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
            );
            permissions.push(
              PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            );
          } else {
            permissions.push(PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES);
          }

          const granted = await PermissionsAndroid.requestMultiple(permissions);

          const cameraGranted =
            granted[PermissionsAndroid.PERMISSIONS.CAMERA] ===
            PermissionsAndroid.RESULTS.GRANTED;

          if (!cameraGranted) {
            Alert.alert(
              'Permission Required',
              'Camera permission is required to take photos.',
              [{text: 'OK', onPress: () => console.log('OK Pressed')}],
            );
            return;
          }
        } catch (err) {
          console.warn(err);
          return;
        }
      }

      const options = {
        mediaType: 'photo',
        includeBase64: true,
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.7,
        saveToPhotos: false,
      };

      console.log('Launching camera with options:', options);
      const result = await launchCamera(options);
      console.log('Camera result received');

      if (!result || result.didCancel) {
        console.log('User cancelled camera');
        return;
      }

      if (result.errorCode || result.errorMessage) {
        console.log('Camera Error:', result.errorMessage);
        Alert.alert('Error', result.errorMessage || 'Failed to take photo');
        return;
      }

      if (
        !result.assets ||
        !Array.isArray(result.assets) ||
        result.assets.length === 0
      ) {
        console.log('No valid assets in response');
        Alert.alert('Error', 'No image was captured');
        return;
      }

      const asset = result.assets[0];

      if (!asset.uri) {
        console.log('No URI in asset');
        Alert.alert('Error', 'Failed to capture image');
        return;
      }

      console.log('Setting image URI:', asset.uri);
      setImage(asset.uri);

      // Handle base64 data carefully
      if (asset.base64) {
        const base64String = `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`;
        console.log(
          'Base64 image data:',
          base64String.substring(0, 100) + '...',
        ); // preview first 100 chars
        setImageBase64(base64String);
      } else {
        console.log('No base64 data in asset');
        Alert.alert('Warning', 'Image captured but quality might be reduced');
      }
    } catch (error) {
      console.log('Error in handleImagePick:', error);
      console.log('Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name,
      });
      Alert.alert('Error', 'Failed to process image. Please try again.');
      clearImageData();
    }
  };

  // Confirm button handler
  const handleConfirm = async () => {
    const enteredOtp = otp.join('');
    if (enteredOtp.length !== 4) {
      Alert.alert('Error', 'Please enter a valid 4-digit OTP');
      return;
    }
    if (!imageBase64) {
      Alert.alert('Error', 'Please upload a photo as proof');
      return;
    }
    setSubmitting(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        throw new Error('User ID not available');
      }

      let data = {
        booking_id: bookingId,
        provider_id: userId,
        booking_otp: enteredOtp,
        before_work_proof: imageBase64,
      };
      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'verify-booking-otp',
      };
      console.log(data);
      const response = await axios(options);

      console.log(enteredOtp);
      console.log('verify-booking-' + JSON.stringify(response));
      if (response.data && response.data.status === '200') {
        clearImageData();
        Alert.alert('Success', 'OTP verified and proof uploaded!', [
          {
            text: 'OK',
            onPress: () =>
              navigation.navigate('WorkProof', {
                bookingId,
                firstName,
                lastName,
                address,
                distance,
                price,
              }),
          },
        ]);
      } else {
        Alert.alert('Error', response.data?.message || 'Failed to verify OTP');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to verify OTP');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
      <View style={{flex: 1, justifyContent: 'space-between'}}>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          keyboardShouldPersistTaps="handled">
          {/* Top Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => {
                clearImageData();
                navigation.goBack();
              }}>
              <Ionicons name="close" size={widthToDp(6.5)} color="#000" />
            </TouchableOpacity>
          </View>
          <View style={{padding: widthToDp(7), width: '100%'}}>
            {/* Title and Subtitle */}
            <Text style={styles.title}>Enter OTP</Text>
            <Text style={styles.subtitle}>
              Enter the OTP displayed in Customer's App to start the ride
            </Text>
          </View>
          {/* OTP Inputs */}
          <View style={styles.otpRow}>
            {[0, 1, 2, 3].map(idx => (
              <TextInput
                key={idx}
                ref={inputRefs[idx]}
                style={styles.otpInput}
                keyboardType="number-pad"
                maxLength={1}
                value={otp[idx]}
                onChangeText={val => handleOtpChange(val, idx)}
                textAlign="center"
                returnKeyType="next"
                onKeyPress={({nativeEvent}) => {
                  if (nativeEvent.key === 'Backspace' && !otp[idx] && idx > 0) {
                    inputRefs[idx - 1].current.focus();
                  }
                }}
              />
            ))}
          </View>
          {/* Upload Proof */}
          <View style={styles.middleContainer}>
            <Text style={styles.uploadLabel}>Upload proof before problem</Text>
            <TouchableOpacity
              style={styles.imageBox}
              onPress={() => handleImagePick()}>
              {image ? (
                <Image source={{uri: image}} style={styles.image} />
              ) : (
                <Text style={styles.imagePlaceholder}>Tap to add image</Text>
              )}
            </TouchableOpacity>
          </View>
          <View style={{height: heightToDp(2)}} />
        </ScrollView>
        {/* Confirm Button at the bottom */}
        <View
          style={{
            paddingHorizontal: widthToDp(5),
            paddingBottom: heightToDp(3) + insets.bottom,
            backgroundColor: 'transparent',
          }}>
          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={handleConfirm}
            disabled={submitting}>
            {submitting ? (
              <ActivityIndicator color="#FFD600" />
            ) : (
              <Text style={styles.confirmBtnText}>Confirm</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: heightToDp(5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: widthToDp(4.5),
    marginBottom: heightToDp(2.2),
    alignSelf: 'flex-end',
  },
  title: {
    fontSize: widthToDp(5.5),
    fontWeight: '700',
    textAlign: 'center',
    marginTop: heightToDp(1.2),
    marginBottom: heightToDp(0.7),
  },
  subtitle: {
    fontSize: widthToDp(3.8),
    color: '#444',
    textAlign: 'center',
    marginBottom: heightToDp(3.5),
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: heightToDp(3.5),
    width: '80%',
  },
  otpInput: {
    borderBottomWidth: 2,
    borderColor: '#ccc',
    width: widthToDp(10),
    fontSize: widthToDp(5.5),
    marginHorizontal: widthToDp(3),
    textAlign: 'center',
    paddingVertical: heightToDp(0.7),
    color: '#000',
  },
  uploadLabel: {
    fontSize: widthToDp(3.8),
    color: '#000',
    marginBottom: heightToDp(1),
    textAlign: 'center',
  },
  imageBox: {
    width: widthToDp(45),
    height: widthToDp(45),
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: widthToDp(2),
    backgroundColor: '#fafafa',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: heightToDp(3.5),
  },
  imagePlaceholder: {
    color: '#bbb',
    fontSize: widthToDp(3.8),
    textAlign: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: widthToDp(2),
  },
  confirmBtn: {
    backgroundColor: '#000',
    borderRadius: widthToDp(3),
    paddingVertical: heightToDp(2),
    alignItems: 'center',
  },
  confirmBtnText: {
    color: '#FFD600',
    fontSize: widthToDp(5),
    fontWeight: '700',
    letterSpacing: 1,
  },
});

export default ProviderOTP;
