import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Dimensions,
  PixelRatio,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';

import {Picker as SelectPicker} from '@react-native-picker/picker';
import {widthToDp, heightToDp} from '../../utils/responsive';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {AuthContext} from '../../components/AuthContext';
import axios from '../../components/axios';
import qs from 'qs';
import Toast from 'react-native-toast-message';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {useNavigation} from '@react-navigation/native';
import { requestNotificationPermission } from '../../utils/requestNotificationPermission';

const LoginMobileScreen = () => {
  const navigation = useNavigation();

  const {login} = React.useContext(AuthContext);

  // state management.
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(null);
  const [items, setItems] = useState([
    {label: '+91', value: '91'},
    {label: '+1', value: '1'},
  ]);
  const [pre_loader, setPreLoader] = React.useState(false);
  const [phone_data, setPhoneData] = React.useState('');
  // const [select_code, setSelectCode] = React.useState('');
  // const [Country, setCountry] = React.useState('');
  const [Country, setCountry] = useState('IN'); // e.g., 'IN' or 'India'
  const [select_code, setSelectCode] = useState('91'); // default India code
  const [all_codes, setAllCode] = React.useState([]);

useEffect(() => {
  console.log('🔍 LoginMobileScreen mounted');
  requestNotificationPermission();
}, []);

  const get__otp = async () => {
    // navigation.navigate('OtpLogin');
    try {
      const token = await AsyncStorage.getItem('fcmToken'); // fetch it here

      if (phone_data === '') {
        Toast.show({
          type: 'error',
          text1: 'Enter phone number!',
          position: 'bottom',
        });
        // ToastAndroid.show('Enter phone number!', ToastAndroid.BOTTOM);
      } else {
        if (select_code === '') {
          Toast.show({
            type: 'error',
            text1: 'select country code!',
            position: 'bottom',
          });
        } else {
          setPreLoader(true);
          let data = {
            mobile_number: phone_data,
            code: select_code,
            sender_type: 'provider',
          };
          // ✅ Only include FCM token if it's available
          if (token) {
            data.fcm_token = token;
          } else {
            console.warn('FCM token not available');
          }
          console.log('Sending data:', data);
          let options = {
            method: 'POST',
            headers: {'content-type': 'application/x-www-form-urlencoded'},
            data: qs.stringify(data),
            url: 'send-notification',
          };

          const res = await axios(options);

          console.log('opt res mobile --- ', res.data);

          setPreLoader(false);

          res.data.status === '200'
            ? navigation.navigate('OtpLoginScreen', {
                c_code: select_code,
                mobile_number: res.data.data.phoneNumber,
                otp: res.data.data.otp,
              })
            : Toast.show({
                type: 'error',
                text1: 'please check the number!',
                position: 'bottom',
              });
        }
      }
    } catch (err) {
      setPreLoader(false);
      Toast.show({
        type: 'error',
        text1: 'please check the credential or try again later!',
        position: 'bottom',
      });
      console.log('get otp err ---- ', err);
    }
  };

  // get all country codes.

  const get__codes = async () => {
    try {
      const res = await axios.get('getCountryCode');

      setAllCode(res.data.data);
    } catch (err) {
      console.log('get codes ---- ', err);
    }
  };

  React.useEffect(() => {
    get__codes();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#f2f2f2" barStyle="dark-content" />
      {/* Back Arrow */}
      <TouchableOpacity
        onPress={() => navigation.navigate('LoginMainScreen')}
        style={styles.backBtn}>
        <Ionicons name="arrow-back" size={widthToDp(7)} color="#222" />
      </TouchableOpacity>
      {/* ------------ demo upper part --------- */}

      <View style={styles.demo__upper_container}>
        <Text style={styles.upper__txt}>Enter your number</Text>

        <View style={{marginTop: widthToDp('2%')}}>
          <Text style={styles.upper__txt1}>
            We will send a code to verify your mobile
          </Text>
          <Text style={styles.upper__txt1}>number</Text>
        </View>
      </View>

      {all_codes.length == 0 ? (
        <ActivityIndicator color="red" size={40} />
      ) : null}

      {/* ------------ demo middle part --------- */}
      <View style={styles.demo__lower_container}>
        <View style={styles.input__style1}>
          <View
            style={{
              width: '31%',
            }}>
            <SelectPicker
              selectedValue={Country}
              onValueChange={(value, index) => {
                setSelectCode(value.toString());
                setCountry(value); // optionally update Country too
              }}
              style={{width: '100%', color: '#000'}}>
              {all_codes == undefined
                ? null
                : all_codes.length == 0
                ? null
                : all_codes.map(item => (
                    <SelectPicker.Item
                      key={item.id}
                      style={{fontSize: widthToDp('3.5%')}}
                      label={item.iso}
                      value={item.phonecode}
                    />
                  ))}
            </SelectPicker>
          </View>
          <TextInput
            value={select_code}
            editable={false}
            style={{width: '10%', color: '#000'}}
          />
          <TextInput
            value={phone_data}
            onChangeText={text => setPhoneData(text)}
            style={{width: '60%', color: '#000'}}
            keyboardType="phone-pad"
            placeholderTextColor="black"
            placeholder="Phone number"
            maxLength={10}
          />
        </View>
        <TouchableOpacity style={styles.continueBtn} onPress={() => get__otp()}>
          <Text style={styles.continueText}>CONTINUE</Text>
        </TouchableOpacity>
      </View>

      {pre_loader && <ActivityIndicator color="red" size={40} />}

      {/* ------------ demo lower part --------- */}
      <View style={styles.orRow}>
        <View style={styles.line} />
        <Text style={styles.orText}>OR</Text>
        <View style={styles.line} />
      </View>
      <TouchableOpacity
        style={styles.mobileBtn}
        onPress={() => navigation.navigate('LoginEmailScreen')}>
        <Ionicons
          name="call-outline"
          size={widthToDp(5)}
          color="#888A8D"
          style={styles.btnIcon}
        />
        <Text style={styles.mobileBtnText}>Log in with Email</Text>
      </TouchableOpacity>
      <View style={styles.bottomRow}>
        <Text style={styles.bottomText}>Don't have an account? </Text>
        <TouchableOpacity onPress={() => navigation.navigate('RegisterScreen')}>
          <Text style={styles.linkText}>Create account.</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  backBtn: {
    position: 'absolute',
    left: widthToDp(4),
    top: heightToDp(8),
    zIndex: 10,
  },
  continueBtn: {
    width: '100%',
    height: heightToDp(7),
    backgroundColor: '#888A8D',
    borderRadius: widthToDp(10),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: heightToDp(6),
  },
  continueText: {
    color: '#fff',
    fontSize: widthToDp(4),
    fontWeight: '500',
  },
  demo__upper_container: {
    marginTop: heightToDp('10%'),
    paddingHorizontal: widthToDp('5%'),
  },
  avatar__style: {
    width: 80,
    height: 80,
    backgroundColor: '#e8e8e8',
    borderWidth: 1,
    borderColor: '#cacaca',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar__icon: {
    fontSize: 32,
    color: '#3C3644',
  },
  input__style1: {
    backgroundColor: 'rgba(196, 196, 196, 0.45)',
    marginTop: heightToDp('2%'),
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: widthToDp('5%'),
    alignSelf: 'center',
    borderRadius: 8,
  },
  upper__txt: {
    fontSize: widthToDp('7%'),
    marginTop: heightToDp('2%'),
    fontFamily: 'Montserrat-SemiBold',
    color: '#000',
  },

  upper__txt1: {
    fontSize: widthToDp('3.5%'),
    color: 'rgba(0, 0, 0, 0.41)',
    fontFamily: 'Montserrat-Regular',
  },

  middle_txt_style: {
    color: '#3C3644',
    fontSize: widthToDp('4%'),
    alignSelf: 'center',
  },
  demo__lower_container: {
    alignSelf: 'center',
    marginTop: heightToDp('5%'),
    width: widthToDp(90),
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: widthToDp(90),
    marginVertical: heightToDp(2),
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#bbb',
  },
  orText: {
    marginHorizontal: widthToDp(2),
    color: '#222',
    fontWeight: 'bold',
    fontSize: widthToDp(4),
  },
  mobileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    width: widthToDp(80),
    height: heightToDp(7.5),
    borderRadius: widthToDp(10),
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#bbb',
    marginBottom: heightToDp(8),
  },
  mobileBtnText: {
    color: '#888A8D',
    fontSize: widthToDp(4.5),
    fontWeight: '500',
    marginLeft: widthToDp(2),
  },
  btnIcon: {
    marginRight: widthToDp(2),
  },
  bottomRow: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: heightToDp(4),
    alignSelf: 'center',
  },
  bottomText: {
    color: '#222',
    fontSize: widthToDp(3.8),
  },
  linkText: {
    color: '#0057FF',
    fontSize: widthToDp(3.8),
    fontWeight: '500',
  },
});

export default LoginMobileScreen;
