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
  Polyline,
  AnimatedRegion,
} from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Geolocation from '@react-native-community/geolocation';
import {request, PERMISSIONS} from 'react-native-permissions';
import polyline from '@mapbox/polyline';

const GOOGLE_MAPS_API_KEY = 'AIzaSyDfT61mu6syKlFno6MQrgHEzrjrJl_ZwC8';
const USE_STATIC_LOCATION = true; // set to false for live location

const pickup = {latitude: 12.9716, longitude: 77.5946};
const destination = {latitude: 12.9352, longitude: 77.6146};
//const GOOGLE_MAPS_API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY'; // replace with your key

const MapComponent = ({
  destination,
  onDirectionsReady,
  onDirectionsError,
  showDirections = true,
  showCurrentLocationButton = true,
  initialRegion = null,
}) => {
  const mapRef = useRef(null);
  const insets = useSafeAreaInsets();
  const [location, setLocation] = useState(null);
  const [fitDone, setFitDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [routeCoords, setRouteCoords] = useState([]);
  const [markerPosition, setMarkerPosition] = useState(
    new AnimatedRegion({
      latitude: pickup.latitude,
      longitude: pickup.longitude,
      latitudeDelta: 0.005,
      longitudeDelta: 0.005,
    }),
  );

  const markerRef = useRef();
  //const mapRef = useRef();

  useEffect(() => {
    fetchRoute();
  }, []);

  const fetchRoute = async () => {
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${pickup.latitude},${pickup.longitude}&destination=${destination.latitude},${destination.longitude}&key=${GOOGLE_MAPS_API_KEY}`;

    try {
      const response = await fetch(url);
      const data = await response.json();
      const points = polyline.decode(data.routes[0].overview_polyline.points);
      const coordinates = points.map(([lat, lng]) => ({
        latitude: lat,
        longitude: lng,
      }));

      setRouteCoords(coordinates);

      // Fit the route in map
      if (mapRef.current) {
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: {top: 100, right: 100, bottom: 100, left: 100},
          animated: true,
        });
      }

      animateMarker(coordinates);
    } catch (error) {
      console.error('Error fetching route:', error);
    }
  };

  const animateMarker = async coordinates => {
    for (let i = 0; i < coordinates.length; i++) {
      const next = coordinates[i];
      await new Promise(resolve => {
        markerPosition
          .timing({
            latitude: next.latitude,
            longitude: next.longitude,
            duration: 500,
            useNativeDriver: false, // must be false
          })
          .start(resolve);
      });
    }
  };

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
              setLocation({
                latitude: coords.latitude,
                longitude: coords.longitude,
              });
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
      {/* <MapView
        ref={mapRef}
        style={styles.map}
       // provider={PROVIDER_GOOGLE}
        provider={
            Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT
          }
        initialRegion={defaultRegion}
      >
        {location && (
          <Marker
            coordinate={location}
            title="You are here"
            pinColor="blue"
          />
        )}
        {destination && destination.latitude && destination.longitude && (
          <Marker
            coordinate={destination}
            title="Destination"
            pinColor="red"
          />
        )}
        {showDirections && destination && destination.latitude && destination.longitude && (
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
        <Polyline
  coordinates={[location, destination]} // or route from Directions API
  strokeColor="blue"
  strokeWidth={4}
/>
      </MapView> */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        initialRegion={{
          ...pickup,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}>
        {/* Route Line */}
        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeWidth={4}
            strokeColor="blue"
          />
        )}

        {/* Moving Marker */}
        <Marker.Animated
          ref={markerRef}
          coordinate={markerPosition}
          title="Vehicle"
        />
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
