import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  PixelRatio,
  StatusBar,
  SafeAreaView,
  Image,
} from 'react-native';
import MIcon from 'react-native-vector-icons/MaterialIcons';
import {Rating} from 'react-native-ratings';
import avatarImg from '../assets/images/avatar.jpg';
// Dimensions

const {width, height} = Dimensions.get('window');

const widthToDp = number => {
  let givenWidth = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((width * givenWidth) / 100);
};

const heightToDp = number => {
  let givenheight = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((height * givenheight) / 100);
};

const BookingCard = ({
  booking_id,
  title,
  dateText,
  statusText,
  navFunc,
  Provider,
  price,
  rating,
}) => {
  const [ratingCompleted, setRatingCompleted] = useState('');
  const [dropdata, setDropData] = useState(false);
  return (
    <SafeAreaView>
      <TouchableOpacity
        onPress={() => setDropData(!dropdata)}
        // onPress={() => navFunc()}
        style={styles.bookingcard_container}>
        <View style={styles.bookingcard_upper}>
          <Text style={styles.titleStyle}>
            {title} {booking_id}
          </Text>

          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Text style={styles.DateTitleStyle}>{dateText}</Text>
          </View>
        </View>
        <View style={styles.bookingcard_lower}>
          <Image
            source={require('../assets/images/down-arrow.png')}
            style={{
              width: 20,
              height: 20,
              transform: [{rotate: dropdata ? '180deg' : '0deg'}],
            }}
          />
        </View>
      </TouchableOpacity>
      {dropdata && (
        <View style={styles.main__container}>
          <View style={styles.profile__container}>
            <Image
              source={avatarImg}
              //style={styles.avatarImage}
              size={50}
              style={{backgroundColor: '#fff', elevation: 5}}
            />
          </View>
          <View style={styles.upper_title}>
            <Text
              style={{
                alignSelf: 'center',
                fontSize: widthToDp('4%'),
                marginTop: heightToDp('1%'),
                color: '#000',
              }}>
              {Provider}
            </Text>
            <View style={{marginTop: 10}}>
              <Rating
                type="star"
                imageSize={15}
                ratingCount={5}
                startingValue={rating}
                onFinishRating={ratingCompleted}
              />
            </View>
          </View>

          <View style={styles.invoice__data}>
            <View style={styles.upper__container}>
              <View style={styles.row1_style}>
                <Text style={styles.col1_style}>Service Provider</Text>
              </View>
              <View style={styles.row2_style}>
                <Text style={styles.col2_style}>Service By</Text>
                <Text style={styles.col2_style}>{Provider}</Text>
              </View>
            </View>
            <View style={styles.upper__container}>
              <View style={styles.row1_style}>
                <Text style={styles.col1_style}>INFO</Text>
                <Text style={styles.col1_style}>Details</Text>
              </View>
              <View style={styles.row2_style}>
                <Text style={styles.col2_style}>Service Type</Text>
                <Text style={styles.col2_style}>{title}</Text>
              </View>
            </View>
            <View style={styles.upper__container}>
              <View style={styles.row1_style}>
                <Text style={styles.col1_style}>Service Date & Time</Text>
                <Text style={styles.col1_style}></Text>
              </View>
              <View style={styles.row2_style}>
                <Text style={styles.col2_style}>{dateText}</Text>
              </View>
            </View>

            <View style={styles.upper__container}>
              <View style={styles.row1_style}>
                <Text style={styles.col1_style}>description</Text>
                <Text style={styles.col1_style}>rate</Text>
              </View>
              <View style={styles.row2_style}>
                <Text style={styles.col2_style}>{title}</Text>
                <Text style={styles.col2_style}>${price}</Text>
              </View>
              <View
                style={{
                  borderBottomWidth: 0.3,
                  marginVertical: heightToDp('1%'),
                }}
              />
              <View style={styles.row2_style}>
                <Text style={styles.col3_style}>Subtotal</Text>
                <Text style={styles.col4_style}>${price}</Text>
              </View>
            </View>
          </View>
          <View style={styles.btn__container}>
            <Text
              style={{
                fontSize: widthToDp('3%'),
                marginTop: heightToDp('.5%'),
                fontFamily: 'Montserrat-Regular',
                color:
                  statusText == 'ACCEPTED'
                    ? '#5DADE2'
                    : statusText == 'COMPLETED'
                    ? 'green'
                    : statusText == 'CANCELLED'
                    ? 'red'
                    : '#F1C40F',
              }}>
              {statusText}
            </Text>
            <TouchableOpacity
              onPress={() => navFunc()}
              style={{
                backgroundColor: '#f2f2f2',
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 10,
              }}>
              <Text
                style={{
                  fontSize: widthToDp('3%'),
                  fontFamily: 'Montserrat-Regular',
                }}>
                Check Invoice
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default BookingCard;

const styles = StyleSheet.create({
  bookingcard_container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: widthToDp('5%'),
    backgroundColor: '#fff',
    elevation: 5,
    paddingVertical: 10,
    width: '90%',
    alignSelf: 'center',
    marginTop: heightToDp('1%'),
    borderRadius: 10,
  },
  bookingcard_upper: {
    width: '90%',
  },
  titleStyle: {
    textTransform: 'capitalize',
    fontFamily: 'Poppins-Regular',
    fontSize: widthToDp('4%'),
    color: '#000',
  },
  DateTitleStyle: {
    textTransform: 'capitalize',
    fontFamily: 'Poppins-Light',
    fontSize: widthToDp('3%'),
    marginTop: heightToDp('.3%'),
    color: '#000',
  },

  bookingcard_lower: {},
  icon__style: {
    fontSize: widthToDp('7%'),
    color: '#000',
  },
  DateTitleStyle2: {
    textTransform: 'capitalize',
    fontFamily: 'Poppins-SemiBold',
    fontSize: widthToDp('3.2%'),
    color: '#000',
    marginTop: heightToDp('.3%'),
  },
  main__container: {
    backgroundColor: '#fff',
    bottom: 20,
    borderRadius: 10,
    paddingVertical: heightToDp('2%'),
    elevation: 5,
    width: widthToDp('90%'),
    alignSelf: 'center',
    marginTop: heightToDp('10%'),
  },
  profile__container: {
    alignSelf: 'center',
    marginTop: -50,
  },
  img__style: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  title__container: {
    alignSelf: 'center',
    width: '90%',
    marginTop: heightToDp('3%'),
  },
  txt__container: {},
  amount__style: {
    marginTop: '2%',
    textAlign: 'center',
  },
  btn__container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: heightToDp('1%'),
  },
  Acptbtn__container: {
    backgroundColor: 'green',
    width: '40%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    alignSelf: 'center',
    paddingVertical: heightToDp('1.5%'),
    marginTop: '3%',
  },
  declinebtn__container: {
    backgroundColor: '#022299',
    width: '40%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    alignSelf: 'center',
    paddingVertical: heightToDp('1.5%'),
    marginTop: '3%',
  },

  btn__style: {
    fontSize: widthToDp('4%'),
    color: '#fff',
  },
  invoice__data: {
    paddingHorizontal: widthToDp('5%'),
    marginBottom: heightToDp('2%'),
  },
  upper__container: {
    marginTop: heightToDp('2%'),
    elevation: 5,
    backgroundColor: '#fff',
    paddingVertical: heightToDp('1%'),
    paddingHorizontal: widthToDp('5%'),
    borderRadius: 5,
  },
  row1_style: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: heightToDp('1%'),
  },
  col1_style: {
    fontSize: widthToDp('3%'),
    textTransform: 'uppercase',
    color: '#A1A2A5',
  },
  row2_style: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  col2_style: {
    fontSize: widthToDp('3%'),
    textTransform: 'uppercase',
    color: '#000',
  },
  col3_style: {
    fontSize: widthToDp('3.5%'),
    textTransform: 'uppercase',
    color: '#DC7633',
    fontWeight: 'bold',
  },
  col4_style: {
    fontSize: widthToDp('3.5%'),
    textTransform: 'uppercase',
    color: '#000',
    fontWeight: 'bold',
  },
  txt__container: {},
});
