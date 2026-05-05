import React, {useRef, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Signature from 'react-native-signature-canvas';
import axios from '../components/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import qs from 'qs';

const {width} = Dimensions.get('window');

const ProviderSignature = ({navigation, route}) => {
  const {bookingId, firstName, lastName, address, distance, price} =
    route.params;
  console.log('signa='+ JSON.stringify(address))
  const [signature, setSignature] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState(false);
  const signatureRef = useRef();

  // Called when signature is completed
  const handleOK = sig => {
    setSignature(sig);
    if (pendingSubmit) {
      setPendingSubmit(false);
      // Call handleSubmit again, now signature is set
      setTimeout(() => handleSubmit(), 0);
    }
  };

  // Called when user taps Retry
  const handleRetry = () => {
    setSignature(null);
    signatureRef.current.clearSignature();
  };

  // Called when user taps Submit
  const handleSubmit = async () => {
    if (!signature) {
      setPendingSubmit(true);
      signatureRef.current.readSignature();
      return;
    }
    setSubmitting(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        throw new Error('User ID not available');
      }

     let data = {
        booking_id: bookingId,
        provider_id: userId,
        signature: signature,//signature.replace(/^data:image\/png;base64,/, ''),
      };
      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'upload-signature',
      };
      console.log(data);
     const response = await axios(options);
     
      console.log('signatureRes-'+ JSON.stringify(response))

      if (response.data && response.data.status === '200') {
        setSignature(null);
        Alert.alert('Success', 'Signature uploaded!', [
          {
            text: 'OK',
            onPress: () =>
              navigation.navigate('WorkSummary', {
                bookingId,
                firstName,
                lastName,
                address,
                distance,
                price,
              }),
          },
        ]);
      } else {
        Alert.alert(
          'Error',
          response.data?.message || 'Failed to upload signature',
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to upload signature');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Signature</Text>
        <View style={{width: 26}} />
      </View>
      {/* Signature Box */}
      <View style={styles.signatureBox}>
        <Signature
          ref={signatureRef}
          onOK={handleOK}
          webStyle={sigPadStyle}
          backgroundColor="#faf5fa"
          penColor="#111"
          descriptionText=""
          clearText=""
          confirmText=""
        />
      </View>
      {/* Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleRetry}
          disabled={submitting}>
          <Text style={styles.actionBtnText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={handleSubmit}
          disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#FFD600" />
          ) : (
            <Text style={styles.actionBtnText}>Submit</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const sigPadStyle = `
  .m-signature-pad--footer {display: none; margin: 0px;}
  .m-signature-pad {box-shadow: none; border: none;}
  body,html {background: #faf5fa;}
`;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#faf5fa',
    paddingTop: 40,
    alignItems: 'center',
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111',
    textAlign: 'center',
  },
  signatureBox: {
    width: width - 40,
    height: width - 40,
    backgroundColor: '#faf5fa',
    borderWidth: 2,
    borderColor: '#222',
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 30,
    overflow: 'hidden',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    marginTop: 10,
  },
  actionBtn: {
    backgroundColor: '#000',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 32,
    marginHorizontal: 10,
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#FFD600',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
});

export default ProviderSignature;
