import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import avatarImg from '../assets/images/avatar.jpg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../components/axios';
import MapComponent from '../components/MapComponent';
import {widthToDp, heightToDp} from '../utils/responsive';
import qs from 'qs';

const {width} = Dimensions.get('window');

const ProviderStart = ({navigation, route}) => {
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
  const [submitting, setSubmitting] = useState(false);
  const [destination] = useState({
    latitude: Number(s_latitude),
    longitude: Number(s_longitude),
  });

  const handleDirectionsReady = result => {
    console.log('Directions ready:', {
      distance: result.distance,
      duration: result.duration,
      coordinates: result.coordinates,
    });
  };

  const handleDirectionsError = error => {
    console.error('Directions error:', error);
    Alert.alert(
      'Directions Error',
      'Failed to load directions. Please check your internet connection and try again.',
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        throw new Error('User ID not available');
      }

      let data = {
        booking_id: bookingId,
        provider_id: userId,
        status: 2,
      };
      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'update-booking-status',
      };
      console.log(data);
      const response = await axios(options);
      console.log(response)

      if (response.data && response.data.status === '200') {
        navigation.navigate('ProviderOTP', {
          bookingId,
          firstName,
          lastName,
          address,
          distance,
          price,
          s_latitude,
          s_longitude,
        });
      } else {
        Alert.alert(
          'Error',
          response.data?.message || 'Failed to submit status',
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to submit status');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{flex: 1}}>
      <MapComponent
        destination={destination}
        onDirectionsReady={handleDirectionsReady}
        onDirectionsError={handleDirectionsError}
        showDirections={true}
        showCurrentLocationButton={true}
        booking_id={bookingId}
      />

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
            <Text style={styles.statusText}>Waiting for Customer</Text>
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
            <View style={styles.chatBox}>
              <MaterialIcons
                name="chat-bubble-outline"
                size={20}
                color="#888"
                style={{marginRight: 6}}
              />
              <Text style={styles.chatText}>
                Chat with {firstName} {lastName}
              </Text>
            </View>
            <TouchableOpacity style={styles.callBtn}>
              <Ionicons name="call" size={22} color="#43C15A" />
            </TouchableOpacity>
          </View>
          {/* Cancel Booking */}
          <TouchableOpacity style={styles.cancelBtn}>
            <Text style={styles.cancelText}>Cancel Booking</Text>
          </TouchableOpacity>
          {/* Shipment Load Button */}
          <TouchableOpacity
            style={styles.shipmentBtn}
            onPress={handleSubmit}
            disabled={submitting}>
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.shipmentBtnText}>Start Work</Text>
            )}
          </TouchableOpacity>
          {/* Pickup Location */}
          <View style={styles.locationBox}>
            <View style={styles.dotGreen} />
            <View style={{flex: 1}}>
              <Text style={styles.locationLabel}>Pick up Location</Text>
              <Text style={styles.locationText}>{address}</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    //padding: 16,
    //paddingBottom: 32,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: -2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  userName: {
    fontSize: 16,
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
    marginBottom: 16,
  },
  chatBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginRight: 12,
  },
  chatText: {
    fontSize: 14,
    color: '#666',
  },
  callBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtn: {
    alignSelf: 'center',
    marginVertical: heightToDp(1),
  },
  cancelText: {
    color: '#F44336',
    fontWeight: '600',
    fontSize: widthToDp(3.7),
  },
  shipmentBtn: {
    backgroundColor: '#000',
    borderRadius: widthToDp(3),
    paddingVertical: heightToDp(2),
    alignItems: 'center',
  },
  shipmentBtnText: {
    color: '#FFD600',
    fontSize: widthToDp(5),
    fontWeight: '700',
    letterSpacing: 1,
  },
  locationBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 20,
  },
  dotGreen: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#43C15A',
    marginRight: 12,
    marginTop: 4,
  },
  locationLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 14,
    color: '#222',
  },
});

export default ProviderStart;
