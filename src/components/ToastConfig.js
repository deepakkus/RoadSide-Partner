import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const toastConfig = {
  success: ({ text1, text2 }) => (
    <View style={[styles.toastContainer, { backgroundColor: '#00ab41' }]}>
      <Text style={styles.text1}>{text1}</Text>
      {text2 ? <Text style={styles.text2}>{text2}</Text> : null}
    </View>
  ),
  error: ({ text1, text2 }) => (
    <View style={[styles.toastContainer, { backgroundColor: '#ff4d4d' }]}>
      <Text style={styles.text1}>{text1}</Text>
      {text2 ? <Text style={styles.text2}>{text2}</Text> : null}
    </View>
  ),
};

const styles = StyleSheet.create({
  toastContainer: {
    padding: 12,
    borderRadius: 10,
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    zIndex: 9999, // 💥 Key to render above modal
    elevation: 9999, // 💥 For Android
  },
  text1: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  text2: {
    fontSize: 14,
    color: '#eee',
  },
});
