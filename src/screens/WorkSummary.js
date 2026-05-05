import React, {useState, useEffect, useContext} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import avatarImg from '../assets/images/avatar.jpg';
import axios from '../components/axios';
import qs from 'qs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useProfile} from '../components/ProfileContext';
import IMG_URL from '../config/imgUrL';
import Geocoder from '../components/Geocoder';

console.log(IMG_URL);

const API_URL = 'https://towneeds.com/towneeds/provider/get-job-summary?';
const {width} = Dimensions.get('window');

const WorkSummary = ({navigation, route}) => {
  const {
    bookingId,
    firstName,
    lastName,
    address,
    distance,
    price,
    s_latitude = null,
    s_longitude = null,
  } = route.params;
  const [loading, setLoading] = useState(true);
  const [summaryData, setSummaryData] = useState(null);
  const [error, setError] = useState(null);
  const [jobAddress, setJobAddress] = useState(null);

  const {refreshProfileData, appSettings, fetchAppSettings} = useProfile();
  const [submitting, setSubmitting] = useState(false);
  const {getAddressFromCoordinates} = Geocoder();

  useEffect(() => {
    let intervalId;

    const fetchAndSetSummary = async () => {
      const data = await fetchJobSummary(bookingId); // 👈 Pass bookingId here
      if (data?.paid === 1 && intervalId) {
        clearInterval(intervalId);
      }
    };

    fetchAndSetSummary();

    intervalId = setInterval(() => {
      fetchAndSetSummary(); // Still uses bookingId from scope
    }, 10000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [bookingId]); // 👈 Optional but helps clarify dependencies

  useEffect(() => {
    console.log(
      'appSettings in WorkSummary=:' +
        JSON.stringify(appSettings?.currency_symbol),
    );
  }, [appSettings]);

  useEffect(() => {
    console.log('summ==' + JSON.stringify(summaryData?.paid));
    let intervalId;

    if (summaryData?.paid === 1) {
      intervalId = setInterval(refreshProfileData, 10000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [summaryData]);

  useEffect(() => {
    const fetchAddress = async () => {
      console.log('s_latitude87' + s_latitude);
      if (!address && s_latitude && s_longitude) {
        try {
          console.log(
            'Fetching job address from coordinates in work-summary:',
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

  const sendPaymentNotify = async fcmToken => {
    try {
      // const fcmToken = await AsyncStorage.getItem('fcmToken'); // fetch it here
      // if (!fcmToken) throw new Error('fcmToken not available');

      const userId = await AsyncStorage.getItem('userId');
      if (!userId) throw new Error('User ID not available');

      let data = {
        booking_id: bookingId,
        sender_type: 'provider',
        fcm_token: fcmToken,
      };

      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'send-payment-notification',
      };
      console.log(
        'Request URL:',
        axios.defaults.baseURL + 'send-payment-notification',
      );
      console.log('Using axios instance with URL:', options.url);

      console.log('jobdata==' + JSON.stringify(data));
      const response = await axios(options);
      console.log('payment-notify-res' + JSON.stringify(response));
    } catch (error) {
      console.error('Error fetching job summary:', error);
      setError(error.message || 'Failed to load job summary');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const fetchJobSummary = async bookingId => {
    console.log('fetching with bookingId:', bookingId);

    try {
      const fcmToken = await AsyncStorage.getItem('fcmToken'); // fetch it here
      //if (!fcmToken) throw new Error('fcmToken not available');

      const userId = await AsyncStorage.getItem('userId');
      if (!userId) throw new Error('User ID not available');

      const response = await axios.get('get-job-summary', {
        params: {
          bid: bookingId,
          pid: userId,
        },
      });

      console.log('Request Params:', `pid=${userId}, bid=${bookingId}`);

      console.log('job===', JSON.stringify(response.data?.data[0] || {}));

      if (
        response.data &&
        response.data.data &&
        Array.isArray(response.data?.data) &&
        response.data.data.length > 0
      ) {
        const job = response.data?.data[0];
        setSummaryData(job);

        if (summaryData?.paid !== 1 && job.paid === 1 && fcmToken) {
          await sendPaymentNotify(fcmToken);
        }
        // if (!fcmToken) {
        //   console.log('FCM token not found. Skipping payment notification.');
        // }

        if (job.paid === 1) {
          await refreshProfileData(); // Update user info once paid
        }

        return job; // Return so we can inspect paid status in useEffect
      } else {
        throw new Error('No summary data available');
      }
    } catch (error) {
      console.error('Error fetching job summary:', error);
      setError(error.message || 'Failed to load job summary');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const calculateDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return 'N/A';

    const today = new Date().toISOString().split('T')[0];
    const start = new Date(`${today}T${startTime}`);
    const end = new Date(`${today}T${endTime}`);
    let diffMs = end - start;
    if (diffMs < 0) {
      diffMs += 24 * 60 * 60 * 1000;
    }
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
    const parts = [];
    if (hours > 0) parts.push(`${hours} hr${hours !== 1 ? 's' : ''}`);
    if (minutes > 0) parts.push(`${minutes} min${minutes !== 1 ? 's' : ''}`);
    if (seconds > 0 || parts.length === 0)
      parts.push(`${seconds} sec${seconds !== 1 ? 's' : ''}`);

    return parts.join(' ');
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
        status: 3,
      };

      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'update-booking-status',
      };

      const response = await axios(options);
      console.log('res==payment=='+ JSON.stringify(response))

      if (response.data && response.data.status === '200') {
       navigation.navigate('ProviderRating', {
              bookingId,
              firstName,
              lastName,
              onReviewSubmit: handleReviewSubmit, // ✅ pass here
            })
      } else {
        Alert.alert('Error', response.data?.message || 'Failed to submit status');
      }
    } catch (error) {
      console.error('Error submitting status:', error);
      Alert.alert('Error', 'Failed to submit status');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || summaryData?.paid === 0) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>
          {loading
            ? 'Loading job summary...'
            : 'Waiting for payment confirmation...'}
        </Text>
      </View>
    );
  }

  if (summaryData && summaryData.paid === 0) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#000" />
        <Text style={styles.loadingText}>
          Waiting for payment confirmation...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => fetchJobSummary(bookingId)}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!summaryData) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>No summary data available</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => fetchJobSummary(bookingId)}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }
  if (!summaryData && !loading && !error) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>No summary data found.</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setLoading(true); // reset loading state
            fetchJobSummary(bookingId);
          }}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }
  const handleReviewSubmit = () => {
    // 🔁 Do anything you want when review is submitted
    console.log('Review submitted!');
    // Example: Refresh profile or go back
    refreshProfileData();
    navigation.goBack(); // or navigate to another screen if needed
  };

  return (
    <View style={styles.container}>
      {/* Title */}
      <Text style={styles.title}>Job summary</Text>
      {/* User Info */}
      <View style={styles.avatarSection}>
        <Image source={avatarImg} style={styles.avatarPlaceholder} />
        <Text style={styles.userName}>
          {firstName} {lastName}
        </Text>
      </View>
      {/* Problem Summary Card */}
      <View style={styles.problemCard}>
        <Text style={styles.problemTitle}>Problem Summary</Text>
        <View style={styles.problemRow}>
          <View style={{flex: 1}}>
            <Text style={styles.problemText}>
              Main category: {summaryData?.service_title || 'N/A'}
            </Text>
            <Text style={styles.problemText}>
              Job Time:
              {calculateDuration(
                summaryData?.schedule_start,
                summaryData?.schedule_end,
              )}
            </Text>
          </View>
          <View style={styles.carIconBox}>
            {/* {summaryData?.service_image ? (
              <Image
                source={{ uri: IMG_URL+`/images/${summaryData.service_image}` }}
                style={styles.serviceImage}
                resizeMode="contain"
              />
            ) : (
              <Ionicons name="car-outline" size={38} color="#222" />
            )} */}
            {summaryData?.service_image ? (
              <Image
                source={{uri: `${summaryData.vehicle_image}`}}
                style={styles.serviceImage}
                resizeMode="contain"
              />
            ) : (
              <Ionicons name="car-outline" size={38} color="#222" />
            )}
          </View>
        </View>
      </View>
      {/* Addresses */}
      <View style={styles.addressRow}>
        <View style={styles.dotGreen} />
        <Text style={styles.addressText}>{jobAddress}</Text>
      </View>
      {/* Payment Info */}
      <Text style={styles.paymentLabel}>{summaryData?.payment_mode}</Text>
      <Text style={styles.paymentAmount}>
        {appSettings?.currency_symbol} {summaryData?.amount || '0'}
      </Text>
      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <Text style={styles.bottomCash}>
          {summaryData?.payment_mode + ' '}
          <Text style={{fontWeight: 'bold'}}>
            {appSettings?.currency_symbol} {summaryData?.amount || '0'}
          </Text>
        </Text>
        <TouchableOpacity
          style={styles.paymentBtn}
          onPress={handleSubmit}>
                   {submitting ? (
                     <ActivityIndicator color="#fff" />
                   ) : ''}  
          <Text style={styles.paymentBtnText}>Payment Received</Text>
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
    alignItems: 'center',
  },
  centerContent: {
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#000',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFD600',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
    marginTop: 4,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e0e0e0',
    marginBottom: 4,
  },
  userName: {
    fontWeight: '700',
    fontSize: 17,
    marginBottom: 2,
  },
  problemCard: {
    width: width - 32,
    backgroundColor: '#f5f0f0',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  problemTitle: {
    fontWeight: '500',
    fontSize: 18,
    marginBottom: 8,
    color: '#222',
    alignSelf: 'center',
  },
  problemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  problemText: {
    fontSize: 15,
    color: '#222',
    marginBottom: 2,
  },
  carIconBox: {
    borderWidth: 1,
    borderColor: '#222',
    borderRadius: 4,
    padding: 4,
    marginLeft: 10,
    backgroundColor: '#fff',
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceImage: {
    width: 50,
    height: 50,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 2,
    width: width - 32,
    marginTop: 8,
  },
  dotGreen: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
    marginTop: 5,
    marginRight: 8,
  },
  dotRed: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#F44336',
    marginTop: 5,
    marginRight: 8,
  },
  addressText: {
    flex: 1,
    fontSize: 13,
    color: '#222',
  },
  paymentLabel: {
    fontWeight: '700',
    fontSize: 22,
    marginTop: 18,
    color: '#111',
  },
  paymentAmount: {
    fontWeight: '700',
    fontSize: 32,
    marginBottom: 18,
    color: '#111',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 18,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  bottomCash: {
    fontSize: 18,
    color: '#111',
    fontWeight: '600',
  },
  paymentBtn: {
    backgroundColor: '#000',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  paymentBtnText: {
    color: '#FFD600',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
});

export default WorkSummary;
