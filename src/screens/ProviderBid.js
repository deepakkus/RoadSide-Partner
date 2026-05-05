import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
  Keyboard,
} from 'react-native';
import avatarImg from '../assets/images/avatar.jpg';
import {widthToDp, heightToDp} from '../utils/responsive';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import axios from '../components/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapComponent from '../components/MapComponent';
import qs from 'qs';
import {useProfile} from '../components/ProfileContext';
import Toast from 'react-native-toast-message';
import Geocoder from '../components/Geocoder'

const {width} = Dimensions.get('window');

const ProviderBid = ({navigation, route}) => {
  const {fetchAppSettings, appSettings, profileData} = useProfile();

  const [visible, setVisible] = useState(false);
  const [jobAddress, setJobAddress] = useState(null);

  const showModal = () => setVisible(true);
  const hideModal = () => {
    setVisible(false);
    navigation.navigate('Welcome');
  };

  const {
    bookingId,
    firstName,
    lastName,
    address,
    distance,
    price,
    s_latitude,
    s_longitude,
  } = route.params;

  const [bid, setBid] = useState(price);
  const [submitting, setSubmitting] = useState(false);
  const [distanceToDestination, setDistanceToDestination] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(null);
  const [fcmToken, setFcmToken] = useState('');

  const destination = {
    latitude: Number(s_latitude),
    longitude: Number(s_longitude),
  };

  useEffect(() => {
    fetchAppSettings();
  }, []);

  useEffect(() => {
    console.log('appSettings in ProviderBid:' + JSON.stringify(appSettings));
    console.log('profileData in ProviderBid:' + JSON.stringify(profileData));
  }, [appSettings, profileData]);

    const {getAddressFromCoordinates, loading, error} = Geocoder();

useEffect(() => {
  const fetchAddress = async () => {
    if (!address && s_latitude && s_longitude) {
      try {
        console.log('Fetching job address from coordinates:', s_latitude, s_longitude);
        const serviceAddress1 = await getAddressFromCoordinates(
          s_latitude,
          s_longitude
        );
        setJobAddress(serviceAddress1);
      } catch (error) {
        console.error('Error fetching address:', error);
        setJobAddress('Address not found');
      }
    } else {
      // Use the address from route.params if available
      setJobAddress(address || 'Address not found');
    }
  };

  fetchAddress();
}, [address, s_latitude, s_longitude]);

  const handleBidChange = delta => {
    setBid(prev => Math.max(0, prev + delta));
  };

  useEffect(() => {
    let intervalId;

    const init = async () => {
      const token = await getStoredFcmToken();
      setFcmToken(token);

      // Run immediately
      getBookingStatus(null, token);

      // Then poll every 10 seconds
      intervalId = setInterval(
        () => getBookingStatus(intervalId, token),
        10000,
      );
    };

    init();

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  const getBookingStatus = async (intervalId, token) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) throw new Error('User ID not available');
      console.log('bookingId' + bookingId);
      const options = {
        method: 'GET',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        url: `get-booking-status?booking_id=${bookingId}`,
      };

      const res = await axios(options);
      console.log('res-booking' + JSON.stringify(res));
      if (res.status === 200 && res.data?.data) {
        const status = res.data.data.status;
        const providerId = Number(res.data.data.provider_id);

        if (status === 'CONFIRMED') {
          if (token) {
            await sendPaymentNotification(token);
          }

          if (intervalId) clearInterval(intervalId);

          if (providerId === Number(userId)) {
            // navigation.navigate('ProviderArrived', {
            //   bookingId,
            //   firstName,
            //   lastName,
            //   address,
            //   distance,
            //   bid,
            //   s_latitude,
            //   s_longitude,
            // });
            navigation.navigate('ProviderStatus', {
              bookingId,
              firstName,
              lastName,
              address,
              distance,
              bid,
              s_latitude,
              s_longitude,
              status: 'arrived',
            });
          } else {
            setVisible(true);
          }
        }
      } else {
        Toast.show({
          type: 'error',
          text1: res.message || 'Unexpected response',
          position: 'bottom',
        });
      }
    } catch (err) {
      console.log('service err ---- ', err);
      Toast.show({
        type: 'error',
        text1: 'Server error occurred!',
        position: 'bottom',
      });
    }
  };

  const getStoredFcmToken = async () => {
    try {
      const token = await AsyncStorage.getItem('fcmToken');
      if (token !== null) {
        return token;
      } else {
        console.log('No FCM token found');
        return null;
      }
    } catch (error) {
      console.error('Error reading FCM token:', error);
      return null;
    }
  };

  const sendPaymentNotification = async fcmToken => {
    try {
      const data = {
        booking_id: bookingId,
        sender_type: 'provider',
        fcm_token: fcmToken,
      };

      const options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'send-job-notification',
      };

      await axios(options);
    } catch (err) {
      console.error('Error sending job notification:', err);
    }
  };

  const handleSubmitBid = async () => {
    Keyboard.dismiss(); // Ensure keyboard doesn't block press
    if (submitting) return; // Prevent double press
    setSubmitting(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) throw new Error('User ID not available');

      const data = {
        booking_id: bookingId,
        provider_id: userId,
        price: bid,
      };

      const options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'provider-bid',
      };

      const response = await axios(options);
      console.log('bidres-'+ JSON.stringify(response))
      if (!(response.data && response.data.status === '200')) {
        Alert.alert('Error', response.data?.message || 'Failed to submit bid');
      }
    } catch (error) {
      console.error('Error submitting bid:', error);
      Alert.alert('Error', 'Failed to submit bid');
    } finally {
      setSubmitting(false);
    }
  };

  if (!destination.latitude || !destination.longitude) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <Text>Destination not available.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
      <View style={{flex: 1}}>
        <MapComponent
          destination={destination}
          booking_id={bookingId}
          onDirectionsReady={result => {
            if (result?.distance && result?.duration) {
              setDistanceToDestination(result.distance);
              setEstimatedTime(result.duration);
            }
          }}
        />

        <View style={styles.cardContainer}>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Image source={avatarImg} style={styles.avatarPlaceholder} />
              <Text style={styles.userName}>
                {firstName} {lastName}
              </Text>
              <Text style={styles.distance}>{distance} km</Text>
            </View>
            <View style={styles.addressRow}>
              <View style={styles.dotGreen} />
              <Text style={styles.addressText}>{jobAddress}</Text>
            </View>
            <View style={styles.bidRow}>
              <TouchableOpacity
                style={styles.bidBtn}
                onPress={() => handleBidChange(-10)}>
                <Text style={styles.bidBtnText}>-10</Text>
              </TouchableOpacity>
              <Text style={styles.bidValue}>
                {appSettings?.currency_symbol} {bid}
              </Text>
              <TouchableOpacity
                style={styles.bidBtn}
                onPress={() => handleBidChange(10)}>
                <Text style={styles.bidBtnText}>+10</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.bidMainBtn}
              onPress={handleSubmitBid}
              disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.bidMainBtnText}>Bid</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <Modal
          visible={visible}
          transparent={true}
          animationType="slide"
          onRequestClose={hideModal}>
          <View style={styles.modalOverlay}>
            <View style={styles.container__style}>
              <TouchableOpacity style={styles.closeButton} onPress={hideModal}>
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
              <Text style={styles.popupText}>
                Sorry, The Job has been awarded to another provider. You will
                get new job request shortly...
              </Text>
              <TouchableOpacity style={styles.okButton} onPress={hideModal}>
                <Text style={styles.okButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    alignItems: 'center',
    //paddingBottom: heightToDp(2),
  },
  card: {
    width: widthToDp(100),
    backgroundColor: '#fff',
    borderRadius: widthToDp(4.5),
    padding: widthToDp(4.5),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: heightToDp(0.25)},
    shadowOpacity: 0.15,
    shadowRadius: widthToDp(2),
    elevation: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: heightToDp(1.2),
  },
  avatarPlaceholder: {
    width: widthToDp(11),
    height: widthToDp(11),
    borderRadius: widthToDp(5.5),
    backgroundColor: '#e0e0e0',
    marginRight: widthToDp(2.5),
  },
  userName: {
    fontWeight: '700',
    fontSize: widthToDp(4.5),
    flex: 1,
  },
  distance: {
    fontWeight: '600',
    fontSize: widthToDp(4.2),
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: heightToDp(0.25),
    marginTop: heightToDp(0.25),
  },
  dotGreen: {
    width: widthToDp(2.5),
    height: widthToDp(2.5),
    borderRadius: widthToDp(1.25),
    backgroundColor: '#4CAF50',
    marginTop: heightToDp(0.6),
    marginRight: widthToDp(1.5),
  },
  dotRed: {
    width: widthToDp(2.5),
    height: heightToDp(2.5),
    borderRadius: widthToDp(1.25),
    backgroundColor: '#F44336',
    marginTop: heightToDp(0.6),
    marginRight: widthToDp(1.5),
  },
  addressText: {
    flex: 1,
    fontSize: widthToDp(3.3),
    color: '#222',
  },
  bidRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: heightToDp(2),
    width: '100%',
  },
  bidBtn: {
    backgroundColor: '#000',
    borderRadius: widthToDp(2),
    paddingVertical: heightToDp(1.2),
    paddingHorizontal: widthToDp(6),
    marginHorizontal: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bidBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: widthToDp(4.5),
  },
  bidValue: {
    fontSize: widthToDp(5.5),
    fontWeight: '700',
    minWidth: widthToDp(15),
    textAlign: 'center',
    color: '#000',
  },
  bidMainBtn: {
    backgroundColor: '#000',
    borderRadius: widthToDp(3),
    paddingVertical: heightToDp(2),
    alignItems: 'center',
    marginTop: heightToDp(2),
    width: '100%',
  },
  bidMainBtnText: {
    color: '#fff',
    fontSize: widthToDp(5),
    fontWeight: '700',
    letterSpacing: 1,
  },
  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container__style: {
    backgroundColor: '#fff',
    width: '90%',
    height: heightToDp('20%'),
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  popupText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#ddd',
    borderRadius: 20,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  closeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  okButton: {
    marginTop: 20,
    backgroundColor: '#000',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'center',
  },
  okButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  /* Modal */
});

export default ProviderBid;
