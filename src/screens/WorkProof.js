import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  ActivityIndicator,
  Alert,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import axios from '../components/axios';
import {launchCamera} from 'react-native-image-picker';
import {widthToDp, heightToDp} from '../utils/responsive';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import qs from 'qs';

import AsyncStorage from '@react-native-async-storage/async-storage';
const {width} = Dimensions.get('window');

const WorkProof = ({navigation, route}) => {
  const {bookingId, firstName, lastName, address, distance, price} =
    route.params;
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const insets = useSafeAreaInsets();

  // Image picker with runtime permission
  const handleImagePick = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'App needs camera permission to take photos.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        Alert.alert(
          'Permission Denied',
          'Camera permission is required to take a photo.',
        );
        return;
      }
    }
    launchCamera(
      {
        mediaType: 'photo',
        includeBase64: true,
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.8,
      },
      response => {
        if (response.didCancel) return;
        if (response.errorCode) {
          Alert.alert('Error', response.errorMessage || 'Failed to pick image');
          return;
        }
        // if (response.assets && response.assets.length > 0) {
        //   setImage(response.assets[0].uri);
        //   setImageBase64(response.assets[0].base64);
        // }
        if (response.assets && response.assets.length > 0) {
          const asset = response.assets[0];
          const {uri, base64, type} = asset;

          setImage(uri);

          const mimeType = type || 'image/jpeg'; // fallback to jpeg if not found
          const base64WithPrefix = `data:${mimeType};base64,${base64}`;
          setImageBase64(base64WithPrefix);
        }
      },
    );
  };

  // Submit proof
  const handleSubmit = async () => {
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
        after_work_proof: imageBase64,
      };
      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'upload-after-problem',
      };
      //console.log(data);
      const response = await axios(options);
      console.log('res-after-problem' + JSON.stringify(response));

      if (response.data && response.data.status === '200') {
        setImage(null);
        setImageBase64(null);
        Alert.alert('Success', 'Proof uploaded!', [
          {
            text: 'OK',
            onPress: () =>
              navigation.navigate('ProviderSignature', {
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
        Alert.alert(
          'Error',
          response.data?.message || 'Failed to upload proof',
        );
      }
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Failed to upload proof');
    } finally {
      setSubmitting(false);
    }
  };

  // Clear image data on unmount
  useEffect(() => {
    return () => {
      setImage(null);
      setImageBase64(null);
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.title}>Upload proof of problem fixed</Text>
        <TouchableOpacity
          style={{padding: 10}}
          onPress={() => navigation.navigate('ProviderSignature', {bookingId})}>
          <Ionicons name="close-circle" size={26} color="#000" />
        </TouchableOpacity>
      </View>
      {/* Image Upload */}
      <View style={styles.centerContent}>
        <TouchableOpacity style={styles.imageBox} onPress={handleImagePick}>
          {image ? (
            <Image source={{uri: image}} style={styles.image} />
          ) : (
            <Text style={styles.imagePlaceholder}>Tap to add Unload Image</Text>
          )}
        </TouchableOpacity>
      </View>
      {/* Submit Button */}
      <View
        style={{
          paddingHorizontal: widthToDp(5),
          paddingBottom: heightToDp(3) + insets.bottom,
          backgroundColor: 'transparent',
        }}>
        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit}
          disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#FFD600" />
          ) : (
            <Text style={styles.submitBtnText}>Submit</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 40,
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    //justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 18,
    alignSelf: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111',
    textAlign: 'center',
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  imageBox: {
    width: width * 0.45,
    height: width * 0.45,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    backgroundColor: '#fafafa',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  imagePlaceholder: {
    color: '#bbb',
    fontSize: 15,
    textAlign: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  submitBtn: {
    backgroundColor: '#000',
    borderRadius: widthToDp(3),
    paddingVertical: heightToDp(2),
    alignItems: 'center',
    marginBottom: 20,
  },
  submitBtnText: {
    color: '#FFD600',
    fontSize: widthToDp(5),
    fontWeight: '700',
    letterSpacing: 1,
  },
});

export default WorkProof;
