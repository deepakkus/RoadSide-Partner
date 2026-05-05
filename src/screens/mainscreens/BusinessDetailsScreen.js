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
} from 'react-native';
import {AuthContext} from '../../components/AuthContext';
import Toast from 'react-native-toast-message';
import axios from '../../components/axios';
import qs from 'qs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Picker} from '@react-native-picker/picker';
import Ionicons from 'react-native-vector-icons/Ionicons';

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

const BusinessDetailsScreen = ({navigation}) => {
  const {userToken} = useContext(AuthContext);
  const [pre_loader, setPreLoader] = useState(false);
  const [userData, setUserData] = useState(null);
  // const [servicesData, setServicesData] = useState({
  //   business_types: [],
  //   service_types: []
  // });
  const [servicesData, setServicesData] = useState({
    business_types: [],
  });

  const [subServices, setSubServices] = useState([]); // ⬅️ Sub-service list

  const [profileData, setProfileData] = useState(null);

  const [base_info, setBaseInfo] = useState({
    business_name: '',
    incorporation_no: '',
    business_address: '',
    business_type: '',
    service_type: '',
  });

  useEffect(() => {
    loadUserData();
    loadServicesData();
  }, []);

  const loadServicesData = async () => {
    try {
      let options = {
        method: 'GET',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        url: 'get-service',
      };
      const response = await axios(options);
      if (response.data.status === '200') {
        console.log('deep--' + JSON.stringify(response.data.data));
        setServicesData({
          business_types: response.data.data || [],
          service_types: response.data.data || [],
        });
        // setServicesData(response.data.data);
      }
    } catch (error) {
      console.error('Error loading services data:', error);
    }
  };

  const loadSubServices = async id => {
    try {
      let options = {
        method: 'GET',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        url: 'get-sub-service?id=' + `${id}`,
      };
      const response = await axios(options);
      console.log('sub==' + JSON.stringify(response));
      if (response.data.status === '200') {
        setSubServices(response.data.data || []);
      } else {
        setSubServices([]); // Clear if nothing found
      }
    } catch (error) {
      console.error('Error loading sub-services:', error);
      setSubServices([]); // Fallback on error
    }
  };

  const loadUserData = async () => {
    try {
      const storedData = await AsyncStorage.getItem('userData');
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        setUserData(parsedData);
        // Load profile data
        const profileResponse = await axios.get('provider-profile', {
          headers: {
            Authorization: `Bearer ${parsedData}`,
          },
        });
        setProfileData(profileResponse.data);
        setBaseInfo(profileResponse.data);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const validateFields = () => {
    if (
      base_info.business_name === '' ||
      base_info.incorporation_no === '' ||
      base_info.business_address === '' ||
      base_info.business_type === '' ||
      base_info.service_type === ''
    ) {
      Toast.show({
        type: 'error',
        text1: 'All fields are required!',
        position: 'bottom',
        visibilityTime: 3000,
      });
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateFields()) return;

    setPreLoader(true);
    try {
      const data = {
        business_name: base_info.business_name,
        incorporation_no: base_info.incorporation_no,
        business_address: base_info.business_address,
        business_type: base_info.business_type,
        service_type: base_info.service_type,
      };

      const options = {
        method: 'POST',
        headers: {
          'content-type': 'application/x-www-form-urlencoded',
          Authorization: `Bearer ${userData}`,
        },
        data: qs.stringify(data),
        url: 'update-provider',
      };

      const res = await axios(options);
      console.log('res-business'+ JSON.stringify(res))
      setPreLoader(false);

      if (res.data.status === '200') {
        Toast.show({
          type: 'success',
          text1: 'Business details updated successfully!',
          position: 'bottom',
          visibilityTime: 3000,
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: res.data.message,
          position: 'bottom',
          visibilityTime: 3000,
        });
      }
    } catch (err) {
      console.log('Update error:', err);
      setPreLoader(false);
      Toast.show({
        type: 'error',
        text1: 'Server problem occurred!',
        position: 'bottom',
        visibilityTime: 3000,
      });
    }
  };
  //console.log('servicesData',servicesData);
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('SettingsMainScreen')}
          style={styles.backBtn}>
          <Ionicons name="arrow-back" size={widthToDp(7)} color="#222" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Business details</Text>
      </View>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <ScrollView contentContainerStyle={{paddingBottom: heightToDp('1%')}}>
        <View style={styles.middle__container}>
          <View style={styles.middle__text__container}>
            <TextInput
              value={base_info.business_name}
              onChangeText={text =>
                setBaseInfo(prevstate => ({...prevstate, business_name: text}))
              }
              placeholder="Business Name"
              style={styles.middle__text__style}
            />
            <TextInput
              value={base_info.incorporation_no}
              onChangeText={text =>
                setBaseInfo(prevstate => ({
                  ...prevstate,
                  incorporation_no: text,
                }))
              }
              placeholder="incorporation no."
              style={styles.middle__text__style}
            />
            <TextInput
              value={base_info.business_address}
              onChangeText={text =>
                setBaseInfo(prevstate => ({
                  ...prevstate,
                  business_address: text,
                }))
              }
              placeholder="Business Address"
              style={styles.middle__text__style}
            />

            <View style={styles.pickerContainer}>
              {servicesData == undefined ? (
                <Text>No Services Found!</Text>
              ) : (
                <Picker
                  selectedValue={base_info.business_type}
                  onValueChange={async value => {
                    setBaseInfo(prev => ({...prev, business_type: value}));
                    await loadSubServices(value); // ⬅️ Load sub-services for selected ID
                  }}
                  style={styles.picker}>
                  <Picker.Item label="Select Business Type" value="" />
                  {servicesData?.business_types?.map((type, index) => (
                    <Picker.Item
                      key={index}
                      label={type.title}
                      value={type.id}
                    />
                  ))}
                </Picker>
              )}
            </View>

            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={base_info.service_type}
                onValueChange={value =>
                  setBaseInfo(prevstate => ({
                    ...prevstate,
                    service_type: value,
                  }))
                }
                style={styles.picker}>
                <Picker.Item label="Select Service Type" value="" />
                {subServices.map((type, index) => (
                  <Picker.Item key={index} label={type.title} value={type.id} />
                ))}
              </Picker>
            </View>
          </View>
        </View>

        {pre_loader && <ActivityIndicator color="red" size={40} />}

        <View style={styles.lower__Container}>
          <TouchableOpacity
            onPress={handleSave}
            style={styles.lower__txt__container}>
            <Text style={styles.lower__txt__style}>Save</Text>
          </TouchableOpacity>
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
  main__container: {
    backgroundColor: '#ffff',
    flex: 1,
  },
  upper__container: {
    marginTop: heightToDp('15%'),
  },
  upper__text: {
    fontSize: widthToDp('7%'),
    alignSelf: 'center',
    color: '#000000B2',
    fontFamily: 'Montserrat-SemiBold',
  },
  middle__container: {
    paddingHorizontal: widthToDp('7%'),
    //marginTop: heightToDp('5%'),
  },
  middle__text__style: {
    backgroundColor: '#C4C4C473',
    paddingHorizontal: widthToDp('5%'),
    marginTop: heightToDp('3%'),
    borderRadius: 8,
    height: 48,
    fontSize: widthToDp(4.5),
  },
  pickerContainer: {
    backgroundColor: '#C4C4C473',
    marginTop: heightToDp('3%'),
    borderRadius: 8,
    height: 48,
    justifyContent: 'center',
    fontSize: widthToDp(4.5),
  },
  picker: {
    height: 48,
    width: '100%',
    fontSize: widthToDp(4.5),
  },
  lower__txt__container: {
    borderRadius: 30,
    backgroundColor: '#000000',
    alignSelf: 'center',
    width: widthToDp('90%'),
    alignItems: 'center',
    paddingHorizontal: widthToDp('1.7%'),
    height: 48,
    justifyContent: 'center',
    marginTop: 20,
  },
  lower__Container: {
    color: '#FFFFFF',
    marginTop: heightToDp('0.5%'),
  },
  lower__txt__style: {
    color: '#FFFFFF',
    fontSize: widthToDp('4.5%'),
    fontFamily: 'Montserrat-Regular',
  },
});

export default BusinessDetailsScreen;
