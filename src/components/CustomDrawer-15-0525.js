import React, {useState, useEffect, useCallback, useContext} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Image} from 'react-native';
import {DrawerContentScrollView} from '@react-navigation/drawer';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {widthToDp, heightToDp} from '../utils/responsive';
import {AuthContext} from './AuthContext';
import axios from './axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useFocusEffect} from '@react-navigation/native';
import { UserContext } from './UserContext';

export default function CustomDrawer(props) {
  const navigation = useNavigation();
   const { user } = useContext(UserContext);
  // Example user data, replace with real data as needed

  // const user = {
  //   name: 'Deepak Singh',
  //   rating: 2.5,
  //   balance: 3000,
  // };
  const [profileData, setProfileData] = useState('');
  const {logout} = React.useContext(AuthContext);

  //console.log(JSON.stringify(user.first_name))

  const getProfile = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      const userId = await AsyncStorage.getItem('userId');
      if (!userData || !userId) {
        logout();
        return;
      }

      // First try to get from AsyncStorage
      const storedProfile = await AsyncStorage.getItem('profileData');
      console.log('jstoredProfile' + storedProfile);
      if (storedProfile) {
        setProfileData(JSON.parse(storedProfile));
      }

      // Then fetch fresh data
      let options = {
        method: 'GET',
        headers: {Authorization: `Bearer ${JSON.parse(userData)}`},
        data: null,
        url: 'provider-profile',
      };
      const res = await axios(options);
      setProfileData(res.data);
      await AsyncStorage.setItem('profileData', JSON.stringify(res.data));
    } catch (err) {
      console.log('get profile err --- ', err);
      logout();
    }
  };

  // Add focus listener to refresh profile when drawer is opened
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      getProfile();
    });

    return unsubscribe;
  }, [navigation]);

  // Initial profile fetch
  // useEffect(() => {
  //   getProfile();
  // }, []);

  useFocusEffect(
    useCallback(() => {
      getProfile();
    }, []),
  );

  return (
    <View style={{flex: 1}}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={{flexGrow: 1, paddingBottom: 0}}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          {profileData.profile_picture ? (
            <Image
              source={{uri: profileData.profile_picture}}
              style={styles.avatar}
            />
          ) : (
            <Image
              source={require('../assets/images/avatar.jpg')}
              style={styles.avatar}
            />
          )}

          <View style={{marginLeft: widthToDp(3)}}>
            <Text style={styles.name}>
             {user?.first_name ? user.first_name : profileData.first_name} { user?.last_name ? user.last_name : profileData.last_name}
            </Text>
            <Text style={styles.profileText}>View Profile</Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: heightToDp(0.5),
              }}>
              {/* Star rating */}
              {[1, 2, 3, 4, 5].map(i => (
                <FontAwesome
                  key={i}
                  name="star"
                  size={widthToDp(4)}
                  color={
                    i <= Math.floor(profileData.rating) ? '#FFD600' : '#bbb'
                  }
                  style={{marginRight: widthToDp(0.5)}}
                />
              ))}
              <Text style={styles.ratingText}>({profileData.rating})</Text>
            </View>
          </View>
        </View>
        <View style={styles.divider} />
        {/* Menu Section */}
        <View style={styles.menuSection}>
          <DrawerItem
            icon="credit-card"
            label={`Wallet   (₹ ${profileData.wallet})`}
            subLabel="Check Your Wallet Balance"
            onPress={() => {}}
          />
          <DrawerItem
            icon="access-time"
            label="Bookings"
            subLabel="Check Your Current Booking"
            onPress={() => props.navigation.navigate('BookingListScreen')}
          />
          <DrawerItem
            icon="settings"
            label="Settings"
            subLabel="Check Your Current Settings"
            onPress={() => props.navigation.navigate('SettingsMainScreen')}
          />
          <DrawerItem
            icon="place"
            label="Set location"
            subLabel="Set Your Location"
            onPress={() => {}}
          />
          <DrawerItem
            icon="info"
            label="Legal"
            subLabel="Check Legal Information"
            onPress={() => {}}
          />
          {/* <DrawerItem
            icon="star-border"
            label="Review"
            subLabel="Check Your Review List"
            onPress={() => {}}
          /> */}
        </View>

        <TouchableOpacity style={styles.deleteBtn} onPress={() => {}}>
          <Text style={styles.deleteText}>Delete Account</Text>
        </TouchableOpacity>
      </DrawerContentScrollView>
      {/* Sign Out Button */}
      <View style={styles.signOutContainer}>
        <TouchableOpacity style={styles.signOutBtn} onPress={() => logout()}>
          <Text style={styles.signOutText}>Sign out</Text>
          <MaterialIcons name="logout" size={widthToDp(6)} color="#222" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function DrawerItem({icon, label, subLabel, onPress}) {
  let IconComponent = MaterialIcons;
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <IconComponent
        name={icon}
        size={widthToDp(6)}
        color="#5a646e"
        style={{marginRight: widthToDp(3)}}
      />
      <View>
        <Text style={styles.menuLabel}>{label}</Text>
        {subLabel ? <Text style={styles.menuSubLabel}>{subLabel}</Text> : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: heightToDp(5),
    paddingBottom: heightToDp(2),
    paddingHorizontal: widthToDp(6),
  },
  avatar: {
    width: widthToDp(14),
    height: widthToDp(14),
    borderRadius: widthToDp(7),
    backgroundColor: '#e0e0e0',
  },
  name: {
    fontSize: widthToDp(4.5),
    fontWeight: 'bold',
    color: '#222',
  },
  profileText: {
    fontSize: widthToDp(3.2),
    color: '#aaa',
    marginTop: heightToDp(0.5),
  },
  ratingText: {
    fontSize: widthToDp(3.2),
    color: '#222',
    marginLeft: widthToDp(1),
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: heightToDp(2),
    marginHorizontal: widthToDp(6),
  },
  menuSection: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: heightToDp(2.2),
    paddingHorizontal: widthToDp(6),
  },
  menuLabel: {
    fontSize: widthToDp(4),
    color: '#222',
    fontWeight: '500',
  },
  menuSubLabel: {
    fontSize: widthToDp(3.2),
    color: '#aaa',
    marginTop: heightToDp(0.5),
  },
  signOutContainer: {
    borderTopWidth: 1,
    borderColor: '#eee',
    paddingVertical: heightToDp(2.5),
    paddingHorizontal: widthToDp(6),
    backgroundColor: '#fff',
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  signOutText: {
    color: '#222',
    fontSize: widthToDp(4.2),
    fontWeight: 'bold',
  },
  deleteBtn: {
    marginTop: 'auto',
    marginBottom: heightToDp(4),
    alignItems: 'flex-start',
    paddingHorizontal: widthToDp(6),
    // paddingVertical: heightToDp(2.2),
  },
  deleteText: {
    color: 'red',
    fontSize: widthToDp(5),
    fontWeight: 'bold',
  },
});
