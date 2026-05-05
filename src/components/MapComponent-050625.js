import React, {useRef, useEffect, useState, useCallback} from 'react';

import {
  StyleSheet,
  TouchableOpacity,
  Alert,
  View,
  ActivityIndicator,
  Text,
  Platform,
  Animated,
} from 'react-native';

import MapView, {
  PROVIDER_GOOGLE,
  PROVIDER_DEFAULT,
  Marker,
} from 'react-native-maps';

import {AnimatedRegion} from 'react-native-maps';

//import {Marker as AnimatedMarker} from 'react-native-maps';

import axios from '../components/axios';

import MapViewDirections from 'react-native-maps-directions';

import Ionicons from 'react-native-vector-icons/Ionicons';

import {useSafeAreaInsets} from 'react-native-safe-area-context';

import Geolocation from '@react-native-community/geolocation';

import {request, PERMISSIONS} from 'react-native-permissions';

import qs from 'qs';

const GOOGLE_MAPS_API_KEY = 'AIzaSyDfT61mu6syKlFno6MQrgHEzrjrJl_ZwC8';

const USE_STATIC_LOCATION = false; // set to false for live location

const AnimatedMarker = Animated.createAnimatedComponent(Marker);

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

  const [animatedLocation] = useState(
    new AnimatedRegion({
      latitude: 0,

      longitude: 0,

      latitudeDelta: 0.01,

      longitudeDelta: 0.01,
    }),
  );

  const [location, setLocation] = useState(null);

  const [fitDone, setFitDone] = useState(false);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  const previousLocationRef = useRef(null); // stores previous lat/lng

  const isFetchingRef = useRef(false); // prevents overlapping calls

  const [notifiedProximity, setNotifiedProximity] = useState(false);

  //const bookingId = 'BLK862416052025';

  useEffect(() => {
    fetchLocation(true); // First load shows loader
  }, []);

  const hasSignificantChange = (prev, current, threshold = 0.0001) => {
    return (
      Math.abs(prev.latitude - current.latitude) > threshold ||
      Math.abs(prev.longitude - current.longitude) > threshold
    );
  };

  const sendLocationToServer = async location => {
    if (!booking_id) return;

    try {
      let data = {
        booking_id: booking_id,

        track_lat: location.latitude,

        track_long: location.longitude,
      };

      let options = {
        method: 'POST',

        headers: {'content-type': 'application/x-www-form-urlencoded'},

        data: qs.stringify(data),

        url: 'update-track',
      };

      console.log(data);

      const response = await axios(options);

      if (response.data?.status === '200') {
        console.log('Location updated');
      } else {
        console.warn('Failed to update location:', response.data);
      }
    } catch (e) {
      console.error('API error:', e);
    }
  };

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (!isFetchingRef.current) {
        isFetchingRef.current = true;

        fetchLocation(false).finally(() => {
          isFetchingRef.current = false;
        });
      }
    }, 15000); // every 15 sec

    return () => clearInterval(intervalId);
  }, [fetchLocation]);

  useEffect(() => {
    if (
      mapRef.current &&
      location &&
      adjustedDestination &&
      adjustedDestination.latitude &&
      adjustedDestination.longitude &&
      !fitDone
    ) {
      const latDiff = Math.abs(
        location.latitude - adjustedDestination.latitude,
      );

      const lngDiff = Math.abs(
        location.longitude - adjustedDestination.longitude,
      );

      if (latDiff < 0.001 && lngDiff < 0.001) {
        mapRef.current.animateToRegion(
          {
            latitude: location.latitude,

            longitude: location.longitude,

            latitudeDelta: 0.005,

            longitudeDelta: 0.005,
          },

          800,
        );
      } else {
        setTimeout(() => {
          mapRef.current.fitToCoordinates(
            [
              {latitude: location.latitude, longitude: location.longitude},

              {
                latitude: adjustedDestination.latitude,

                longitude: adjustedDestination.longitude,
              },
            ],

            {
              edgePadding: {top: 100, right: 100, bottom: 300, left: 100},

              animated: true,
            },
          );
        }, 800);
      }

      setFitDone(true);
    }
  }, [location, adjustedDestination, fitDone]);

  // Define fetchLocation outside useEffect

  const fetchLocation = useCallback(async (initial = false) => {
    if (initial) setLoading(true);

    setError(null);

    if (USE_STATIC_LOCATION) {
      const staticLoc = {latitude: 22.6, longitude: 88.4}; // North Kolkata

      previousLocationRef.current = staticLoc;

      setLocation(staticLoc);

      await sendLocationToServer(staticLoc);

      if (initial) setLoading(false);
    } else {
      try {
        await request(
          Platform.OS === 'ios'
            ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
            : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
        );

        Geolocation.getCurrentPosition(
          pos => {
            (async () => {
              const newLocation = {
                latitude: pos.coords.latitude,

                longitude: pos.coords.longitude,
              };

              const prev = previousLocationRef.current;

              const hasMoved = !prev || hasSignificantChange(prev, newLocation);

              if (hasMoved) {
                // previousLocationRef.current = newLocation;

                // setLocation(newLocation);

                // await sendLocationToServer(newLocation);

                previousLocationRef.current = newLocation;

                if (!location) {
                  animatedLocation.setValue(newLocation); // first-time only
                } else {
                  animatedLocation

                    .timing({
                      latitude: newLocation.latitude,

                      longitude: newLocation.longitude,

                      duration: 1000,

                      useNativeDriver: false,
                    })

                    .start();
                }

                setLocation(newLocation);

                await sendLocationToServer(newLocation); // ✅ Proximity Check Here

                if (
                  destination &&
                  destination.latitude &&
                  destination.longitude &&
                  !notifiedProximity
                ) {
                  const distance = getDistanceFromLatLonInKm(
                    newLocation.latitude,

                    newLocation.longitude,

                    destination.latitude,

                    destination.longitude,
                  );

                  if (distance < 0.1) {
                    //Alert.alert('You are almost at your destination!');

                    Toast.show({
                      type: 'success',

                      text1: 'You are almost at your destination!',

                      position: 'top',
                    });

                    setNotifiedProximity(true);
                  }
                }
              }

              if (initial) setLoading(false);
            })();
          },

          err => {
            setError(
              'Failed to get your location. Please ensure location services are enabled.',
            );

            if (initial) setLoading(false);
          },

          {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
        );
      } catch (e) {
        setError(
          'Failed to get your location. Please ensure location services are enabled.',
        );

        if (initial) setLoading(false);
      }
    }
  }, []);

  function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the Earth in km

    const dLat = ((lat2 - lat1) * Math.PI) / 180;

    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const distance = R * c;

    return distance; // in km
  }

  useEffect(() => {
    setNotifiedProximity(false);
  }, [destination]);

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

  const applyOffsetIfTooClose = (loc, dest) => {
    if (!loc || !dest) return dest;

    const distance = getDistanceFromLatLonInKm(
      loc.latitude,

      loc.longitude,

      dest.latitude,

      dest.longitude,
    );

    if (distance < 0.03) {
      return {
        ...dest,

        latitude: dest.latitude + 0.0003,

        longitude: dest.longitude + 0.0003,
      };
    }

    return dest;
  };

  if (loading || !location) {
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

  const adjustedDestination = applyOffsetIfTooClose(location, destination);

  return (
    <>
      <MapView
        ref={mapRef}
        style={styles.map} // provider={PROVIDER_GOOGLE}
        provider={
          Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT
        }
        initialRegion={defaultRegion}>
        {location && (
          <AnimatedMarker
            coordinate={animatedLocation} // Must be AnimatedRegion instance
            title="You are here"
            pinColor="blue"
          />
        )}
        {/* {location && (
          <Marker coordinate={location} title="You are here" pinColor="blue" />
       )} */}
        {/* {destination && destination.latitude && destination.longitude && (
          <Marker coordinate={destination} title="Destination" pinColor="red" />
        )} */}
        {/* {destination?.latitude && destination?.longitude && (
          <Marker coordinate={destination} title="Destination" pinColor="red" />
        )} */}
        {adjustedDestination?.latitude && adjustedDestination?.longitude && (
          <Marker
            coordinate={adjustedDestination}
            title="Destination"
            pinColor="red"
          />
        )}
        {showDirections &&
          adjustedDestination &&
          adjustedDestination.latitude &&
          adjustedDestination.longitude && (
            <MapViewDirections
              origin={location}
              destination={adjustedDestination}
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
