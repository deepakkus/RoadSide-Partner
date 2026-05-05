import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { widthToDp, heightToDp } from '../../utils/responsive';
import Ionicons from 'react-native-vector-icons/Ionicons';

const SettingsMainScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={widthToDp(7)} color="#222" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>
      {/* Personal Details */}
      <TouchableOpacity style={styles.section} onPress={() => navigation.navigate('PersonalDetailsScreen')}>
        <Text style={styles.sectionTitle}>Personal details</Text>
        <Ionicons name="chevron-forward" size={widthToDp(6)} color="#888" style={styles.arrowIcon} />
      </TouchableOpacity>
      <View style={styles.divider} />
      {/* Business Details */}
      <TouchableOpacity style={styles.section} onPress={() => navigation.navigate('BusinessDetailsScreen')}>
        <Text style={styles.sectionTitle}>Business details</Text>
        <Ionicons name="chevron-forward" size={widthToDp(6)} color="#888" style={styles.arrowIcon} />
      </TouchableOpacity>
      <View style={styles.divider} />
      {/* Sign out */}
      {/* <TouchableOpacity style={styles.signOutBtn}>
        <Text style={styles.signOutText}>Sign out</Text>
      </TouchableOpacity>
      <View style={styles.divider} /> */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: heightToDp(2),
    paddingBottom: heightToDp(2),
    paddingHorizontal: widthToDp(4),
  },
  backBtn: {
    padding: widthToDp(1),
    marginRight: widthToDp(2),
  },
  headerTitle: {
    fontSize: widthToDp(7),
    fontWeight: 'bold',
    color: '#111',
    marginLeft: widthToDp(2),
  },
  section: {
    paddingVertical: heightToDp(2.5),
    paddingHorizontal: widthToDp(4),
    backgroundColor: '#fff',
    position: 'relative',
  },
  sectionTitle: {
    fontSize: widthToDp(5),
    color: '#111',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: widthToDp(4),
  },
  arrowIcon: {
    position: 'absolute',
    right: widthToDp(2),
    top: '50%',
    marginTop: widthToDp(3),
  },
  signOutBtn: {
    marginTop: heightToDp(4),
    marginLeft: widthToDp(4),
  },
  signOutText: {
    color: '#B00020',
    fontSize: widthToDp(4.2),
    fontWeight: '500',
  },
});

export default SettingsMainScreen; 