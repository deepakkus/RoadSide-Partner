//import axios from 'axios';
import axios from 'axios';

const instance = axios.create({
  //baseURL: 'https://towneeds.com/towneeds/provider/',
  baseURL: 'https://demo.towbooker.com/provider/',
});

export default instance;
