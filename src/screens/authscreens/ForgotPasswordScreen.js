import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, TextInput , ActivityIndicator} from 'react-native';
import { widthToDp, heightToDp } from '../../utils/responsive';
import Ionicons from 'react-native-vector-icons/Ionicons';

import Toast from 'react-native-toast-message';
import axios from '../../components/axios';
import qs from 'qs';
//const baseUrl = 'https://towneeds.com/towneeds/provider/forgot-password';
const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [pre_loader, setPreLoader] = useState(false);

  const validateFields = () => {
    if (email === '') {
      Toast.show({
        type: 'error',
        text1: 'Please enter your email!',
        position: 'bottom',
      });
      return false;
    }
    return true;
  };
  const handleForgotPassword = async () => {
    if (!validateFields()) return;


    setPreLoader(true);
    try {
      const data = {
        email: email
      };
      const options = {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        data: qs.stringify(data),
        url: 'forgot-password',
      };
      console.log(options);
      // const res = await axios.post(`${baseUrl}`, {
      //   email: email
      // })
      const res = await axios(options);
      console.log('res+='+ JSON.stringify(res));
      setPreLoader(false);

      if (res.status === '200') {
        Toast.show({
          type: 'success',
          text1: 'Mail sent successfully',
          position: 'bottom',
          visibilityTime: 3000,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: res?.data.message,
          position: 'bottom',
          visibilityTime: 3000,
        });
      }
    } catch (err) {
      console.log(err);
      setPreLoader(false);
      Toast.show({
        type: 'error',
        text1: 'Server problem occurred!',
        position: 'bottom',
        visibilityTime: 3000,
      });
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      {/* Back Arrow */}
      <TouchableOpacity onPress={() => navigation.navigate('LoginMainScreen')} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={widthToDp(7)} color="#222" />
      </TouchableOpacity>
      {/* Top Tabs */}
      <View style={styles.tabsRow}>
        {/* <Text style={styles.tabTextActive}>{'< Log in'}</Text> */}
        <Text style={styles.tabText}>Password Reset</Text>
      </View>
      <Text style={styles.title}>Forgot Password ?</Text>
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email Id"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
        />
        {pre_loader && <ActivityIndicator color="red" size={40} />}
        <TouchableOpacity onPress={handleForgotPassword} style={styles.continueBtn}>
          <Text style={styles.continueText}>CONTINUE</Text>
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
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: widthToDp(90),
    marginTop: heightToDp(8),
    marginBottom: heightToDp(4),
    borderBottomWidth: 1,
    borderBottomColor: '#bbb',
  },
  tabTextActive: {
    color: '#222',
    fontWeight: '500',
    fontSize: widthToDp(4),
    marginRight: widthToDp(4),
    paddingBottom: heightToDp(1),
    borderBottomWidth: 2,
    borderBottomColor: '#222',
  },
  tabText: {
    color: '#888A8D',
    fontWeight: '500',
    fontSize: widthToDp(4),
    paddingBottom: heightToDp(1),
  },
  title: {
    fontSize: widthToDp(6),
    fontWeight: 'bold',
    color: '#888A8D',
    marginTop: heightToDp(4),
    marginBottom: heightToDp(5),
    alignSelf: 'center',
  },
  form: {
    width: widthToDp(90),
    alignItems: 'center',
  },
  input: {
    width: '100%',
    height: heightToDp(7),
    backgroundColor: '#e5e5e5',
    borderRadius: widthToDp(2.5),
    fontSize: widthToDp(3.5),
    color: '#222',
    paddingHorizontal: widthToDp(4),
    marginBottom: heightToDp(2.5),
  },
  continueBtn: {
    width: '100%',
    height: heightToDp(7),
    backgroundColor: '#888A8D',
    borderRadius: widthToDp(10),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: heightToDp(2),
  },
  continueText: {
    color: '#fff',
    fontSize: widthToDp(4),
    fontWeight: '500',
  },
}); 

export default ForgotPasswordScreen; 