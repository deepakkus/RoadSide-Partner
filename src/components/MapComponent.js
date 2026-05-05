import React, {useRef, useEffect, useState, useCallback, useMemo} from 'react';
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
import axios from '../components/axios';
import MapViewDirections from 'react-native-maps-directions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Geolocation from '@react-native-community/geolocation';
import {request, PERMISSIONS} from 'react-native-permissions';
import qs from 'qs';

const GOOGLE_MAPS_API_KEY = 'AIzaSyDfT61mu6syKlFno6MQrgHEzrjrJl_ZwC8';
const USE_STATIC_LOCATION = false;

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
  const previousLocationRef = useRef(null);
  const isFetchingRef = useRef(false);
  const [notifiedProximity, setNotifiedProximity] = useState(false);

  const hasSignificantChange = (prev, current, threshold = 0.0001) =>
    Math.abs(prev.latitude - current.latitude) > threshold ||
    Math.abs(prev.longitude - current.longitude) > threshold;

  const sendLocationToServer = async loc => {
    if (!booking_id) return;
    try {
      const data = {
        booking_id: booking_id,
        track_lat: loc.latitude,
        track_long: loc.longitude,
      };
      const options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'update-track',
      };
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

  const fetchLocation = useCallback(
    async (initial = false) => {
      if (initial) setLoading(true);
      setError(null);

      if (USE_STATIC_LOCATION) {
        const staticLoc = {latitude: 22.6, longitude: 88.4};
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
              const newLocation = {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
              };

              const prev = previousLocationRef.current;
              const hasMoved = !prev || hasSignificantChange(prev, newLocation);

              if (hasMoved) {
                previousLocationRef.current = newLocation;

                if (!location) {
                  animatedLocation.setValue(newLocation);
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
                sendLocationToServer(newLocation);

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
                    Alert.alert(
                      'Almost there!',
                      'You are almost at your destination.',
                    );
                    setNotifiedProximity(true);
                  }
                }
              }

              if (initial) setLoading(false);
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
    },
    [destination, location, notifiedProximity],
  );

  useEffect(() => {
    fetchLocation(true);
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (!isFetchingRef.current) {
        isFetchingRef.current = true;
        fetchLocation(false).finally(() => {
          isFetchingRef.current = false;
        });
      }
    }, 15000);
    return () => clearInterval(intervalId);
  }, [fetchLocation]);

  function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  const applyOffsetIfTooClose = (loc, dest) => {
    if (!loc || !dest) return null;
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

  const adjustedDestination = useMemo(() => {
    if (!destination || !location) return null;
    return applyOffsetIfTooClose(location, destination);
  }, [destination, location]);

  useEffect(() => {
    if (
      mapRef.current &&
      location &&
      adjustedDestination &&
      adjustedDestination.latitude &&
      adjustedDestination.longitude &&
      !fitDone
    ) {
      setTimeout(() => {
        mapRef.current.fitToCoordinates(
          [
            location,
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
      setFitDone(true);
    }
  }, [location, adjustedDestination, fitDone]);

  const handleDirectionsReady = result => {
    if (onDirectionsReady) onDirectionsReady(result);
  };

  const handleDirectionsError = error => {
    console.error('MapViewDirections Error', error);
    if (onDirectionsError) {
      onDirectionsError(error);
    } else {
      Alert.alert(
        'Directions Error',
        'Failed to load directions. Please try again.',
      );
    }
  };

  if (loading || !location) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text>Getting your location...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <Text>{error}</Text>
      </View>
    );
  }

  const defaultRegion = initialRegion || {
    latitude: location.latitude,
    longitude: location.longitude,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  return (
    <>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={
          Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT
        }
        initialRegion={defaultRegion}>
        {location && (
          <AnimatedMarker
            coordinate={animatedLocation}
            title="You are here"
            pinColor="blue"
          />
        )}
        {adjustedDestination?.latitude && adjustedDestination?.longitude && (
          <Marker
            coordinate={adjustedDestination}
            title="Destination"
            pinColor="red"
          />
        )}
        {showDirections && adjustedDestination && (
          <MapViewDirections
            origin={location}
            destination={adjustedDestination}
            apikey={GOOGLE_MAPS_API_KEY}
            strokeWidth={4}
            strokeColor="#007AFF"
            mode="DRIVING"
            precision="high"
            timePrecision="now"
            onReady={handleDirectionsReady}
            onError={handleDirectionsError}
          />
        )}
      </MapView>
      {showCurrentLocationButton && (
        <TouchableOpacity
          style={[styles.locationButton, {bottom: 400 + insets.bottom}]}
          onPress={() => {
            mapRef.current?.animateToRegion(
              {
                latitude: location.latitude,
                longitude: location.longitude,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
              },
              800,
            );
          }}>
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
