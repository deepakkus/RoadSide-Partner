import {useNavigation} from '@react-navigation/core';
import React, { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  PixelRatio,
  StatusBar,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import MIcon from 'react-native-vector-icons/MaterialIcons';
import axios from '../../components/axios';
import qs from 'qs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useProfile } from '../../components/ProfileContext';

// Dimensions

const {width, height} = Dimensions.get('window');

const widhtToDp = number => {
  let givenWidth = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((width * givenWidth) / 100);
};

const heightToDp = number => {
  let givenheight = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((height * givenheight) / 100);
};

const Invoice = ({route}) => {
  const navigation = useNavigation();
    const { appSettings, fetchAppSettings} = useProfile();

  const {bookingId} = route.params;

  console.log('vvvvv --- ', bookingId);

  // ---- state management.

  const [invoiceData, setInvoiceData] = React.useState('');
  const [profileData, setProfileData] = React.useState('');
  const [userId, setUserId] = React.useState('');

  const [app_name, setApp_name] = React.useState('');

     useEffect(() => {
        fetchAppSettings(); // Call once
      }, []);
    
      useEffect(() => {
        console.log(
          'appSettings in Invoice=:' +
            JSON.stringify(appSettings?.currency_symbol),
        );
      }, [appSettings]);

  const get__name = async () => {
    try {
      const res = await axios.get(
        'https://truckifix.app/provider/getappname',
      );
      console.log('app setting data', res.data.data.app_name);
      setApp_name(res.data.data.app_name);
    } catch (err) {
      // console.log('get name ---- ', app_name);
    }
  };
  console.log('invoice --- ', invoiceData);

  // ----- get invoice data ----

  const getInvoice = async () => {
    try {
      let data = {
        booking_id: bookingId,
      };
      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'userInvoice',
      };
      const res = await axios(options);
      console.log('get invoice res --- ', res.data); 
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
      setUserId(res.data.id);
    } catch (err) {
      console.log('get profile err --- ', err);
    }
  };

  // ----

  React.useEffect(() => {
    getInvoice();
    getProfile();
    get__name();
  }, [bookingId]);

  return (
    <View style={styles.mainContainer}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <View style={styles.header__container}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MIcon name="arrow-back" style={styles.header__icon} />
        </TouchableOpacity>
        <View style={{alignItems: 'center'}}>
          <Text style={styles.header__title}>invoice</Text>
          <Text style={styles.subheader__title}>
            {invoiceData.invoice_date}
          </Text>
        </View>
      </View>

      {/* --------- main content ----------- */}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: heightToDp('10%')}}>
        <View style={styles.invoice__data}>
          <View style={styles.upper__container}>
            <View style={styles.row1_style}>
              <Text style={styles.col1_style}>INFO</Text>
              <Text style={styles.col1_style}>TAX ID</Text>
            </View>
            <View style={styles.row2_style}>
              <Text style={styles.col2_style}>{app_name}</Text>
              <Text style={styles.col2_style}>{bookingId}</Text>
            </View>
          </View>

          <View style={styles.basicInfo__container}>
            <Text style={styles.basicInfo__title}>To</Text>
            <Text style={styles.basicInfoTitle__title}>
              {invoiceData.full_name}
            </Text>
            <Text style={styles.basicInfoaddr__title}>
              + {invoiceData.mobile}
            </Text>
            <Text style={styles.basicInfoemail__title}>
              {invoiceData.useremail}
            </Text>
          </View>

          <View style={styles.upper__container}>
            <View style={styles.row1_style}>
              <Text style={styles.col1_style}>description</Text>
              <Text style={styles.col1_style}>rate</Text>
              <Text style={styles.col1_style}>person</Text>
              <Text style={styles.col1_style}>hrs</Text>
            </View>
            <View style={styles.row2_style}>
              <Text style={styles.col2_style}>{invoiceData.service_name}</Text>
              <Text style={styles.col2_style}>
                {appSettings?.currency_symbol}
                {invoiceData.service_rate}
              </Text>
              <Text style={styles.col2_style}>{invoiceData.person}</Text>
              <Text style={styles.col2_style}>{invoiceData.hours}</Text>
            </View>
            <View
              style={{borderBottomWidth: 0.3, marginVertical: heightToDp('1%')}}
            />
            <View style={styles.row2_style}>
              <Text style={styles.col3_style}>Subtotal</Text>
              <Text style={styles.col4_style}>
                {appSettings?.currency_symbol}
                {invoiceData.service_rate}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default Invoice;

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  header__container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: widhtToDp('5%'),
    height: heightToDp('10%'),
    backgroundColor: '#fff',
  },
  header__icon: {
    fontSize: widhtToDp('7%'),
    color:'#000'
  },
  header__title: {
    fontSize: widhtToDp('5%'),
    textTransform: 'capitalize',
    fontFamily: 'Montserrat-SemiBold',
    marginLeft: widhtToDp('5%'),
    color:'#000'
  },
  subheader__title: {
    color: '#A1A2A5',
    fontSize: widhtToDp('3%'),
    marginTop: 3,
  },
  invoice__data: {
    paddingHorizontal: widhtToDp('5%'),
    marginBottom: heightToDp('2%'),
  },
  upper__container: {
    marginTop: heightToDp('2%'),
    elevation: 5,
    backgroundColor: '#fff',
    paddingVertical: heightToDp('1%'),
    paddingHorizontal: widhtToDp('5%'),
    borderRadius: 5,
  },
  row1_style: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: heightToDp('1%'),
  },
  col1_style: {
    fontSize: widhtToDp('3%'),
    textTransform: 'uppercase',
    color: '#A1A2A5',
    fontFamily: 'Montserrat-Medium',
  },
  row2_style: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  col2_style: {
    fontSize: widhtToDp('3%'),
    textTransform: 'uppercase',
    color: '#000',
    fontFamily: 'Montserrat-Medium',
  },
  col3_style: {
    fontSize: widhtToDp('3.5%'),
    textTransform: 'uppercase',
    color: '#DC7633',
    fontFamily: 'Montserrat-SemiBold',
  },
  col4_style: {
    fontSize: widhtToDp('3.5%'),
    textTransform: 'uppercase',
    color: '#000',
    fontFamily: 'Montserrat-SemiBold',
  },
  txt__container: {
    fontFamily: 'Montserrat-Medium',
  },
  basicInfo__container: {
    backgroundColor: '#fff',
    elevation: 5,
    marginTop: heightToDp('2%'),
    paddingHorizontal: widhtToDp('5%'),
    borderRadius: 5,
    paddingVertical: heightToDp('1%'),
  },
  basicInfo__title: {
    fontSize: widhtToDp('4%'),
    color: '#A1A2A5',
    fontFamily: 'Montserrat-Regular',
  },
  basicInfoTitle__title: {
    fontFamily: 'Montserrat-Regular',
    marginTop: heightToDp('1%'),
    fontSize: widhtToDp('3.5%'),
    color:'#A1A2A5'
  },
  basicInfoaddr__title: {
    fontFamily: 'Montserrat-Regular',
    marginTop: heightToDp('.3%'),
    fontSize: widhtToDp('3.5%'),
    color:'#A1A2A5'
  },
  basicInfoemail__title: {
    fontFamily: 'Montserrat-Regular',
    marginTop: heightToDp('1%'),
    fontSize: widhtToDp('3.5%'),
    color: '#A1A2A5',
  },
});
