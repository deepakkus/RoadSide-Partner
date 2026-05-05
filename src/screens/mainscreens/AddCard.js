import {useNavigation} from '@react-navigation/core';
import React, {useState} from 'react';
import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  PixelRatio,
  TextInput,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  TouchableWithoutFeedback,
  Keyboard,
  ToastAndroid,
  ActivityIndicator,
} from 'react-native';

import AntDesign from 'react-native-vector-icons/AntDesign';
import {SP_KEY} from '@env';
// import {StripeProvider} from '@stripe/stripe-react-native';
// import {CardField} from '@stripe/stripe-react-native';
// import {createToken} from '@stripe/stripe-react-native';
// import { confirmPayment } from '@stripe/stripe-react-native';
import ButtonComp from '../../components/ButtonComp';
import createPaymentIntent from '../../apis/StripeApis';



// dimension

const {width, height} = Dimensions.get('window');

const widhtToDp = number => {
  let givenWidth = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((width * givenWidth) / 100);
};

const heightToDp = number => {
  let givenheight = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((height * givenheight) / 100);
};



const AddCard = ({route}) => {
  const navigation = useNavigation();
   const [cardInfo, setCardInfo] = useState(null);
   const [token, setToken] =useState();
   const [pre_loader, setPreLoader] = React.useState(false);
   const {user_id, amount} = route.params;

   const fetchCardDetails = cardDetails => {
     if (cardDetails.complete) {
       setCardInfo(cardDetails);
     } else {
       setCardInfo(null);
     }
   };
   console.log('user id---',user_id)
  

   const onDone = async () => {

    let apiData = {
      amount:amount,
      user_id:user_id,
      currency: 'INR',
      payment_method_types: cardInfo,
    };
        
    try {
      setPreLoader(true);
      const res = await createPaymentIntent(apiData)
      console.log('payment intent create succesfully', res.status)

      if(res?.data?.paymentIntent){
        let confirmPaymentIntent = await confirmPayment(
          res?.data?.paymentIntent,
          {
            payment_method_types: cardInfo
          },
        );
        console.log('confirmPaymentIntent res++++', confirmPaymentIntent);
        setPreLoader(false);
       ToastAndroid.show('Payment Successfull', ToastAndroid.BOTTOM);
      if(res.status==200)
      {
         navigation.navigate('PaymentSuccess');
      }
      else{
         navigation.navigate('PaymentFailed');
      }
      }
    } catch (error) {
      setPreLoader(false);
      console.log("Error during create payment", error)
    }

     console.log('cardInfo', cardInfo);
     if (!!cardInfo) {
       try {
         const resToken = await createToken({...cardInfo, type: 'Card'});
         console.log('resToken', resToken);
         setToken(resToken)
       } catch (error) {
         alert('Error raised during create token');
       }
     }
   };

    

  return (
    <View style={styles.main__container}>
      <StatusBar backgroundColor="#f2f2f2" barStyle="dark-content" />
      {/* ---------------------------------Upper Container------------------------------- */}
      <View style={styles.upper__container}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <AntDesign name="arrowleft" style={styles.upper__icon__sty} />
        </TouchableOpacity>
        <Text style={styles.upper__txt__sty}>Add card</Text>
      </View>
      {/* ----------------middle container------------ */}
      {/* <SafeAreaView>
        <StripeProvider
          publishableKey={SP_KEY}
          merchantIdentifier="merchant.identifier" // required for Apple Pay
          urlScheme="your-url-scheme" // required for 3D Secure and bank redirects
        >
          <SafeAreaView style={{flex: 1}}>
            <CardField
              postalCodeEnabled={false}
              placeholders={{
                number: '4242 4242 4242 4242',
              }}
              cardStyle={{
                backgroundColor: '#FFFFFF',
                textColor: '#000000',
              }}
              style={{
                width: '100%',
                height: 50,
                marginVertical: 30,
              }}
              onCardChange={cardDetails => {
                fetchCardDetails(cardDetails);
              }}
              onFocus={focusedField => {
                console.log('focusField', focusedField);
              }}
            />
            {pre_loader && <ActivityIndicator color="red" size={40} />}
            <View style={{marginTop:20}}>
              <ButtonComp onPress={onDone} disable={!cardInfo} />
            </View>
          </SafeAreaView>
        </StripeProvider>
      </SafeAreaView> */}
    </View>
  );
};

export default AddCard;

const styles = StyleSheet.create({
  main__container: {
    backgroundColor: '#f2f2f2',
    flex: 1,
  },
  upper__container: {
    marginTop: heightToDp('3%'),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: widhtToDp('5%'),
  },
  upper__icon__sty: {
    fontSize: widhtToDp('7%'),
  },
  upper__txt__sty: {
    marginLeft: widhtToDp('5%'),
    fontSize: widhtToDp('5%'),
    fontFamily: 'Montserrat-Regular',
  },
 
});
