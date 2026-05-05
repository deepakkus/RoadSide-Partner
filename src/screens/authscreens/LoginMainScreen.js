import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Image } from 'react-native';
import { widthToDp, heightToDp } from '../../utils/responsive';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { useRoute } from '@react-navigation/native';

const LoginMainScreen = ({ navigation }) => {
    const route = useRoute();
    console.log(route)

  useEffect(() => {
    if (route.params?.showToast) {
      Toast.show({
          type: 'success',
          text1: 'Deleted Account',
          text2: 'Your Account Deleted successfully',
          position: 'bottom',
          visibilityTime: 3000,
        });
    }
  }, [route.params?.showToast]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Back Arrow */}
      {/* <TouchableOpacity onPress={() => navigation.navigate('LoginMainScreen')} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={widthToDp(7)} color="#222" />
      </TouchableOpacity> */}
      {/* Avatar */}
      <View style={styles.avatarContainer}>
        <Ionicons name="person-circle-outline" size={widthToDp(22)} color="#bbb" />
      </View>
      <Text style={styles.title}>Login Details</Text>
      {/* Buttons */}
      <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('LoginMobileScreen')}>
        <Ionicons name="call-outline" size={widthToDp(6)} color="#fff" style={styles.btnIcon} />
        <Text style={styles.primaryBtnText}>Sign in with Mobile</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('LoginEmailScreen')}>
        <Ionicons name="mail-outline" size={widthToDp(6)} color="#888A8D" style={styles.btnIcon} />
        <Text style={styles.secondaryBtnText}>Sign in with Email</Text>
      </TouchableOpacity>
      {/* Create Account Link */}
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
    top: heightToDp(3),
    zIndex: 10,
  },
  avatarContainer: {
    marginTop: heightToDp(10),
    marginBottom: heightToDp(2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: widthToDp(6),
    fontWeight: '500',
    color: '#222',
    marginBottom: heightToDp(5),
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#888A8D',
    width: widthToDp(80),
    height: heightToDp(7.5),
    borderRadius: widthToDp(10),
    justifyContent: 'center',
    marginBottom: heightToDp(2.5),
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: widthToDp(4.5),
    fontWeight: '500',
    marginLeft: widthToDp(2),
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    width: widthToDp(80),
    height: heightToDp(7.5),
    borderRadius: widthToDp(10),
    justifyContent: 'center',
    marginBottom: heightToDp(8),
  },
  secondaryBtnText: {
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

export default LoginMainScreen; 