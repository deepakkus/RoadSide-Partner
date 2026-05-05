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
import MIcon from 'react-native-vector-icons/MaterialIcons';
import McIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import {widthToDp, heightToDp} from '../../utils/responsive';
import Ionicons from 'react-native-vector-icons/Ionicons';

const BookingDetailsScreen = ({navigation, route}) => {
  const {userToken} = useContext(AuthContext);
  const [bookingData, setBookingData] = useState([]);
  const [userData, setUserData] = useState(null);

  const [bookingDetail, setBookingDetail] = React.useState('');
  const [preLoader, setPreLoader] = React.useState(false);

  const [invoiceData, setInvoiceData] = React.useState('');
  const [profileData, setProfileData] = React.useState('');

  const {userId, booking_id} = route.params;
  console.log('booking_id', booking_id);
  useEffect(() => {

    getBooking();
    getInvoice();
    getProfile();
  }, [booking_id]);

   // ---- get booking details ---

   const getBooking = async () => {
    preLoader(true)
    try {
      setBookingDetail('');
      const res = await axios.get('bookingDetails', {
        params: {
          user_id: userId,
          booking_id: booking_id,
        },
      });
         console.log('res bookingDetails--- ', res.data);
      setBookingDetail(res.data.data[0]);
      preLoader(false)
    } catch (err) {
      console.log('get booking err --- ', err);
    }
  };
  // ----- get invoice data ----

  const getInvoice = async () => {
    try {
      let data = {
        booking_id: booking_id,
      };
      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'bookingDetails',
      };
      const res = await axios(options);
      //   console.log('get invoice res --- ', res.data);
      setInvoiceData(res.data.data[0]);
    } catch (err) {
      console.log('get invoice err ---- ', err);
    }
  };

  //   console.log('profile --- ', profileData);

  // ----- get profile --

  const getProfile = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      //   console.log(userData);
      let options = {
        method: 'GET',
        headers: {Authorization: `Bearer ${JSON.parse(userData)}`},
        data: null,
        url: 'user-profile',
      };
      const res = await axios(options);

      setProfileData(res.data);
    } catch (err) {
      console.log('get profile err --- ', err);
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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('BookingListScreen')}
          style={styles.backBtn}>
          <Ionicons name="arrow-back" size={widthToDp(7)} color="#222" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bookings Details</Text>
      </View>
      {/* <View>
        <Text>Booking ID: {booking_id}</Text>
      </View> */}
      <View>
        <Text style={styles.header__title}>Booking ID : {booking_id}</Text>
      </View>

      {/* {pre_loader ? (
        <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />
      ) : (
        <FlatList
          data={bookingData}
          renderItem={renderBookingItem}
          keyExtractor={(item) => item.booking_id.toString()}
          ItemSeparatorComponent={() => <View style={styles.divider} />}
          contentContainerStyle={styles.listContainer}
        />
      )} */}
      {/* ----------- main content -------- */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: heightToDp('10%')}}>
        <View style={styles.mainContent}>
          {/* ------------ upper container -------- */}

          <View style={styles.upperContainer}>
            <Text style={styles.titleStyle}>{bookingDetail.sub_service}</Text>
            <View style={styles.priceContainer}>
              <Text style={styles.subtitleStyle}>{bookingDetail.datetime}</Text>

              <Text style={styles.priceStyle}>${bookingDetail.total}</Text>
            </View>
            <Text style={styles.addrtitleStyle}>
              {bookingDetail.user_address}
            </Text>
          </View>

          {/* ------------ upper container end -------- */}

          {/* <View style={styles.DressCodeContainer}>
            <Text style={styles.dressCodeTitle}>Dresscode</Text>
            <View style={styles.imgContainer}>
              <Image
                source={{
                  uri: `https://grabahamas.com/carcays/public/dress/${bookingDetail.dress_image}`,
                }}
                style={styles.imgStyle}
              />
            </View>
            <Text style={styles.dressCodeTitle}>
              {bookingDetail.dress_title}
            </Text>
          </View> */}

          {/* --------------- text area container --------- */}

          <View style={styles.textareaContainer}>
            <TextInput
              placeholder="Enter any additional information"
              style={styles.input__style}
            />
          </View>

          {/* ------------- invoice btn part ------- */}

          {bookingDetail.status == 'SEARCHING' ? null : (
            <View style={styles.lowerContainer}>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('bookingdashboard', {
                    sub_cat_id: invoiceData.subid,
                    service_id: invoiceData.serviceid,
                    profile_data: profileData.id,
                    location__data: {
                      c_lat: invoiceData.latitude,
                      c_long: invoiceData.longitude,
                    },
                    bannerImg: invoiceData.service_image,
                    servTitle: invoiceData.service_name,
                    servDesc: invoiceData.service_description,
                    servPrice: invoiceData.service_rate,
                    userWallet: profileData.wallet_balance,
                  })
                }
                style={styles.editBtnContainer}>
                <McIcon name="square-edit-outline" style={styles.iconStyle} />
                <Text style={styles.editTxtStyle}>Edit repeat</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('invoice', {booking_id})}
                style={styles.invoiceBtnContainer}>
                <Text style={styles.invoiceTxtStyle}>invoice</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ---- divider ----- */}

          <View style={styles.dividerStyle} />

          {/* ---- divider ----- */}

          {preLoader && <ActivityIndicator size={40} color="red" />}

          {bookingDetail.status == 'COMPLETED' ||
          bookingDetail.status == 'CANCELLED' ? null : (
            <TouchableOpacity
              onPress={() => update_status(5)}
              style={styles.btnStyle}>
              <MIcon name="cancel" style={styles.cancelIconStyle} />
              <Text style={styles.btnTxt}>Cancel booking</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: heightToDp(2),
    paddingBottom: heightToDp(2),
    paddingHorizontal: widthToDp(4),
  },
  backBtn: {
    padding: widthToDp(1),
    marginRight: widthToDp(2),
  },
  headerTitle: {
    fontSize: widthToDp(7),
    fontWeight: 'bold',
    color: '#111',
    marginLeft: widthToDp(2),
  },
  section: {
    paddingVertical: heightToDp(2.5),
    paddingHorizontal: widthToDp(4),
    backgroundColor: '#fff',
    position: 'relative',
  },
  sectionTitle: {
    fontSize: widthToDp(5),
    fontWeight: '500',
    color: '#111',
    marginBottom: heightToDp(0.5),
  },
  dateText: {
    fontSize: widthToDp(4),
    color: '#222',
    marginBottom: heightToDp(0.5),
  },
  statusText: {
    fontSize: widthToDp(3.8),
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: widthToDp(4),
  },
  arrowIcon: {
    position: 'absolute',
    right: widthToDp(2),
    top: '50%',
    marginTop: -widthToDp(3),
  },
  listContainer: {
    flexGrow: 1,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  //main component
  mainContainer: {},
  header__container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: widthToDp('5%'),
    height: 55,
  },
  header__icon: {
    fontSize: widthToDp('7%'),
  },
  header__title: {
    fontSize: widthToDp('5%'),
    textTransform: 'capitalize',
    fontFamily: 'Montserrat-SemiBold',
    marginLeft: widthToDp('5%'),
  },
  mainContent: {},
  upperContainer: {
    paddingHorizontal: widthToDp('3%'),
    borderTopWidth: 0.5,
    width: '90%',
    alignSelf: 'center',
    paddingTop: heightToDp('5%'),
    marginTop: heightToDp('7%'),
    borderColor: 'rgba(0, 0, 0, 0.23)',
  },

  titleStyle: {
    fontSize: widthToDp('4%'),
    fontFamily: 'Montserrat-Light',
  },

  addrtitleStyle: {
    fontSize: widthToDp('3.5%'),
    fontFamily: 'Montserrat-Light',
    marginTop: heightToDp('1.5%'),
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '90%',
    marginTop: 5,
  },
  subtitleStyle: {
    fontSize: widthToDp('3.9%'),
    fontFamily: 'Montserrat-Regular',
  },
  priceStyle: {
    fontSize: widthToDp('4%'),
    fontFamily: 'Montserrat-Regular',
  },
  DressCodeContainer: {
    paddingHorizontal: widthToDp('7%'),
    marginTop: heightToDp('2%'),
  },
  dressCodeTitle: {
    fontSize: widthToDp('3.3%'),
    color: 'rgba(0, 0, 0, 0.35)',
    fontFamily: 'Montserrat-Regular',
  },
  imgContainer: {
    width: 77,
    height: 73,
    backgroundColor: '#c4c4c4',
    marginTop: heightToDp('1%'),
    overflow: 'hidden',
    marginBottom: 3,
  },
  textareaContainer: {
    paddingHorizontal: widthToDp('7%'),
    marginTop: heightToDp('3%'),
  },
  input__style: {
    borderWidth: 0.5,
    borderColor: '#c4c4c4',
    backgroundColor: '#f7f7f7',
    height: heightToDp('23%'),
    textAlignVertical: 'top',
    paddingHorizontal: widthToDp('5%'),
    paddingTop: heightToDp('2%'),
    fontSize: widthToDp('3.3%'),
    fontFamily: 'Montserrat-Regular',
  },
  lowerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: widthToDp('7%'),
    marginTop: heightToDp('5%'),
  },
  editBtnContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconStyle: {
    fontSize: widthToDp('6%'),
  },
  editTxtStyle: {
    fontSize: widthToDp('4%'),
    marginLeft: widthToDp('5%'),
  },
  invoiceBtnContainer: {
    marginLeft: widthToDp('15%'),
    backgroundColor: '#898A8D',
    paddingHorizontal: widthToDp('8%'),
    paddingVertical: heightToDp('1%'),
    borderRadius: 16,
  },
  invoiceTxtStyle: {
    color: '#fff',
  },
  dividerStyle: {
    borderBottomWidth: 0.5,
    width: '90%',
    alignSelf: 'center',
    marginTop: heightToDp('5%'),
    borderColor: 'rgba(0, 0, 0, 0.23)',
  },
  btnStyle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: heightToDp('3%'),
    marginLeft: widthToDp('10%'),
  },
  cancelIconStyle: {
    fontSize: widthToDp('5%'),
    color: 'red',
  },
  btnTxt: {
    color: 'red',
    marginLeft: widthToDp('4%'),
  },
  imgStyle: {
    width: '100%',
    height: '100%',
  },
});

export default BookingDetailsScreen;
