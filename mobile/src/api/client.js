import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Point this at your deployed backend, e.g.
// "https://cryptox-backend.onrender.com/api" after deploying on Render.
// (For local-only testing you could use your LAN IP instead, e.g.
// "http://192.168.1.5:4000/api", or "http://10.0.2.2:4000/api" from an
// Android emulator.)
export const API_BASE_URL = 'https://YOUR-RENDER-URL.onrender.com/api';

const client = axios.create({ baseURL: API_BASE_URL, timeout: 15000 });

client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('cryptox_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message = err.response?.data?.error || 'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export default client;
