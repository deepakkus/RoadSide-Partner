import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Platform,
  Linking,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import axios from '../components/axios';
import qs from 'qs'; 
import Toast from 'react-native-toast-message';
import { useProfile } from '../components/ProfileContext';
import {widthToDp, heightToDp} from '../utils/responsive';
const { width } = Dimensions.get('window');

const MessageProvider = ({navigation, route, onBack}) => {
  const {
    bookingId,
    firstName,
    lastName,
    address,
    distance,
    price,
    s_latitude,
    s_longitude,
    status,
  } = route.params;

  const [message, setMessage] = useState('');
  const [preLoader, setPreLoader] = useState(false);
  const [userData, setUserData] = useState(null);
  const providerId = route.params.providerId;
  //const bookingId = route.params.bookingId;
  const {profileData, refreshProfileData, appSettings} = useProfile();  
  const isCompletedRef = useRef(false);
  const intervalRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const scrollViewRef = useRef(null);
  // useEffect(() => {
  //   getUserData();
  //   getMessages();
    
  //   intervalRef.current = setInterval(() => {
  //     if (!isCompletedRef.current) {
  //       getMessages();
  //     }
  //   }, 10000);

  //   return () => {
  //     if (intervalRef.current) {
  //       clearInterval(intervalRef.current);
  //     }
  //   };
  // }, []);
  useEffect(() => {
  console.log('👤 Profile Data:', profileData);
}, [profileData]);


 useEffect(() => {
  if (!profileData?.id) return;

  const init = async () => {
    const user = await getUserData(); // ✅ fetch & wait
    console.log(JSON.stringify(user))
    if (user?.id && profileData?.id) {
      getMessages(user.id, profileData.id); // ✅ pass both
    }

    intervalRef.current = setInterval(() => {
      if (!isCompletedRef.current && user?.id && profileData?.id) {
        getMessages(user.id, profileData.id);
      }
    }, 10000);
  };

  init();

  return () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };
}, [profileData]);


  useEffect(() => {
    if (!preLoader && scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({animated: true});
    }
  }, [messages, preLoader]);

  const getUserData = async () => {
  try {
    setPreLoader(true);
    const options = {
      method: 'GET',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      url: 'get-user-details?booking_id=' + bookingId,
    };
    const res = await axios(options);
    console.log('🔍 Full getUserData response:', JSON.stringify(res.data));

    // Fix: Use `res.data.status` instead of `res.status`
    if (res.data?.status === '200' && res.data?.data?.id) {
      setUserData(res.data.data);
      return res.data.data; // ✅
    } else {
      Toast.show({
        type: 'error',
        text1: res.data?.message || 'User data not found',
        position: 'bottom',
      });
      return null;
    }
  } catch (err) {
    console.log('❌ getUserData error ---- ', err);
    return null;
  } finally {
    setPreLoader(false);
  }
};

  const getMessages = async (toId, fromId, ) => {
  try {
    setPreLoader(true);
    console.log('getMessages666', fromId, toId);
    const options = {
      method: 'GET',
      headers: {'content-type': 'application/x-www-form-urlencoded'},
      url: `get-messages?to_id=${toId}&from_id=${fromId}&booking_id=${bookingId}`,
    };
    const res = await axios(options);
    const allConversations = res.data?.data;
    console.log('allConversations--' + JSON.stringify(allConversations));

    const matchedConversation = allConversations.find(conv =>
      (conv.from_id === fromId && conv.to_id === toId) ||
      (conv.from_id === toId && conv.to_id === fromId)
    );

    if (matchedConversation) {
      setMessages(matchedConversation.body);
    } else {
      setMessages([]);
    }
  } catch (err) {
    console.log('getMessages error ---- ', err);
  } finally {
    setPreLoader(false);
  }
};


  const handleSend = async () => {
    if (message.trim()) {
      let data = {
        from_id: profileData?.id,
        to_id: userData?.id,
        booking_id: bookingId,
        body: message,
      };
      const options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        url: 'send-messages',
        data: (data),
      };
      console.log('handleSend options---- ', options);
      const res =  await axios(options);
      console.log('handleSend res---- ', (res));
      console.log('handleSend res.status---- ', res.data);
      if(res.status == '200'){
        setMessage('');
        getMessages();
      }
    }
  };
  const handleBack = () => {
    if (onBack) {
      onBack();
    }
  };
  return (
    <View style={styles.container}>
      
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarRow}>
          <TouchableOpacity 
            onPress={handleBack}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#222" />
          </TouchableOpacity>
          <Text style={styles.driverLabel}>Chat with :</Text>
          <Text style={styles.driverName}>{userData?.first_name}</Text>
          <TouchableOpacity style={styles.callButton} 
          onPress={() => {
            Linking.openURL(`tel:+${userData?.country_code}${userData?.mobile_number}`);
          }}>
            <Ionicons name="call" size={24} color="green" />
          </TouchableOpacity>
          {/* <Text style={styles.otpLabel}>OTP</Text>
          <Text style={styles.otpValue}>{bookingId}</Text> */}
        </View>
      </View>
      {/* Main chat area anchored to bottom */}
      <View style={{flex: 1, justifyContent: 'flex-end'}}>
        <View style={styles.messageArea}>
          <ScrollView 
            contentContainerStyle={{ flexGrow: 1 }} 
            ref={scrollViewRef} 
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => {
              if (!preLoader && messages.length > 0 && scrollViewRef.current) {
                scrollViewRef.current.scrollToEnd({ animated: true });
              }
            }}
          >
            {preLoader ? (
              <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 150}}>
                <ActivityIndicator size="large" color="#1976D2" />
              </View>
            ) : messages.length === 0 ? (
              <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: 150}}>
                <Text style={{color: '#888', fontSize: 16, textAlign: 'center', fontWeight: 'bold'}}>
                  No messages yet, start a conversation with <Text style={{fontWeight: 'bold', color: '#1976D2'}}>{userData?.first_name || 'user'}</Text>.
                </Text>
              </View>
            ) : (
              messages.map((msg, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.messageRow,
                    msg.from_id == profileData?.id ? styles.rightRow : styles.leftRow,
                  ]}
                >
                  {msg.from_id == userData?.id && (
                    <View style={styles.avatarCircle}>
                      <Text style={{ fontSize: 18 }}>{userData?.first_name.charAt(0)}a</Text>
                    </View>
                  )}
                  <View
                    style={[
                      styles.bubble,
                      msg.from_id == profileData?.id ? styles.customerBubble : styles.chatbotBubble,
                    ]}
                  >
                    <Text
                      style={{
                        color: msg.from_id == profileData?.id ? '#fff' : '#222',
                        fontSize: 16,
                      }}
                    >
                      {msg.body}
                    </Text>
                  </View>
                  {msg.from_id == profileData?.id && (
                    <View style={styles.avatarCircle}>
                      <Text style={{ fontSize: 18 }}>{profileData?.first_name.charAt(0)}</Text>
                    </View>
                  )}
                </View>
              ))
            )}
          </ScrollView>
        </View>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder={`Message ${userData?.first_name?.split(' ')[0] || ''}...`}
            value={message}
            onChangeText={setMessage}
            onSubmitEditing={handleSend}
            returnKeyType="send"
          />
          <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
            <Ionicons name="arrow-forward" size={24} color="#888" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'flex-end',
  },
  topBar: {
    flexDirection: 'column',
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    //marginBottom: 4,
  },
  backButton: {
    padding: widthToDp(2),
  },
  driverLabel: {
    fontSize: 15,
    color: '#222',
    fontWeight: '400',
    marginRight: 2,
  },
  driverName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    marginRight: 8,
  },
  callButton: {
    backgroundColor: '#E8F5E9',
    borderRadius: 20,
    padding: 6,
    marginLeft: 'auto',
  },
  otpLabel: {
    fontSize: 15,
    color: '#222',
    marginLeft: 2,
    marginRight: 2,
    fontWeight: '400',
  },
  otpValue: {
    fontWeight: 'bold',
    fontSize: 15,
    color: '#222',
    marginRight: 8,
  },
  messageArea: {
    flex: 1,
    backgroundColor: '#F7F7F7',
    padding: 10,
    maxHeight: 350,
    minHeight: 200,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginVertical: 6,
    paddingHorizontal: 10,
  },
  leftRow: {
    justifyContent: 'flex-start',
  },
  rightRow: {
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
  },
  bubble: {
    maxWidth: width * 0.7,
    padding: 12,
    borderRadius: 18,
    marginHorizontal: 6,
  },
  customerBubble: {
    backgroundColor: '#1976D2',
    borderTopRightRadius: 4,
  },
  chatbotBubble: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#eee',
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFD23F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 8,
  },
  sendButton: {
    padding: 6,
  },
});

export default MessageProvider; 