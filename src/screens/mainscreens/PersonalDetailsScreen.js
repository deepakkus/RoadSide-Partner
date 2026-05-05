import React, {useState, useContext, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  ActivityIndicator,
  Image,
  Modal,
} from 'react-native';
import {widthToDp, heightToDp} from '../../utils/responsive';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {AuthContext} from '../../components/AuthContext';
import axios from '../../components/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import qs from 'qs';
import {useProfile} from '../../components/ProfileContext';
import ImagePicker from 'react-native-image-crop-picker';
import {useFocusEffect} from '@react-navigation/native';

const PersonalDetailsScreen = ({navigation}) => {
  const {userToken} = useContext(AuthContext);
  const [pre_loader, setPreLoader] = useState(false);
  const [userData, setUserData] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [telephone, setTelephone] = useState('');
  const [email, setEmail] = useState('');
  const [base_info, setBaseInfo] = useState({
    first_name: '',
    last_name: '',
    email: '',
    mobile_number: '',
    profile_picture: null,
  });
  const {refreshProfileData} = useProfile();

  const getProfile = async () => {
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
        
        setBaseInfo(profileResponse.data);
        console.log('profileResponse==', profileResponse.data);
        // if (profileResponse.status === '200') {
        //   console.log('profileResponse.data.data',profileResponse.data);
        //   setProfileData(profileResponse.data.data);
        //   setBaseInfo(profileResponse.data.data);
        // }
      }

      // const userData = await AsyncStorage.getItem('userData');
      // //   console.log(userData);
      // let options = {
      //   method: 'GET',
      //   headers: {Authorization: `Bearer ${JSON.parse(userData)}`},
      //   data: null,
      //   url: 'provider-profile',
      // };
      // const res = await axios(options);
      // setProfileData(res.data);
      // setBaseInfo(res.data);
    } catch (err) {
      console.log('get profile err --- ', err);
    }
  };
  // console.log('profile', profileData);
useFocusEffect(
  React.useCallback(() => {
    refreshProfileData();
    getProfile();
  }, [])
);
  const validateFields = () => {
    if (
      base_info.first_name === '' ||
      base_info.last_name === '' ||
      base_info.email === '' ||
      base_info.mobile_number === '' ||
      base_info.profile_picture == null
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
        first_name: base_info.first_name,
        last_name: base_info.last_name,
        email: base_info.email,
        mobile_number: base_info.mobile_number,
        profile_picture: base_info.profile_picture,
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
      console.log('upload-data'+ JSON.stringify(data))
      const res = await axios(options);
      setPreLoader(false);
      console.log('res-update'+ JSON.stringify(res))
      if (res.data.status === '200') {
        await AsyncStorage.setItem('userData', JSON.stringify(userData));
        // Refresh profile context so drawer updates
        await refreshProfileData();

        Toast.show({
          type: 'success',
          text1: 'Personal details updated successfully!',
          position: 'bottom',
          visibilityTime: 3000,
        });
        // navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: res.data.message,
          position: 'bottom',
          visibilityTime: 3000,
        });
      }
    } catch (err) {
      setPreLoader(false);
      Toast.show({
        type: 'error',
        text1: 'Server problem occurred!',
        position: 'bottom',
        visibilityTime: 3000,
      });
    }
  };

  //STATE MANAGEMENT----

  const [visible, setVisible] = React.useState(false);
  const showModal = () => setVisible(true);
  const hideModal = () => setVisible(false);

  //EDIT PROFILE---

  const takePhotofromCamera = () => {
    ImagePicker.openCamera({
      width: 300,
      height: 150,
      cropping: true,
      includeBase64: true,
    }).then(image => {
      setBaseInfo(prev => ({
        ...prev,
        profile_picture: `data:${image.mime};base64,${image.data}`,
      }));
      hideModal();
    });
  };
  const choosePhotofromLibrary = () => {
    ImagePicker.openPicker({
      width: 300,
      height: 400,
      cropping: true,
      includeBase64: true,
    }).then(image => {
       console.log('received image', image);
      setBaseInfo(prev => ({
        ...prev,
        profile_picture: `data:${image.mime};base64,${image.data}`,
      }));
      hideModal();
    });
  };
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.navigate('SettingsMainScreen')}
          style={styles.backBtn}>
          <Ionicons name="arrow-back" size={widthToDp(7)} color="#222" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Personal details</Text>
      </View>

      {/* Form */}
      <View style={styles.form}>
        <TouchableOpacity
          // eslint-disable-next-line react-native/no-inline-styles
          style={{
            borderWidth: 1,
            backgroundColor: '#f7f7f7',
            width: 120,
            height: 120,
            alignSelf: 'center',
            marginTop: heightToDp('1%'),
            borderRadius: 60,
            overflow: 'hidden',
            marginBottom: 20,
          }}
          onPress={() => {
            showModal();
          }}>
          {base_info.profile_picture === null ? (
            <Image
              source={{
                uri: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png',
              }}
              style={styles.user_icon}
            />
          ) 
          : (
            <Image
              source={{
                uri: base_info.profile_picture,
              }}
              style={styles.user_icon}
            />
          )}
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="First Name"
          placeholderTextColor="#888"
          value={base_info.first_name}
          onChangeText={text =>
            setBaseInfo(prevstate => ({...prevstate, first_name: text}))
          }
        />
        <TextInput
          style={styles.input}
          placeholder="Last Name"
          placeholderTextColor="#888"
          value={base_info.last_name}
          onChangeText={text =>
            setBaseInfo(prevstate => ({...prevstate, last_name: text}))
          }
        />
        <TextInput
          style={styles.input}
          placeholder="Telephone Number"
          placeholderTextColor="#888"
          value= {base_info.mobile_number?.toString() || ''}
          //value={base_info.mobile_number}
          onChangeText={text =>
            setBaseInfo(prevstate => ({...prevstate, mobile_number: text}))
          }
          keyboardType="phone-pad"
          maxLength={10}
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#888"
          value={base_info.email}
          onChangeText={text =>
            setBaseInfo(prevstate => ({...prevstate, email: text}))
          }
          keyboardType="email-address"
        />
      </View>
      {pre_loader && <ActivityIndicator color="red" size={40} />}
      {/* Save Button */}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>SAVE</Text>
      </TouchableOpacity>
      <Modal
        visible={visible}
        transparent={true}
        animationType="slide"
        onRequestClose={hideModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.container__style}>
            {/* Close Button */}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={hideModal}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.imgopt__container}
              onPress={() => takePhotofromCamera()}>
              <Text style={styles.btn__style}>Take photo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.imgopt__container}
              onPress={() => choosePhotofromLibrary()}>
              <Text style={styles.btn__style}>Choose gallery</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  form: {
    marginTop: heightToDp(4),
    alignItems: 'center',
  },
  input: {
    width: widthToDp(88),
    height: heightToDp(7),
    backgroundColor: '#e5e5e5',
    borderRadius: widthToDp(2.5),
    fontSize: widthToDp(4.5),
    color: '#222',
    paddingHorizontal: widthToDp(4),
    marginBottom: heightToDp(2.5),
  },
  saveBtn: {
    marginTop: heightToDp(8),
    alignSelf: 'center',
    width: widthToDp(88),
    height: heightToDp(8),
    backgroundColor: '#888A8D',
    borderRadius: widthToDp(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontSize: widthToDp(5),
    fontWeight: '500',
    letterSpacing: 1,
  },
  user_icon: {
    alignSelf: 'center',
    height: 120,
    width: 120,
    borderRadius: 60,
    borderColor: '#007bff', // optional border color
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container__style: {
    backgroundColor: '#fff',
    width: '90%',
    height: heightToDp('30%'),
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  imgopt__container: {
    backgroundColor: '#000',
    borderColor: '#ecc55b',
    width: widthToDp('70%'),
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    alignSelf: 'center',
    paddingVertical: heightToDp('1%'),
    marginTop: heightToDp('3%'),
  },
  btn__style: {
    fontSize: widthToDp('4%'),
    color: '#fff',
    fontFamily: 'Montserrat-Regular',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#ddd',
    borderRadius: 20,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  closeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default PersonalDetailsScreen;
