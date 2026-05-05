import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
  StatusBar,
  Platform,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import avatarImg from '../assets/images/avatar.jpg';
import {widthToDp, heightToDp} from '../utils/responsive';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
//import Geocoder from 'react-native-geocoding';

import axios from '../components/axios';
import qs from 'qs';
import Geocoder from '../components/Geocoder';
import {getStoredLocation} from '../components/LocationManager';

import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Toast from 'react-native-toast-message';
import {useProfile} from '../components/ProfileContext';
import ProviderRating from './ProviderRating';

const API_URL = 'https://towneeds.com/towneeds/provider/get-user-booking';
const GOOGLE_API_KEY = 'AIzaSyDfT61mu6syKlFno6MQrgHEzrjrJl_ZwC8';

const DriverHomeScreen = ({navigation}) => {
  const {appSettings, fetchAppSettings} = useProfile();

  const [onDuty, setOnDuty] = useState(true);
  //const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  //const [address, setAddress] = useState('');
  const insets = useSafeAreaInsets();
  const [storedLocation, setStoredLocation] = useState(null);

  const [userLocation, setUserLocation] = useState(null);
  const [serviceAddress, setServiceAddress] = useState(null);
  const [jobAddress, setJobAddress] = useState(null);
  const [userID, setUserID] = useState(null);
  const [refreshLoading, setRefreshLoading] = useState(false);
  const [checkBookingStatus, setCheckBookingStatus] = useState(null);
  const [providerID, setProviderID] = useState(null);

  const [userCheckReview, setUserCheckReview] = React.useState('');
  const [userCheckReviewData, setUserCheckReviewData] = React.useState('');
  const [isLoadingReviewCheck, setIsLoadingReviewCheck] = useState(true);
  const [hasNavigatedToReview, setHasNavigatedToReview] = useState(false);

  const [loadingTimeoutReached, setLoadingTimeoutReached] = useState(false);

  const {getAddressFromCoordinates, address, loading, error} = Geocoder();
  const [fcmToken, setFcmToken] = React.useState('');
  //navigation.navigate('WorkSummary',{bookingId:'BLK890817062025'});
  //navigation.navigate('ProviderArrived',{bookingId:'BLK396805062025'});
  //navigation.navigate('ProviderStatus',{bookingId:'BLK749707062025'});

  useFocusEffect(
    useCallback(() => {
      const fetchUserLocation = async () => {
        const location = await getStoredLocation();
        if (location) {
          setUserLocation(location);
          const serviceAddress = await getAddressFromCoordinates(
            location.latitude,
            location.longitude,
          );
          setServiceAddress(serviceAddress);
          await fetchBooking(location);

          // console.log('serviceAddress', serviceAddress);
        } else {
          console.error('Failed to get location');
        }
      };
      fetchUserLocation();

      // Geocoder.init(GOOGLE_API_KEY);
      // initializeData();
    }, []),
  );
  useEffect(() => {
    const init = async () => {
      await getStoredFcmToken(); // if it's async
      await checkReview(); // only run once after profile is ready
    };
    init();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setLoadingTimeoutReached(true);
    }, 20000); // 20 seconds

    return () => clearTimeout(timeout);
  }, []);

  const getStoredFcmToken = async () => {
    try {
      const token = await AsyncStorage.getItem('fcmToken');
      if (token !== null) {
        console.log('Stored FCM Token:', token);
        setFcmToken(token);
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
  const sendJobNotification = async (fcmToken, bookingID) => {
    try {
      const data = {
        booking_id: bookingID,
        sender_type: 'provider',
        fcm_token: fcmToken,
      };
      console.log('data==' + JSON.stringify(data));

      const options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'send-job-notification',
      };

      const res = await axios(options);
      console.log('Job Notification Response:', res);
    } catch (err) {
      console.error('Error getting job notification:', err);
    }
  };
  useEffect(() => {
    console.log(
      'booking_provider_search:',
      JSON.stringify(booking?.bookingData),
    );

    const distancepre = Number(booking?.bookingData?.distance) || 0;
    const distance = distancepre.toFixed(2);
    const price = booking?.bookingData?.price || 'N/A';
    const bookingId = booking?.bookingData?.booking_id || 'N/A';
    const firstName = booking?.bookingData?.first_name || '';
    const lastName = booking?.bookingData?.last_name || '';
    const s_latitude = booking?.bookingDetails?.s_latitude;
    const s_longitude = booking?.bookingDetails?.s_longitude;

    console.log(
      'params55 ==',
      checkBookingStatus,
      bookingId,
      firstName,
      lastName,
      address,
      distance,
      price,
      s_latitude,
      s_longitude,
    );

    console.log('Review status changed to:', userCheckReview);

    // 👉 Check for review pending
    if (
      userCheckReview === '0' &&
      userCheckReviewData &&
      !hasNavigatedToReview
    ) {
      setHasNavigatedToReview(true); // prevent re-trigger
      navigation.navigate('ProviderRating', {
        bookingId: userCheckReviewData?.bookingId,
        firstName: userCheckReviewData?.firstName, // fallback only if missing
        lastName: userCheckReviewData?.lastName,
        onReviewSubmit: () => {
          setUserCheckReview('1');
          setIsLoadingReviewCheck(false); // stop loader after review
        },
      });
      return; // prevent further execution
    }

    // 👉 Check for confirmed booking and already reviewed
    if (checkBookingStatus === 'CONFIRMED' && userCheckReview === '1') {
      if (fcmToken) {
        sendJobNotification(fcmToken, bookingId);
      }

      console.log(`${providerID} == ${userID}`);
      if (Number(providerID) === Number(userID)) {
        console.log('Navigating to ProviderArrived ' + bookingId);
        Toast.show({
          type: 'success',
          text1: 'Provider has arrived!',
          position: 'top',
        });

        navigation.navigate('ProviderStatus', {
          bookingId,
          firstName,
          lastName,
          address,
          distance,
          price,
          s_latitude,
          s_longitude,
          status: 'arrived',
        });
      }
    }
  }, [checkBookingStatus, providerID, userCheckReview]);

  useEffect(() => {
    fetchAppSettings(); // Call once
  }, []);

  useEffect(() => {
    console.log(
      'appSettings in DriverScreen=:' +
        JSON.stringify(appSettings?.currency_symbol),
    );
  }, [appSettings]);

  const checkReview = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      console.log('userData==' + userData);
      if (!userData) {
        console.log('No userData found in AsyncStorage');
        return;
      }

      const parsed = JSON.parse(userData); // ✅ now consistent with getProfile
      const token = parsed;

      const res = await axios.get('check-review', {
        headers: {Authorization: `Bearer ${token}`},
      });
      console.log('check-review Data:', res.data?.data);
      console.log('check-review response:', res.data?.data?.review);

      setUserCheckReview(res.data?.data?.review.toString());
      setUserCheckReviewData(res.data?.data);
    } catch (err) {
      if (err.response) {
        console.log('API error response:', err.response.data);
      } else if (err.request) {
        console.log('No response from API:', err.request);
      } else {
        console.log('Error setting up request:', err.message);
      }
    } finally {
      setIsLoadingReviewCheck(false); // ✅ mark loading complete
    }
  };

  const initializeData = async () => {
    try {
      setLoading(true);
      const location = await loadLocation();
      if (location) {
        await fetchBooking(location);
      } else {
        console.error('Failed to get location');
      }
    } catch (error) {
      console.error('Error initializing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLocation = async () => {
    try {
      const location = await getStoredLocation();
      if (!location) {
        throw new Error('Location not available');
      }
      setStoredLocation(location);
      return location;
    } catch (error) {
      console.error('Error loading location:', error);
      throw error;
    }
  };

  const fetchBooking = async location => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        throw new Error('User ID not available');
      }
      setUserID(userId);
      console.log('Fetching booking with:', {
        userId,
        latitude: location.latitude,
        longitude: location.longitude,
      });
      const response = await axios.get('get-user-booking', {
        params: {
          provider_id: userId,
          lat: location.latitude,
          long: location.longitude,
        },
      });
      console.log('get-user-booking==' + JSON.stringify(response));
      const data = response.data;

      // Check if there's no data in the response
      if (
        !data ||
        !data.data ||
        (!Object.keys(data.data.booking_provider_search)?.length &&
          !Object.keys(data.data.bookings)?.length &&
          !Object.keys(data.data.services)?.length &&
          !Object.keys(data.data.sub_services)?.length)
      ) {
        setBooking(null);
        setServiceAddress('');
        return;
      }

      // Extract first items from arrays
      const bookingData = data.data?.booking_provider_search || {};
      const bookingDetails = data.data?.bookings || {};
      const service = data.data?.services || {};
      const subService = data.data?.sub_services || {};

      //if (data?.data?.bookings?.status === 'SEARCHING') {
      setBooking({
        bookingData,
        bookingDetails,
        service,
        subService,
      });
      //}
      setCheckBookingStatus(bookingDetails?.status);
      setProviderID(bookingDetails?.provider_id);
      // Geocode address
      if (bookingDetails.s_latitude && bookingDetails.s_longitude) {
        console.log(bookingDetails.s_latitude, bookingDetails.s_longitude);
        const serviceAddress1 = await getAddressFromCoordinates(
          bookingDetails.s_latitude,
          bookingDetails.s_longitude,
        );
        setJobAddress(serviceAddress1);
        // Geocoder.from(bookingDetails.s_latitude, bookingDetails.s_longitude)
        //   .then(json => {
        //     const addressComponent = json.results[0]?.formatted_address || '';
        //     setAddress(addressComponent);
        //   })
        //   .catch(error => {
        //     console.error('Geocoding error:', error);
        //     setAddress('Address not found');
        //   });
      } else {
        setJobAddress('Address not found');
      }
    } catch (error) {
      //console.error('Error fetching booking:', error);
      // Check for 404 Not Found
      if (error.response && error.response.status === 404) {
        //setBooking(null);
        console.log('No bookings found (404)');
      } else {
        console.error('Error fetching booking:', error);
      }
      setBooking(null);
      setJobAddress('');
    }
  };

  const showAlert = () => {
    Alert.alert(
      'Success',
      'Are you sure want to skip this job?',
      [
        {
          text: 'Cancel',
          onPress: () => console.log('Cancelled'),
          style: 'cancel', // Makes the button look like a typical cancel action
        },
        {
          text: 'OK',
          onPress: () => {
            console.log('OK Pressed');
            // Optional: Call your API or navigate here
            skipJobs();
          },
        },
      ],
      {cancelable: false},
    );
  };

  const skipJobs = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        throw new Error('User ID not available');
      }
      setUserID(userId);

      let data = {
        provider_id: userId,
        booking_id: booking_id,
      };
      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'skip-jobs',
      };
      console.log(data);
      const response = await axios(options);

      console.log(JSON.stringify(response));
      if (response.data && response.data.status === '200') {
        navigation.navigate('Welcome');
      } else {
        Alert.alert('Error', response.data?.message || 'Failed to skip jobs');
      }
    } catch (error) {
      console.error('Error fetching booking:', error);
    }
  };

  const handleDutyToggle = () => {
    setOnDuty(prev => !prev);
  };

  const handleManualRefresh = async () => {
    setRefreshLoading(true);
    try {
      // Your refresh logic here
      if (userLocation) {
        await fetchBooking(userLocation); // or your function
      } else {
        Toast.show({
          type: 'error',
          text1: 'No bookings are available',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setRefreshLoading(false);
    }
  };

  if (
    (loading || refreshLoading || isLoadingReviewCheck) &&
    !loadingTimeoutReached
  ) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: '#fff',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>
          {loading
            ? 'Waiting for getting your job...'
            : 'Waiting for page loading...'}
        </Text>
      </SafeAreaView>
    );
  }

  // Show no bookings message if booking is null
  if (!booking) {
    return (
      <SafeAreaView style={{flex: 1, backgroundColor: '#fff'}}>
        <View style={styles.topBar}>
          <TouchableOpacity>
            {/* <Icon name="menu" size={28} color="black" /> */}
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.statusContainer,
              {backgroundColor: onDuty ? '#00C853' : '#D32F2F'},
            ]}
            onPress={handleDutyToggle}>
            <Text style={styles.statusText}>
              {onDuty ? 'On Duty' : 'Off Duty'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleManualRefresh} disabled={loading}>
            {refreshLoading ? (
              <ActivityIndicator
                size="small"
                color="#007bff"
                style={styles.refreshButton}
              />
            ) : (
              <Icon
                name="refresh"
                size={24}
                color="#007bff"
                style={styles.refreshButton}
              />
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.noBookingContainer}>
          <Text style={styles.noBookingText}>No bookings available</Text>
          <Text style={styles.noBookingSubText}>
            Check back later for new requests
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Defensive: fallback if booking or nested fields are missing
  const {
    bookingData = {},
    bookingDetails = {},
    service = {},
    subService = {},
  } = booking || {};

  // const distancepre = bookingData.distance || 'N/A';
  // const distance = distancepre;//(distancepre * 1.60934).toFixed(2);

  const distancepre = Number(bookingData?.distance) || 0;
  const distance = distancepre.toFixed(2);
  const price = bookingData.price || 'N/A';
  const booking_id = bookingData.booking_id || 'N/A';
  const firstName = bookingData.first_name || '';
  const lastName = bookingData.last_name || '';
  const vehicleImage = bookingDetails.vehicle_image;
  const mainCategory = service.title || '';
  const subServiceTitle = subService.title || '';
  //const summary = bookingDetails.options || '';
  const summary =
    bookingDetails.options.map(
      item => `${item.question_id} : ${item.answer + '\n'}`,
    ) || '';
  console.log('summary=' + summary);
  //setFormattedData(displayData);
  const s_latitude = bookingDetails.s_latitude;
  const s_longitude = bookingDetails.s_longitude;

  const STATUS_BAR_HEIGHT =
    Platform.OS === 'android' ? StatusBar.currentHeight : insets.top;
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: '#fff',
        //paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : insets.top,
      }}>
      {/* Set the translucent status bar */}
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content" // or 'light-content'
      />
      {checkBookingStatus == 'SEARCHING' ? (
        <View
          style={{
            flex: 1,
            justifyContent: 'space-between',
            height: STATUS_BAR_HEIGHT,
            // backgroundColor: 'red',
            marginTop: 0,
            paddingTop: 0,
          }}>
          <ScrollView
            contentContainerStyle={{
              paddingBottom: heightToDp(2),
              paddingHorizontal: widthToDp(4),
              flexGrow: 1,
            }}
            refreshControl={
              <RefreshControl
                refreshing={refreshLoading}
                onRefresh={handleManualRefresh}
              />
            }>
            {/* Top bar */}
            <View style={styles.topBar}>
              <TouchableOpacity>
                {/* <Icon name="menu" size={28} color="black" /> */}
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.statusContainer,
                  {backgroundColor: onDuty ? '#00C853' : '#D32F2F'},
                ]}
                onPress={handleDutyToggle}>
                <Text style={styles.statusText}>
                  {onDuty ? 'On Duty' : 'Off Duty'}
                </Text>
                {/* <MaterialIcon name="directions-car" size={16} color="white" /> */}
              </TouchableOpacity>
              {/* <Text style={styles.distanceText}>{distance} km</Text> */}
              <TouchableOpacity
                onPress={handleManualRefresh}
                disabled={loading}>
                {refreshLoading ? (
                  <ActivityIndicator
                    size="small"
                    color="#007bff"
                    style={styles.refreshButton}
                  />
                ) : (
                  <Icon
                    name="refresh"
                    size={24}
                    color="#007bff"
                    style={styles.refreshButton}
                  />
                )}
              </TouchableOpacity>
            </View>
            {/* Main content */}
            <View style={styles.cardSection}>
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.reqId}>{booking_id}</Text>
                  <TouchableOpacity onPress={() => showAlert()}>
                    <Text style={styles.skipJob}>SKIP THIS JOB</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.userInfoRow}>
                  <Image source={avatarImg} style={styles.avatarPlaceholder} />
                  <View style={{flex: 1}}>
                    <Text style={styles.userName}>
                      {firstName} {lastName}
                    </Text>
                    <View style={styles.addressRow}>
                      <View style={styles.dotGreen} />
                      <Text style={styles.addressText}>{jobAddress}</Text>
                    </View>
                    {/* <View style={styles.addressRow}>
                    <View style={styles.dotRed} />
                    <Text style={styles.addressText}>
                    </Text>
                  </View> */}
                  </View>
                  <TouchableOpacity
                    style={styles.placeBidBtn}
                    onPress={() =>
                      navigation.navigate('ProviderBid', {
                        bookingId: booking_id,
                        firstName,
                        lastName,
                        address: jobAddress,
                        distance,
                        price,
                        s_latitude: bookingDetails.s_latitude,
                        s_longitude: bookingDetails.s_longitude,
                      })
                    }>
                    <Text style={styles.placeBidText}>Place bid</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.cardFooter}>
                  <Text style={styles.distanceFooter}>{distance} km</Text>
                  <Text style={styles.priceFooter}>
                    {appSettings?.currency_symbol} {price}
                  </Text>
                </View>
              </View>
            </View>
            {/* Problem Summary Card */}
            <View style={[styles.cardSection, {marginTop: 15}]}>
              <View style={styles.card}>
                <Text
                  style={{
                    fontWeight: '600',
                    fontSize: widthToDp(4.5),
                    marginBottom: heightToDp(1),
                  }}>
                  problem summary
                </Text>
                <Text
                  style={{
                    fontSize: widthToDp(3.7),
                    marginBottom: heightToDp(0.5),
                  }}>
                  main category :
                  <Text style={{fontWeight: 'bold'}}>{mainCategory}</Text>
                </Text>
                <Text
                  style={{
                    fontSize: widthToDp(3.7),
                    marginBottom: heightToDp(0.5),
                  }}>
                  sub service :
                  <Text style={{fontWeight: 'bold'}}>{subServiceTitle}</Text>
                </Text>
                <Text
                  style={{
                    fontSize: widthToDp(3.7),
                    marginBottom: heightToDp(1),
                  }}>
                  question : <Text style={{fontWeight: 'bold'}}>{summary}</Text>
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                  <Text style={{fontSize: widthToDp(3.7)}}>Image</Text>
                  {vehicleImage ? (
                    <Image
                      source={{uri: vehicleImage}}
                      style={{
                        width: widthToDp(15),
                        height: heightToDp(5),
                        borderWidth: 1,
                        borderColor: '#222',
                        borderRadius: widthToDp(1),
                      }}
                      resizeMode="contain"
                    />
                  ) : (
                    <Image
                      source={require('../assets/images/car.png')}
                      style={{
                        width: widthToDp(15),
                        height: heightToDp(5),
                        borderWidth: 1,
                        borderColor: '#222',
                        borderRadius: widthToDp(1),
                      }}
                      resizeMode="contain"
                    />
                  )}
                </View>
              </View>
            </View>
          </ScrollView>
          {/* Spacer to ensure gap between last card and button */}
          <View style={{height: heightToDp(6)}} />
          {/* Instant Ride button at the bottom */}
          <View
            style={{
              paddingHorizontal: widthToDp(4),
              paddingBottom: heightToDp(3) + insets.bottom,
              backgroundColor: 'transparent',
            }}>
            <TouchableOpacity
              style={styles.rideButton}
              onPress={() =>
                navigation.navigate('ProviderBid', {
                  bookingId: booking_id,
                  firstName,
                  lastName,
                  address: jobAddress,
                  distance,
                  price,
                  s_latitude: bookingDetails.s_latitude,
                  s_longitude: bookingDetails.s_longitude,
                })
              }>
              <Text style={styles.rideText}>Place bid</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        //  checkBookingStatus == 'CONFIRMED'  ? (
        //    navigation.navigate('ProviderArrived', {
        //     booking_id,
        //     firstName,
        //     lastName,
        //     address,
        //     distance,
        //     price,
        //     s_latitude,
        //     s_longitude,
        //   })
        //  )
        //  :
        <SafeAreaView
          style={{
            flex: 1,
            backgroundColor: '#fff',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <ActivityIndicator size="large" color="#000" />
        </SafeAreaView>
      )}
    </SafeAreaView>
  );
};

export default DriverHomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: widthToDp(4),
    backgroundColor: '#fff',
  },
  topBar: {
    marginTop: heightToDp(1.2),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: widthToDp(3.5),
    paddingHorizontal: widthToDp(4),
  },
  statusContainer: {
    flexDirection: 'row',
    backgroundColor: '#00C853',
    paddingVertical: heightToDp(0.7),
    paddingHorizontal: widthToDp(2.5),
    borderRadius: widthToDp(5),
    alignItems: 'center',
    justifyContent: 'center',
    gap: widthToDp(1),
  },
  statusText: {
    color: '#fff',
    marginRight: widthToDp(1.2),
    fontWeight: 'bold',
  },
  distanceText: {
    fontWeight: '600',
    fontSize: widthToDp(3.5),
  },
  cardSection: {
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginTop: heightToDp(2.5),
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: widthToDp(2),
    padding: widthToDp(4),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: heightToDp(0.25)},
    shadowOpacity: 0.1,
    shadowRadius: widthToDp(1),
    elevation: 2,
    borderWidth: 1,
    borderColor: '#eee',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    borderTopLeftRadius: widthToDp(2),
    borderTopRightRadius: widthToDp(2),
    padding: widthToDp(2),
    marginBottom: heightToDp(1.2),
  },
  reqId: {
    fontWeight: '600',
    fontSize: widthToDp(4),
  },
  skipJob: {
    color: 'red',
    fontWeight: 'bold',
    fontSize: widthToDp(4),
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: heightToDp(1.2),
  },
  avatarPlaceholder: {
    width: widthToDp(12),
    height: widthToDp(12),
    borderRadius: widthToDp(6),
    backgroundColor: '#e0e0e0',
    marginRight: widthToDp(2.5),
  },
  userName: {
    fontWeight: '700',
    fontSize: widthToDp(4.2),
    marginBottom: heightToDp(0.25),
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: heightToDp(0.25),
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
    height: widthToDp(2.5),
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
  placeBidBtn: {
    backgroundColor: '#f2f2f2',
    borderRadius: widthToDp(1),
    paddingVertical: heightToDp(0.8),
    paddingHorizontal: widthToDp(4),
    alignSelf: 'flex-start',
    marginLeft: widthToDp(2),
  },
  placeBidText: {
    color: '#d32f2f',
    fontWeight: 'bold',
    fontSize: widthToDp(4),
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: heightToDp(1),
  },
  distanceFooter: {
    fontSize: widthToDp(4.5),
    fontWeight: '600',
  },
  priceFooter: {
    fontSize: widthToDp(4.5),
    fontWeight: '600',
  },
  rideButton: {
    backgroundColor: '#000',
    paddingVertical: heightToDp(2),
    alignItems: 'center',
    borderRadius: widthToDp(3),
  },
  rideText: {
    color: '#fff',
    fontSize: widthToDp(4),
    fontWeight: '700',
  },
  noBookingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: widthToDp(4),
  },
  noBookingText: {
    fontSize: widthToDp(5),
    fontWeight: '700',
    color: '#222',
    marginBottom: heightToDp(1),
  },
  noBookingSubText: {
    fontSize: widthToDp(4),
    color: '#666',
    textAlign: 'center',
  },
  refreshButton: {
    padding: 10,
    borderRadius: 50,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end', // or 'center', depending on layout
    margin: 10,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});
