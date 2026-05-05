import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import {DrawerContentScrollView} from '@react-navigation/drawer';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {widthToDp, heightToDp} from '../utils/responsive';
import {AuthContext} from './AuthContext';
import {useProfile} from './ProfileContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../components/axios';
import Toast from 'react-native-toast-message';
import qs from 'qs';
import {useDrawerStatus} from '@react-navigation/drawer';

export default function CustomDrawer(props) {
  const navigation = useNavigation();
  const {profileData, refreshProfileData, appSettings, fetchAppSettings} = useProfile();

  const {logout} = React.useContext(AuthContext);

  //Add focus listener to refresh profile when drawer is opened

  const isDrawerOpen = useDrawerStatus();

  useEffect(() => {
    if (isDrawerOpen === 'open') {
      refreshProfileData();
    }
  }, [isDrawerOpen]);

    useEffect(() => {
      fetchAppSettings(); // Call once
    }, []);
  
    useEffect(() => {
      console.log(
        'appSettings in CustomDrawer=:' +
          JSON.stringify(appSettings?.currency_symbol),
      );
    }, [appSettings]);

  const showAlert = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // Call your delete API here, then show success message
            deleteAccount();
          },
        },
      ],
      {cancelable: false},
    );
  };

  const deleteAccount = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        throw new Error('User ID not available');
      }

      let data = {
        provider_id: userId,
      };
      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'delete-provider',
      };
      console.log(data);
      const response = await axios(options);

      console.log(JSON.stringify(response.data.status));
      if (response.data && response.data.status === 200) {
        await logout();
      } else {
        console.log('Error deleting account:');
      }
    } catch (error) {
      console.error('Error deleting...:', error);
    }
  };

  return (
    <View style={{flex: 1}}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={{flexGrow: 1, paddingBottom: 0}}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          {profileData?.profile_picture ? (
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
              {profileData?.first_name} {profileData?.last_name}
            </Text>
            <Text style={styles.profileText} onPress={() => navigation.navigate('PersonalDetailsScreen')}>View Profile</Text> 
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
                    i <= Math.floor(profileData?.rating || 0)
                      ? '#FFD600'
                      : '#bbb'
                  }
                  style={{marginRight: widthToDp(0.5)}}
                />
              ))}
              <Text style={styles.ratingText}>
                ({profileData?.rating || 0})
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.divider} />
        {/* Menu Section */}
        <View style={styles.menuSection}>
          <DrawerItem
            icon="credit-card"
            label={`Wallet   (${appSettings?.currency_symbol} ${profileData?.wallet || 0})`}
            subLabel="Check Your Wallet Balance"
            onPress={() => props.navigation.navigate('MyWallet')}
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
            onPress={() => props.navigation.navigate('Legal')}
          />
          {/* <DrawerItem
            icon="star-border"
            label="Review"
            subLabel="Check Your Review List"
            onPress={() => {}}
          /> */}
        </View>

        <TouchableOpacity style={styles.deleteBtn} onPress={() => showAlert()}>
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
