import React, {useState} from 'react';
import axios from './axios';

const Geocoder = () => {
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getAddressFromCoordinates = async (latitude, longitude) => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=AIzaSyDfT61mu6syKlFno6MQrgHEzrjrJl_ZwC8`,
      );

      if (response.data.status === 'OK') {
        const formattedAddress = response.data.results[0].formatted_address;
        setAddress(formattedAddress);
        return formattedAddress;
      } else {
        throw new Error('No address found for these coordinates');
      }
    } catch (err) {
      setError(err.message);
      console.error('Geocoding error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    getAddressFromCoordinates,
    address,
    loading,
    error,
  };
};

export default Geocoder;
