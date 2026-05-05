import React, {useEffect, useState} from 'react';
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
import StatusCard from '../components/StatusCard';
import MessageProvider from '../components/MessageProvider';
;
const PROVIDER_UPDATE_STATUS =
  'https://towneeds.com/towneeds/provider/update-booking-status';

const ProviderStatus = ({navigation, route}) => {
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
  const [showProvider, setShowProvider] = useState(false);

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

      {showProvider ? (
        <MessageProvider
          navigation={navigation}
          route={route}
          onBack={() => setShowProvider(false)}
        />
      ) : (
        <StatusCard
          navigation={navigation}
          route={route}
          onChatPress={() => setShowProvider(true)}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    // padding: 16,
    backgroundColor: 'transparent',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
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
    width: 50,
    height: 50,
    borderRadius: 25,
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
    padding: 8,
    borderRadius: 8,
  },
  chatText: {
    fontSize: 14,
    color: '#666',
  },
  callBtn: {
    width: 40,
    height: 40,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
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
  actionButton: {
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  actionButtonText: {
    color: '#FFD600',
    fontSize: 16,
    fontWeight: '700',
  },
  locationBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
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

export default ProviderStatus;
