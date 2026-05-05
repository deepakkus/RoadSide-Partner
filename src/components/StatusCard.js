import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  TextInput,
  Modal,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {widthToDp, heightToDp} from '../utils/responsive';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../components/axios';
import qs from 'qs';
import avatarImg from '../assets/images/avatar.jpg';
import Geocoder from './Geocoder';
import Toast from 'react-native-toast-message';

const StatusCard = ({navigation, route, onChatPress}) => {
  const {
    bookingId,
    firstName,
    lastName,
    address,
    distance,
    price,
    s_latitude,
    s_longitude,
    status = 'arrived', // 'arrived' or 'start'
  } = route.params;
  
  const [submitting, setSubmitting] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const [jobAddress, setJobAddress] = useState(null);
  const [fcmToken, setFcmToken] = useState('');
  const {getAddressFromCoordinates, loading, error} = Geocoder();

  useEffect(() => {
    getStoredFcmToken();
  }, []);

  useEffect(() => {
    const fetchAddress = async () => {
      if (!address && s_latitude && s_longitude) {
        try {
          console.log(
            'Fetching job address from coordinates:',
            s_latitude,
            s_longitude,
          );
          const serviceAddress1 = await getAddressFromCoordinates(
            s_latitude,
            s_longitude,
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

  // 🔐 FCM token
  const getStoredFcmToken = async () => {
    try {
      const token = await AsyncStorage.getItem('fcmToken');
      if (token !== null) {
        setFcmToken(token);
      } else {
        console.log('No FCM token found');
        return null;
      }
    } catch (error) {
      console.error('Error reading FCM token:', error);
      return null;
    }
  };

  const handleSubmit = async () => {
    console.log('Submit button pressed-' + bookingId); // <-- this should appear
    setSubmitting(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        throw new Error('User ID not available');
      }

      const statusValue = status === 'arrived' ? 1 : 2;
      const nextScreen =
        status === 'arrived' ? 'ProviderStatus' : 'ProviderOTP';

      let data = {
        booking_id: bookingId,
        provider_id: userId,
        status: statusValue,
      };

      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'update-booking-status',
      };

      console.log('options==' + status+ +JSON.stringify(options));

      const response = await axios(options);
      console.log('res==card==' + JSON.stringify(response));

      if (response.data && response.data.status === '200') {
        if (status === 'arrived') {
          navigation.navigate(nextScreen, {
            ...route.params,
            status: 'start',
          });
        } 
        else if (status === 'start') {
          navigation.navigate(nextScreen, {
            ...route.params,
            status: 'start',
          });
        }
        else {
          navigation.navigate(nextScreen, route.params);
        }
      } else {
        Alert.alert(
          'Error',
          response.data?.message || 'Failed to submit status',
        );
      }
    } catch (error) {
      console.error('Error submitting status:', error);
      Alert.alert('Error', 'Failed to submit status');
    } finally {
      setSubmitting(false);
    }
  };
  const handleCancel = async () => {
    console.log('Submit button pressed-' + bookingId); // <-- this should appear
    if (!cancelReason.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Reason Required',
        text2: 'Please enter a reason to cancel the booking.',
      });
      return;
    }

    setSubmitting(true);
    console.log('submitting:', submitting);
    console.log('cancelReason:', cancelReason);
    setTimeout(async () => {
      try {
        let data = {
          booking_id: bookingId,
          cancel_reason: cancelReason,
          cancel_by: 'PROVIDER',
          sender_type: 'provider',
        };

        if (fcmToken) {
          data.fcm_token = fcmToken;
        }
        console.log(data);
        console.log('Cancelling with reason:', cancelReason);

        let options = {
          method: 'POST',
          headers: {'content-type': 'application/x-www-form-urlencoded'},
          data: qs.stringify(data),
          url: 'cancel-booking',
        };

        const response = await axios(options);
        console.log('res==cancel==' + JSON.stringify(response));

        if (response.data && response.data.status === '200') {
          // simulate delay or API call
          setTimeout(() => {
            setModalVisible(false);
            setCancelReason('');
            // show toast after modal is closed
            setTimeout(() => {
              Toast.show({
                type: 'success',
                text1: 'Booking Cancelled',
              });
            }, 300); // small delay to ensure modal finishes closing
          }, 2000);
          navigation.navigate('Welcome');
        } else {
          Alert.alert(
            'Error',
            response.data?.message || 'Failed to submit status',
          );
        }
      } catch (error) {
        console.error('Error submitting status:', error);
        setSubmitting(false);
        Toast.show({
          type: 'error',
          text1: 'Cancel Failed',
          text2: 'Please try again later.',
        });
      } finally {
        setSubmitting(false);
      }
    }, 500); // artificial delay to test
  };
  return (
    <View style={styles.cardContainer}>
      <View style={styles.card}>
        {/* Status */}
        <View style={styles.statusRow}>
          <Ionicons
            name="car-outline"
            size={22}
            color="#222"
            style={{marginRight: 8}}
          />
          <Text style={styles.statusText}>
            {status === 'arrived'
              ? 'Arrived at Location'
              : 'Waiting for Customer'}
          </Text>
        </View>

        {/* User Info */}
        <View style={styles.userRow}>
          <Image source={avatarImg} style={styles.avatarPlaceholder} />
          <View style={{flex: 1}}>
            <Text style={styles.userName}>
              {firstName} {lastName}
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 2,
              }}>
              <FontAwesome
                name="star"
                size={16}
                color="#FFD600"
                style={{marginRight: 4}}
              />
              <Text style={styles.rating}>5</Text>
            </View>
          </View>
        </View>

        {/* Chat/Call */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.chatBox} onPress={onChatPress}>
            <MaterialIcons
              name="chat-bubble-outline"
              size={20}
              color="#888"
              style={{marginRight: 6}}
            />
            <Text style={styles.chatText}>
              Chat with {firstName} {lastName}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.callBtn} onPress={onChatPress}>
            <Ionicons name="call" size={22} color="#43C15A" />
          </TouchableOpacity>
        </View>
        
        {/* Cancel Booking */}
      {status === 'arrived' ? (   
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => setModalVisible(true)}>
          {/* // disabled={handleSubmit}> */}
          {submitting ? (
            <ActivityIndicator color="#000" />
          ) : (
            <Text style={styles.cancelText}>Cancel Booking</Text>
          )}
        </TouchableOpacity>
      ) : null}

        {/* Action Button */}
        <TouchableOpacity style={styles.actionButton} onPress={handleSubmit}>
          {/* // disabled={handleSubmit}> */}
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.actionButtonText}>
              {status === 'arrived' ? 'Arrived' : 'Start Work'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Pickup Location */}
        <View style={styles.locationBox}>
          <View style={styles.dotGreen} />
          <View style={{flex: 1}}>
            <Text style={styles.locationLabel}>Pick up Location</Text>
            <Text style={styles.locationText}>{jobAddress}</Text>
          </View>
        </View>
        {/* Modal for Cancel Reason */}
        <Modal transparent visible={modalVisible} animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Reason for Cancellation</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter reason..."
                value={cancelReason}
                onChangeText={setCancelReason}
                multiline
              />

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.modalButton, {backgroundColor: '#ccc'}]}
                  onPress={() => {
                    setModalVisible(false);
                    setCancelReason('');
                  }}>
                  <Text>Close</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modalButton, {backgroundColor: '#000'}]}
                  onPress={handleCancel}
                  disabled={submitting}>
                  {submitting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={{color: '#fff'}}>Submit</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    padding: widthToDp(4),
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: heightToDp(2),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: widthToDp(4),
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: heightToDp(2),
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: heightToDp(2),
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: widthToDp(3),
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222',
  },
  rating: {
    fontSize: 14,
    color: '#666',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: heightToDp(2),
  },
  chatBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: widthToDp(3),
    borderRadius: 8,
    marginRight: widthToDp(2),
  },
  chatText: {
    fontSize: 14,
    color: '#666',
  },
  callBtn: {
    width: 40,
    height: 40,
    backgroundColor: '#e8f5e9',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButton: {
    backgroundColor: '#000',
    padding: widthToDp(4),
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: heightToDp(2),
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  locationBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f5f5f5',
    padding: widthToDp(3),
    borderRadius: 8,
  },
  dotGreen: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
    marginRight: widthToDp(2),
    marginTop: 6,
  },
  locationLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  locationText: {
    fontSize: 15,
    color: '#222',
    fontWeight: '500',
  },
  /*calcel */
  cancelBtn: {
    alignItems: 'center',
    marginBottom: heightToDp(2),
  },
  cancelText: {
    color: '#D32F2F',
    fontSize: 16,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    minHeight: 80,
    borderRadius: 5,
    padding: 10,
    textAlignVertical: 'top',
    marginBottom: 15,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  modalButton: {
    padding: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
});

export default StatusCard;
