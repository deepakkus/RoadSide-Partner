import React, {useRef, useEffect, useState} from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Alert,
  View,
  ActivityIndicator,
  Text,
  Platform,
} from 'react-native';
import MapView, {
  PROVIDER_GOOGLE,
  Marker,
  PROVIDER_DEFAULT,
} from 'react-native-maps';
import axios from '../components/axios';
import MapViewDirections from 'react-native-maps-directions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Geolocation from '@react-native-community/geolocation';
import {request, PERMISSIONS} from 'react-native-permissions';

const GOOGLE_MAPS_API_KEY = 'AIzaSyDfT61mu6syKlFno6MQrgHEzrjrJl_ZwC8';
const USE_STATIC_LOCATION = false; // set to false for live location
const PROVIDER_UPDATE_TRACK =
  'https://towneeds.com/towneeds/provider/update-track';

const MapComponent = ({
  destination,
  onDirectionsReady,
  onDirectionsError,
  showDirections = true,
  showCurrentLocationButton = true,
  initialRegion = null,
  booking_id,
}) => {
  const mapRef = useRef(null);
  const insets = useSafeAreaInsets();
  const [location, setLocation] = useState(null);
  const [fitDone, setFitDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // state management

  let intervel = React.useRef();

  const [servStatus, setServStatus] = React.useState(1);
  const [bookingData, setBookingData] = React.useState({});
  //const [newLatitude, setNewLatitude] = React.useState(user_loc.lat);
  //const [newLongitude, setNewLongitude] = React.useState(user_loc.long);

  // Always call useEffect unconditionally
  useEffect(() => {
    const fetchLocation = async () => {
      setLoading(true);
      setError(null);

      if (USE_STATIC_LOCATION) {
        setLocation({latitude: 22.6, longitude: 88.4}); // North Kolkata
        setLoading(false);
      } else {
        try {
          await request(
            Platform.OS === 'ios'
              ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
              : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
          );
          Geolocation.getCurrentPosition(
            pos => {
              const coords = pos.coords;
              const {latitude, longitude} = pos.coords;
              const newLocation = {latitude, longitude};
              console.log('Updated Location:', newLocation);
              setLocation({
                latitude: coords.latitude,
                longitude: coords.longitude,
              });
              console.log('newLocation' + newLocation);
              // updateLocation(newLocation); // Move marker or update state
              setLoading(false);
            },
            err => {
              setError(
                'Failed to get your location. Please ensure location services are enabled.',
              );
              setLoading(false);
            },
            {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
          );
        } catch (e) {
          setError(
            'Failed to get your location. Please ensure location services are enabled.',
          );
          setLoading(false);
        }
      }
    };

    fetchLocation();

    //   const intervalId = setInterval(() => {
    //   updateLocation();
    // }, 15000); // 15 seconds
    // const handleValidateClose = () => {
    //   console.log('press back');
    //   return true;
    // };

    // const handler = BackHandler.addEventListener(
    //   'hardwareBackPress',
    //   handleValidateClose,
    // );

    // return () => {
    //   clearInterval(intervalId);
    //   handler.remove();
    // };
  }, []);

  useEffect(() => {
    if (
      mapRef.current &&
      location &&
      destination &&
      destination.latitude &&
      destination.longitude &&
      !fitDone
    ) {
      const latDiff = Math.abs(location.latitude - destination.latitude);
      const lngDiff = Math.abs(location.longitude - destination.longitude);

      if (latDiff < 0.01 && lngDiff < 0.01) {
        mapRef.current.animateToRegion(
          {
            latitude: (location.latitude + destination.latitude) / 2,
            longitude: (location.longitude + destination.longitude) / 2,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          800,
        );
        setFitDone(true);
      } else {
        setTimeout(() => {
          mapRef.current.fitToCoordinates(
            [
              {latitude: location.latitude, longitude: location.longitude},
              {
                latitude: destination.latitude,
                longitude: destination.longitude,
              },
            ],
            {
              edgePadding: {top: 100, right: 100, bottom: 300, left: 100},
              animated: true,
            },
          );
          setFitDone(true);
        }, 800);
      }
    }
  }, [location, destination, fitDone]);

  const updateLocation = async () => {
    try {
      let loc_cur = await Geolocation.getCurrentPosition();

      const lat = loc_cur.latitude;
      const long = loc_cur.longitude;

      // Only update state if the coordinates actually changed
      if (lat !== newLatitude || long !== newLongitude) {
        let data = {
          booking_id: book_id,
          track_lat: lat,
          track_long: long,
        };
        let options = {
          method: 'POST',
          headers: {'content-type': 'application/x-www-form-urlencoded'},
          data: qs.stringify(data),
          url: 'updateTrack',
        };
        const res = await axios(options);

        setNewLatitude(res.data.data.track_latitude);
        setNewLongitude(res.data.data.track_longitude);
        console.log('Location updated to:', res.data.data);
      } else {
        console.log('Location unchanged — skipping update.');
      }
    } catch (err) {
      console.log('Location update error:', err);
    }
  };

  const handleDirectionsReady = result => {
    if (onDirectionsReady) {
      onDirectionsReady(result);
    }
  };

  const handleDirectionsError = error => {
    if (onDirectionsError) {
      onDirectionsError(error);
    } else {
      Alert.alert(
        'Directions Error',
        'Failed to load directions. Please check your internet connection and try again.',
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text>Getting your location...</Text>
      </View>
    );
  }

  if (error || !location) {
    return (
      <View style={styles.loadingContainer}>
        <Text>
          {error ||
            'Location not available. Please enable location and restart the app.'}
        </Text>
      </View>
    );
  }

  let defaultRegion = initialRegion;
  if (!defaultRegion && location) {
    defaultRegion = {
      latitude: location.latitude,
      longitude: location.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }

  return (
    <>
      <MapView
        ref={mapRef}
        style={styles.map}
        // provider={PROVIDER_GOOGLE}
        provider={
          Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT
        }
        initialRegion={defaultRegion}>
        {location && (
          <Marker coordinate={location} title="You are here" pinColor="blue" />
        )}
        {destination && destination.latitude && destination.longitude && (
          <Marker coordinate={destination} title="Destination" pinColor="red" />
        )}
        {showDirections &&
          destination &&
          destination.latitude &&
          destination.longitude && (
            <MapViewDirections
              origin={location}
              destination={destination}
              apikey={GOOGLE_MAPS_API_KEY}
              strokeWidth={4}
              strokeColor="#007AFF"
              mode="DRIVING"
              precision="high"
              timePrecision="now"
              onStart={() => {}}
              onReady={handleDirectionsReady}
              onError={handleDirectionsError}
            />
          )}
      </MapView>
      {showCurrentLocationButton && (
        <TouchableOpacity
          style={[styles.locationButton, {bottom: 400 + insets.bottom}]}
          onPress={() => {
            if (mapRef.current && location) {
              mapRef.current.animateToRegion(
                {
                  latitude: location.latitude,
                  longitude: location.longitude,
                  latitudeDelta: 0.005,
                  longitudeDelta: 0.005,
                },
                800,
              );
            }
          }}
          activeOpacity={0.8}>
          <Ionicons name="locate" size={28} color="#007AFF" />
        </TouchableOpacity>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
  locationButton: {
    position: 'absolute',
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 30,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 4,
    zIndex: 1000,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export default MapComponent;
