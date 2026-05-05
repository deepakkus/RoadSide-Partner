import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Dimensions,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import avatarImg from '../assets/images/avatar.jpg';
import axios from '../components/axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import qs from 'qs';

const {width} = Dimensions.get('window');

const ProviderRating = ({navigation, route}) => {
  const {bookingId, firstName, lastName, onReviewSubmit} = route.params;
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleStarPress = idx => {
    setRating(idx);
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating.');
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
        provider_rated: rating,
        provider_review: feedback,
      };
      console.log('data--rating:-' + JSON.stringify(data));
      let options = {
        method: 'POST',
        headers: {'content-type': 'application/x-www-form-urlencoded'},
        data: qs.stringify(data),
        url: 'provider-feedback',
      };

      const response = await axios(options);
      console.log('provider-feedback--' + JSON.stringify(response));

      if (response.data && response.data.status === '200') {
        if (onReviewSubmit) {
          onReviewSubmit(); // ✅ Call the callback
        }
        Alert.alert('Success', 'Thank you for your feedback!', [
          {text: 'OK', onPress: () => navigation.navigate('Welcome')},
        ]);
      } else {
        Alert.alert(
          'Error',
          response.data?.message || 'Failed to submit feedback',
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        error?.response?.data?.message ||
          error?.message ||
          'Failed to submit feedback',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Avatar and Name */}
      <View style={styles.avatarSection}>
        <Image source={avatarImg} style={styles.avatarImage} />
        <Text style={styles.userName}>
          {firstName} {lastName}
        </Text>
      </View>
      {/* Star Rating */}
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map(idx => (
          <TouchableOpacity key={idx} onPress={() => handleStarPress(idx)}>
            <FontAwesome
              name={rating >= idx ? 'star' : 'star-o'}
              size={36}
              color={rating >= idx ? '#FFD600' : '#bbb'}
              style={styles.starIcon}
            />
          </TouchableOpacity>
        ))}
      </View>
      {/* Feedback Box */}
      <TextInput
        style={styles.feedbackBox}
        placeholder="Give your Feedback"
        placeholderTextColor="#bbb"
        value={feedback}
        onChangeText={setFeedback}
        multiline
        numberOfLines={4}
      />
      {/* Submit Button */}
      <TouchableOpacity
        style={[
          styles.submitBtn,
          {backgroundColor: rating === 0 ? '#bbb' : '#000'},
        ]}
        disabled={rating === 0 || submitting}
        onPress={handleSubmit}>
        {submitting ? (
          <ActivityIndicator color="#FFD600" />
        ) : (
          <Text style={styles.submitBtnText}>Submit</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 40,
    alignItems: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 8,
    backgroundColor: '#e0e0e0',
  },
  userName: {
    fontWeight: '700',
    fontSize: 19,
    marginBottom: 10,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 18,
  },
  starIcon: {
    marginHorizontal: 6,
  },
  feedbackBox: {
    width: width - 40,
    minHeight: 90,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#222',
    marginBottom: 30,
    backgroundColor: '#fff',
  },
  submitBtn: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitBtnText: {
    color: '#FFD600',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 1,
  },
});

export default ProviderRating;
