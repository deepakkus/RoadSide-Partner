import 'react-native-gesture-handler';
import React, {useState, useEffect, useContext, useCallback} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {createStackNavigator} from '@react-navigation/stack';
import {View, Text, TouchableOpacity, StyleSheet, Image} from 'react-native';
import DriverHomeScreen from '../screens/DriverHomeScreen';
import ProviderBid from '../screens/ProviderBid';
import ProviderArrived from '../screens/ProviderArrived';
import ProviderStart from '../screens/ProviderStart';
import ProviderOTP from '../screens/ProviderOTP';
import WorkProof from '../screens/WorkProof';
import ProviderSignature from '../screens/ProviderSignature';
import WorkSummary from '../screens/WorkSummary';
import ProviderRating from '../screens/ProviderRating';
import CustomDrawer from '../components/CustomDrawer';
import BookingListScreen from '../screens/mainscreens/BookingListScreen';
import SettingsMainScreen from '../screens/mainscreens/SettingsMainScreen';
import PersonalDetailsScreen from '../screens/mainscreens/PersonalDetailsScreen';
import BusinessDetailsScreen from '../screens/mainscreens/BusinessDetailsScreen';
import WelcomeScreen from '../screens/mainscreens/WelcomeScreen';
import BookingDetailsScreen from '../screens/mainscreens/BookingDetailsScreen';
import Legal from '../screens/mainscreens/Legal';
import {AuthContext} from '../components/AuthContext';
import {useFocusEffect} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Invoice from '../screens/mainscreens/Invoice';
import MyWallet from '../screens/mainscreens/MyWallet';
import AddFund from '../screens/mainscreens/AddFund';
import ProviderStatus from '../screens/ProviderStatus';
import userRedirectCheck from '../components/userRedirectCheck';


const Drawer = createDrawerNavigator();
const Stack = createStackNavigator();

const DrawerNavigator = props => {
  const { user } = useContext(AuthContext);
  //const [user, setUser] = useState(null);

  useEffect(
    useCallback(() => {
      getProfile();
    }, []),
  );
  const getProfile = async () => {
    const storedProfile = await AsyncStorage.getItem('profileData');
    console.log('storedProfile==' + JSON.stringify(storedProfile?.first_name));
    const response = JSON.parse(storedProfile);

    const firstName = response.first_name;
    console.log(firstName);
    // if (storedProfile) {
    //    setUser(prev => ({
    //     ...prev,
    //     name:
    //       response.first_name + response.last_name,
    //   }));
    // }
  };

  return (
    <Drawer.Navigator
      drawerContent={props => <CustomDrawer {...props} user={user} />}
      initialRouteName="userRedirectCheck"
      screenOptions={({navigation}) => ({
        headerTitle: '',
        headerShadowVisible: false,
        headerLeft: () => (
          <TouchableOpacity
            onPress={() => navigation.toggleDrawer()}
            style={{
              paddingLeft: 15,
              marginLeft: 10,
              marginTop: 10,
            }}>
            <Image
              source={require('../assets/images/menu.png')}
              style={{width: 24, height: 24}}
            />
          </TouchableOpacity>
        ),
      })}>
      <Drawer.Screen name="Welcome" component={WelcomeScreen} />
      <Drawer.Screen name="DriverHome" component={DriverHomeScreen} />
      <Drawer.Screen name="ProviderBid" component={ProviderBid} />
      <Drawer.Screen name="ProviderArrived" component={ProviderArrived} />
      <Drawer.Screen name="ProviderStart" component={ProviderStart} />
      <Drawer.Screen name="ProviderOTP" component={ProviderOTP} />
      <Drawer.Screen name="WorkProof" component={WorkProof} />
      <Drawer.Screen name="ProviderSignature" component={ProviderSignature} />
      <Drawer.Screen name="WorkSummary" component={WorkSummary} />
      <Drawer.Screen name="ProviderRating" component={ProviderRating} />
      <Drawer.Screen name="BookingListScreen" component={BookingListScreen} />
      <Drawer.Screen name="ProviderStatus" component={ProviderStatus} />
      <Drawer.Screen
        name="BookingDetailsScreen"
        component={BookingDetailsScreen}
      />
      <Drawer.Screen name="SettingsMainScreen" component={SettingsMainScreen} />
      <Drawer.Screen
        name="PersonalDetailsScreen"
        component={PersonalDetailsScreen}
        options={{drawerItemStyle: {height: 0}}}
      />
      <Drawer.Screen
        name="BusinessDetailsScreen"
        component={BusinessDetailsScreen}
        options={{drawerItemStyle: {height: 0}}}
      />
      <Drawer.Screen
        name="Legal"
        component={Legal}
        options={{drawerItemStyle: {height: 0}}}
      />
       <Drawer.Screen
        name="Invoice"
        component={Invoice}
        options={{drawerItemStyle: {height: 0}}}
      />
       <Drawer.Screen
        name="MyWallet"
        component={MyWallet}
        options={{drawerItemStyle: {height: 0}}}
      />
       <Drawer.Screen
        name="AddFund"
        component={AddFund}
        options={{drawerItemStyle: {height: 0}}}
      />
      <Drawer.Screen
        name="userRedirectCheck"
        component={userRedirectCheck}
        options={{drawerItemStyle: {height: 0}}}
      />
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;
