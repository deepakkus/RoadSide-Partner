import React, {useState, useEffect, useContext} from 'react';
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  PixelRatio,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  SafeAreaView,
  FlatList,
} from 'react-native';
import {AuthContext} from '../../components/AuthContext';
import Toast from 'react-native-toast-message';
import axios from '../../components/axios';
import qs from 'qs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {widthToDp, heightToDp} from '../../utils/responsive';
import Ionicons from 'react-native-vector-icons/Ionicons';
import BookingCard from '../../components/BookingCard';
import MIcon from 'react-native-vector-icons/MaterialIcons';

const BookingListScreen = ({navigation}) => {
  const {userToken} = useContext(AuthContext);
  const [pre_loader, setPreLoader] = useState(false);
  const [bookingData, setBookingData] = useState([]);
  const [userData, setUserData] = useState(null);
  const [userId, setUserId] = React.useState('');
  const [noBookingMessage, setNoBookingMessage] = useState('');

  useEffect(() => {
    loadBookingData();
    getProfile();
  }, []);

  const loadBookingData = async () => {
    setPreLoader(true);
    try {
      const storedData = await AsyncStorage.getItem('userData');
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        setUserData(parsedData);
        const res = await axios.get('bookingHistory', {
          headers: {
            Authorization: `Bearer ${parsedData}`,
          },
        });
        console.log('res-booking', res.data.data);

        // Check for message or empty data
        if (
          res.data.message === 'No Booking History Found' ||
          !res.data.data ||
          res.data.data.length === 0
        ) {
          setBookingData([]); // Empty list to prevent crashes
          setNoBookingMessage('No Booking History Found');
          setPreLoader(false);
        } else {
          setBookingData(res.data.data);
          setNoBookingMessage(''); // Clear previous message if any
          setPreLoader(false);
        }
      }
    } catch (error) {
      setPreLoader(false);
      console.error('Error loading booking data:', error);
    }
  };

  const getStatusColor = status => {
    switch (status) {
      case 'SEARCHING':
        return '#FFA000';
      case 'CANCELLED':
        return '#D32F2F';
      case 'ACCEPTED':
        return '#1976D2';
      case 'STARTED':
        return '#7B1FA2';
      case 'ARRIVED':
        return '#00796B';
      case 'PICKEDUP':
        return '#388E3C';
      case 'DROPPED':
        return '#5D4037';
      case 'COMPLETED':
        return '#00C853';
      case 'SCHEDULED':
        return '#0097A7';
      case 'CONFIRMED':
        return '#FF6F00';
      default:
        return '#757575';
    }
  };

  const formatDateTime = dateTimeStr => {
    const date = new Date(dateTimeStr);
    return date.toLocaleString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  // ----- get profile --

  const getProfile = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      //   console.log(userData);
      let options = {
        method: 'GET',
        headers: {Authorization: `Bearer ${JSON.parse(userData)}`},
        data: null,
        url: 'profile',
      };
      const res = await axios(options);
      setUserId(res.data.id);
    } catch (err) {
      console.log('get profile err --- ', err);
    }
  };

  return (
    <SafeAreaView style={styles.bookinglist__container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      {/* ------- header ------ */}
      <View style={styles.header__container}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MIcon name="arrow-back" style={styles.header__icon} />
        </TouchableOpacity>
        <View>
          <Text style={styles.header__title}>Bookings</Text>
        </View>
        <View></View>
      </View>
      {/* ------- header end ------ */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: heightToDp('10%')}}>
        <View style={styles.bookinglist}>
          {pre_loader && <ActivityIndicator color="red" size={40} />}
          {bookingData.length === 0 ? (
            <Text
              style={{
                textAlign: 'center',
                marginTop: 10,
                fontSize: 16,
                fontFamily: 'Poppins-Regular',
              }}>
              <Text>{noBookingMessage}</Text>
            </Text>
          ) : (
            bookingData.map(item => (
              <BookingCard
                key={item.id}
                booking_id={item.booking_id}
                title={item.sub_service}
                dateText={item.datetime}
                statusText={item.status}
                Provider={item.fullname}
                rating={item.provider_rating}
                price={item.money}
                navFunc={() =>
                  navigation.navigate('Invoice', {
                    userId,
                    bookingId: item.booking_id,
                  })
                }
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  bookinglist__container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  header__container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: widthToDp('5%'),
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    height: Platform.OS === 'android' ? 50 + StatusBar.currentHeight : 50,
    backgroundColor: '#ffff',
    elevation: 5,
  },
  header__icon: {
    fontSize: widthToDp('7%'),
    color: '#000',
  },
  header__title: {
    fontSize: widthToDp('5%'),
    textTransform: 'capitalize',
    fontFamily: 'Montserrat-SemiBold',
    marginLeft: widthToDp('5%'),
    color: '#000',
  },
  bookinglist: {
    marginTop: heightToDp('3%'),
  },
});

export default BookingListScreen;
