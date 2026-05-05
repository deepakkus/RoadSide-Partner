import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  PixelRatio,
  Platform,
  StatusBar,
  ActivityIndicator,
  ScrollView,
  SafeAreaView
} from 'react-native';

import Ficon from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';

import McIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../../components/axios';
import MIcon from 'react-native-vector-icons/MaterialIcons';
import {useNavigation} from '@react-navigation/core';
import {Item} from 'react-native-paper/lib/typescript/components/List/List';
import {Title} from 'react-native-paper';

// dimension

const {width, height} = Dimensions.get('window');

const widthToDp = number => {
  let givenWidth = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((width * givenWidth) / 100);
};

const heightToDp = number => {
  let givenheight = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((height * givenheight) / 100);
};

const TransactionHistory = () => {
  const navigation = useNavigation();
  // state management.

  const [transactionData, setTransactionData] = useState([]);
  const [Pre_loader, setPre_loader] = useState(false);

  console.log('trans --- ', transactionData);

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

      getWalletHistory(res.data.id);
    } catch (err) {
      console.log('get profile err --- ', err);
    }
  };

  // ----- get profile --

  const getWalletHistory = async uId => {
    setPre_loader(true);
    try {
      const res = await axios.get('walletHistory', {
        params: {
          id: uId,
        },
      });
      setTransactionData(res.data.data);
      setPre_loader(false);
    } catch (err) {
      setPre_loader(false);
      console.log('get trans -- err ', err);
    }
  };

  // time format func ---

  const timeFormat = (date = new Date()) => {
    let dateFormate = new Date(date);

    let hours = dateFormate.getHours();
    let min = dateFormate.getMinutes();

    let result = `${hours < 10 ? `0${hours}` : hours}:${
      min < 10 ? `0${min}` : min
    }`;
    return result;
  };

  React.useEffect(() => {
    getProfile();
  }, []);
  return (
    <SafeAreaView style={styles.main__container}>
      <StatusBar backgroundColor="#fff" barStyle="light-content" />
      <View style={styles.header__container}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign name="arrowleft" style={styles.header__icon} />
        </TouchableOpacity>
        <View>
          <Text style={styles.header__title}>Transaction History</Text>
        </View>
        <View></View>
      </View>
      <ScrollView
        contentContainerStyle={{paddingBottom: heightToDp('10%')}}
        showsVerticalScrollIndicator={false}>
        <View style={styles.bookinglist}>
        {Pre_loader && <ActivityIndicator color='red' size={40}/>}
          {transactionData.length == 0 ? (
            <Text
              style={{
                fontSize: widthToDp('6%'),
                fontFamily: 'Poppins-SemiBold',
                textTransform: 'capitalize',
                alignSelf: 'center',
                marginTop: heightToDp('5%'),
              }}>
              No Transaction found
            </Text>
          ) : (
            transactionData.map(item => (
              <View key={item.id} style={styles.history__status}>
                <View style={styles.history__container}>
                  <View style={styles.historydetail__container}>
                    <TouchableOpacity
                      style={styles.icon__container}></TouchableOpacity>
                    <View style={styles.text__container}>
                      <Text style={styles.tittle__txt}>
                        {item.amount} Credit in wallet
                      </Text>
                      <Text style={styles.des__txt}>via {item.via}</Text>
                    </View>
                  </View>
                  <View style={styles.status__container}>
                    <Text style={styles.status__txt}>
                      Date : 25/02/2022{'\n'}
                      <Text>Time : 16:26 PM</Text>
                    </Text>
                  </View>
                </View>

                <View
                  style={{height: 1, width: '100%', backgroundColor: '#000'}}
                />
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TransactionHistory;

const styles = StyleSheet.create({
  main__container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  header__container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: widthToDp('5%'),
    
            paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, 
            height:Platform.OS === 'android' ? 50+StatusBar.currentHeight : 50, 
    backgroundColor: '#AFAFAF',
    elevation: 5,
    marginBottom: 15,
  },
  header__icon: {
    fontSize: widthToDp('7%'),
    color: '#000',
  },
  header__title: {
    fontSize: widthToDp('5%'),
    textTransform: 'capitalize',
    fontFamily: 'Poppins-SemiBold',
    marginLeft: widthToDp('5%'),
    color: '#000',
  },
  history__status: {
    paddingHorizontal: widthToDp('5%'),
    paddingVertical: heightToDp('1%'),
    width: '100%',
    alignSelf: 'center',
  },
  history__container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: heightToDp('0.5%'),
    paddingBottom: 15,
    marginHorizontal: 10,
  },
  historydetail__container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '58%',
    justifyContent: 'space-between',
  },
  icon__container: {
    backgroundColor: 'grey',

    borderRadius: 25,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tittle__txt: {
    fontSize: widthToDp('3.5%'),
    fontFamily: 'Poppins-Regular',
    color: '#000',
  },
  des__txt: {
    fontSize: widthToDp('3%'),
    color: 'grey',
    fontFamily: 'Poppins-Light',
    marginTop: -5,
  },

  icon__style: {
    fontSize: widthToDp('5%'),
  },
  transicon__style: {
    fontSize: widthToDp('5%'),
    fontWeight: 'bold',
    color: '#fff',
  },
  status__container: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  status__txt: {
    fontSize: widthToDp('3.1%'),
    color: 'grey',
    fontFamily: 'Poppins-Light',
    lineHeight: 13,
  },
  banktrantxt__style: {
    color: '#000',
  },

  text__container: {
    width: 130,
    alignItems: 'flex-end',
  },
});
