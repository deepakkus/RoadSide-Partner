import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
} from 'react-native';
import {widthToDp, heightToDp} from '../../utils/responsive';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {AuthContext} from '../../components/AuthContext';
import axios from '../../components/axios';
import qs from 'qs';
import Toast from 'react-native-toast-message';
import {useNavigation} from '@react-navigation/native';

const LoginEmailScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [initializing, setInitializing] = useState(true);

  const navigation = useNavigation();

  const {login} = React.useContext(AuthContext);
  const [pre_loader, setPreLoader] = useState(false);
  const [login__data, setLoginData] = useState({
    email: '',
    password: '',
    fcmToken: '',
  });
  const login__func = async () => {
    console.log('login__func');
    try {
      if (login__data.email == '' || login__data.password == '') {
        Toast.show({
          type: 'error',
          text1: 'some fields are empty!',
          position: 'bottom',
        });
      } else {
        setPreLoader(true);
        let data = {
          email: login__data.email,
          password: login__data.password,
          token: login__data.fcmToken,
        };
        let options = {
          method: 'POST',
          headers: {'content-type': 'application/x-www-form-urlencoded'},
          data: qs.stringify(data),
          url: 'email-login',
        };
        console.log(data);
        const res = await axios(options);
        console.log(res);
        if (res.data.status == '200') {
          setPreLoader(false);
          login(res.data.access_token, res.data.id);
        } else {
          setPreLoader(false);
          Toast.show({
            type: 'error',
            text1: res.data.message,
            position: 'bottom', // 👈 Important
          });
        }

        console.log('login res ---- ', res.data);
      }
    } catch (err) {
      console.log('login err ---- ', err);
      setPreLoader(false);
      Toast.show({
        type: 'error',
        text1: 'server error occurs!',
        position: 'bottom',
      });
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      {/* Back Arrow */}
      <TouchableOpacity
        onPress={() => navigation.navigate('LoginMainScreen')}
        style={styles.backBtn}>
        <Ionicons name="arrow-back" size={widthToDp(7)} color="#222" />
      </TouchableOpacity>
      <Text style={styles.title}>Road Partner</Text>
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Email Id"
          placeholderTextColor="#888"
          value={login__data.email}
          onChangeText={text =>
            setLoginData(prevstate => ({...prevstate, email: text}))
          }
        />
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, {flex: 1, marginBottom: 0}]}
            placeholder="Password"
            placeholderTextColor="#888"
            value={login__data.password}
            onChangeText={text =>
              setLoginData(prevstate => ({...prevstate, password: text}))
            }
            secureTextEntry
          />
          <TouchableOpacity
            onPress={() => navigation.navigate('ForgotPasswordScreen')}
            style={styles.forgotBtn}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.continueBtn}
          onPress={() => login__func()}>
          <Text style={styles.continueText}>CONTINUE</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.helpText}>
        Forgot your login details?
        <Text style={styles.helpLink}>Get help signing in.</Text>
      </Text>
      <View style={styles.orRow}>
        <View style={styles.line} />
        <Text style={styles.orText}>OR</Text>
        <View style={styles.line} />
      </View>
      <TouchableOpacity style={styles.mobileBtn} onPress={() => navigation.navigate('LoginMobileScreen')}>
        <Ionicons
          name="call-outline"
          size={widthToDp(5)}
          color="#888A8D"
          style={styles.btnIcon}
        />
        <Text style={styles.mobileBtnText}>Log in with Mobile</Text>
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
  title: {
    fontSize: widthToDp(5),
    fontWeight: 'bold',
    color: '#888A8D',
    marginTop: heightToDp(10),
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
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: heightToDp(2.5),
  },
  forgotBtn: {
    position: 'absolute',
    right: widthToDp(4),
    top: heightToDp(2),
  },
  forgotText: {
    color: '#888A8D',
    fontWeight: '500',
    fontSize: widthToDp(3.5),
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
  helpText: {
    color: '#222',
    fontSize: widthToDp(3.8),
    marginTop: heightToDp(2),
    marginBottom: heightToDp(2),
  },
  helpLink: {
    color: '#0057FF',
    fontWeight: '500',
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

export default LoginEmailScreen;
