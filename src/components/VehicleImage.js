import {
  Dimensions,
  PixelRatio,
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import Styles from '../assets/Style';
const {width, height} = Dimensions.get('window');
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import ImagePicker from 'react-native-image-crop-picker';
import axios from '../components/axios';
import qs from 'qs';

const widthToDp = number => {
  let givenWidth = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((width * givenWidth) / 100);
};

const heightToDp = number => {
  let givenheight = typeof number === 'number' ? number : parseFloat(number);
  return PixelRatio.roundToNearestPixel((height * givenheight) / 100);
};
const VehicleImage = ({onComponentChange, onHeightChange, sharedData}) => {
  const [imageUriMap, setImageUriMap] = useState({});
  const [pre_loader, setPreLoader] = useState(false);
  const [filename, setFileName] = useState(false);
  const [imgDataURL, setImgDataURL] = useState(false);
  //console.log(sharedData);
  const selectedCategory = sharedData.selectedCategory;
  const selectedCatID = sharedData.selectedCatID;
  const selectedSubCatID = sharedData.selectedSubCatID;
  const selectedSubCategory = sharedData.selectedSubCategory;
  const answers = sharedData.answers;

  

  const selectUploadImage = async (index) => {
    try {
      ImagePicker.openCamera({
        width: 300,
        height: 400,
        cropping: true,
        includeBase64: true,
      }).then(image => {
        console.log('received image', image);
        setImageUriMap(prev => ({
          ...prev,
          [index]: {
            uri: image.path,
            width: image.width,
            height: image.height,
            mime: image.mime,
          },
        }));
        const base64Data = image.data;
        const mimeType = image.mime;

        const dataUrl = `data:${mimeType};base64,${base64Data}`;
        console.log(dataUrl);
        setImgDataURL(dataUrl);
        setFileName(image.filename);
      });
    } catch (error) {
      console.log('Error picking image:', error);
    }
  };
  const upload_vechicle_image = async () => {
    onComponentChange('summary',{
      selectedCategory: selectedCategory,
      selectedCatID: selectedCatID,
      selectedSubCategory: selectedSubCategory,
      selectedSubCatID: selectedSubCatID,
      answers : answers,
      imgdataUrl64bit: imgDataURL,
      //displayVechicleImage : imageUriMap[index]
     }
     )
    // try {
    //   setPreLoader(true);
    //   const dataUpload = {
    //     vehicle_image: imgDataURL,
    //   };
    //   let options = {
    //     method: 'POST',
    //     headers: {'content-type': 'application/x-www-form-urlencoded'},
    //     data: qs.stringify(dataUpload),
    //     url: 'upload-vehicle-image',
    //   };
    //   const res = await axios(options);

    //   if (res.status == '200') {
    //     setPreLoader(false);
    //     //setQuestionsData(res.data.data);
    //      console.log('RES=='+JSON.stringify(res))
       
    //   } else {
    //     setPreLoader(false);
    //     Toast.show({
    //       type: 'error',
    //       text1: res.message,
    //       position: 'bottom', // 👈 Important
    //     });
    //     //ToastAndroid.show('something went wrong!', ToastAndroid.BOTTOM);
    //   }

    //   //console.log('sub-questions res ---- ', options);
    // } catch (err) {
    //   console.log('service err ---- ', err);
    //   setPreLoader(false);
    //   Toast.show({
    //     type: 'error',
    //     text1: 'server error occurs!',
    //     position: 'bottom',
    //   });
    // }
  };
  return (
    <ScrollView>
      <View
        style={Styles.mainContainer}
        onLayout={event => {
          const {height} = event.nativeEvent.layout;
          onHeightChange?.(height);
          console.log('Height is:', height);
        }}>
        <View style={Styles.fullWidthLeftBox}>
          <TouchableOpacity onPress={() => onComponentChange('questions')}>
            <View style={{alignSelf: 'flex-start'}}>
              <MaterialIcons name="arrow-back" size={28} color="#000" />
            </View>
          </TouchableOpacity>
        </View>
        <View style={styles.uploadImageBox}>
          <View style={styles.txtBox}>
            <Text style={Styles.headingTitle}>Upload vehicle image</Text>
            <View style={styles.paraBox}>
              <Text style={Styles.textPara}>
                Please upload vehicle image {'\n'} to identify problem
              </Text>
            </View>
          </View>
          <View style={Styles.childContainerWithColumn}>
            {[
              {
                image: require('../assets/images/noimage.png'),
                label: 'Standard towing',
              },
              {
                image: require('../assets/images/noimage.png'),
                label: 'Accident Recovery',
              },
              {
                image: require('../assets/images/noimage.png'),
                label: 'Long Distance Towing',
              },
              {
                image: require('../assets/images/noimage.png'),
                label: 'Off road recovery',
              },
              {
                image: require('../assets/images/noimage.png'),
                label: 'Locksmith',
              },
              {
                image: require('../assets/images/noimage.png'),
                label: 'Locksmith',
              },
            ].map((item, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => selectUploadImage(index)}
                style={styles.servicecard__container}>
                <TouchableOpacity onPress={() => selectUploadImage(index)}>
                  <View style={styles.header__btn_style4}>
                    <Image
                      resizeMode="cover"
                      resizeMethod="resize"
                      //source= {'file:///storage/emulated/0/Android/data/com.towneeds/files/Pictures/61104f04-2a42-462c-9630-024f0c4f2c44.jpg'}
                      // source={imageUri ? imageUri : item.image}
                      source={
                        imageUriMap[index] ? imageUriMap[index] : item.image
                      }
                      style={styles.img__style}
                    />
                  </View>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.rowContainer}>
            <TouchableOpacity
              style={[Styles.bottonContainer50, {paddingTop: 5}]}
              onPress={() => upload_vechicle_image()}>
                  <Text style={Styles.buttonText}>Upload Image</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default VehicleImage;

const styles = StyleSheet.create({
  buttonText: {
    color: '#FFFFFF',
    fontSize: widthToDp('4%'),
    padding: 10,
    fontFamily: 'Inter-Bold',
  },
  servicecard__container: {
    paddingHorizontal: widthToDp('1%'),

    justifyContent: 'space-evenly',
    alignItems: 'center',
    marginHorizontal: 5,
    marginBottom: 10,
    backgroundColor: '#fff',
    color: '#F2F2F2',
    borderRadius: 10,
    height: 90,
    marginTop: 10,
    width: widthToDp('25%'),
    alignSelf: 'center',
    borderColor: '#7F7F7F',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header__btn_style4: {
    justifyContent: 'center',
    alignItems: 'center',

    overflow: 'hidden',
    marginTop: 5,
  },
  servicecard__info: {},
  servicecard__title: {
    color: '#000',
    fontSize: widthToDp('4%'),
    fontFamily: 'Inter',
  },

  servicecard__prices: {
    alignItems: 'center',
    paddingTop: heightToDp('1%'),
    flexDirection: 'row',
  },
  price__icon: {
    color: '#008753',
    fontSize: widthToDp('4%'),
    marginRight: 5,
  },
  img__style: {
    width: 55,
    height: 55,
  },
  rowContainer: {
    paddingTop: 15,
  },
  paraBox: {
    width: '80%',
    textAlign: 'center',
    alignSelf: 'center',
  },
  questionBox: {
    width: '75%',
    textAlign: 'center',
    alignSelf: 'center',
  },
  txtBox: {
    alignSelf: 'center',
  },
  textPara: {
    fontSize: widthToDp('4%'),
    color: '#000000',
    fontWeight: '300',
    fontFamily: 'Inter',
    textAlign: 'center',
    //padding:10,
  },
  headingTitle: {
    fontSize: widthToDp('7%'),
    marginTop: heightToDp('2%'),
    color: '#4E4E4E',
    fontWeight: '300',
    fontFamily: 'Inter',
    fontStyle: 'italic',
  },
  questions: {
    fontSize: 18,
    color: '#000000',
    fontWeight: '400',
    fontFamily: 'Inter-Bold',
    textAlign: 'left',
    alignContent: 'flex-start',
    padding: 5,
    paddingLeft: 0,
  },
  textParaLeft: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '400',
    fontFamily: 'Inter-Regular',
    textAlign: 'left',
    padding: 5,
  },
  innerBoxes: {
    flex: 1,
    padding: 10,
    marginTop: 40,
  },
  categoryBox: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
  },
  subcategoryBox: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 10,
  },
  uploadedImageBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    margin: 10,
    padding: 10,
  },
  individualImageBox: {
    height: 80,
    width: 80,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'black',
    aspectRatio: 1, // Makes square boxes
    margin: '3%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottonContainer: {
    width: 171,
    height: 41,
    backgroundColor: '#D9D9D9',
    alignSelf: 'center',
    alignItems: 'center',
  },
  // buttonText:{
  //   color:'#000000',
  //   fontSize:22,
  //   padding:10,
  // },
  subCatBox: {
    height: 80,
    width: 80,
    backgroundColor: 'grey',
  },
  subCatBoxGreen: {
    height: 80,
    width: 80,
    backgroundColor: '#15604E',
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 0,
    alignSelf: 'center',
  },
  line: {
    width: 75,
    height: 4,
    backgroundColor: 'grey',
    alignSelf: 'center',
    marginVertical: 15,
    borderRadius: 2,
  },
});
