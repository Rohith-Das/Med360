import axios from 'axios';
import { store } from '../app/store';

const appBaseURL = import.meta.env.VITE_API_BASE_URL_APP || "http://localhost:5001/api";
console.log('🔧 Axios Base URL:', appBaseURL);

const axiosInstance = axios.create({
  baseURL: appBaseURL,
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  const state = store.getState();

  let token = state.patientAuth.auth.accessToken;
  console.log('📤 Patient Axios Request');
  console.log('Token preview:', token?.substring(0, 50));
  console.log('URL:', config.url);

  if (!token) {
    token = localStorage.getItem("accessToken");
       console.log('⚠️ Token from localStorage');
  }
  
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }else {
    console.warn('⚠️ No token available for request');
  }
  
  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        console.log('Attempting token refresh');
        const res = await axiosInstance.post('/patient/refresh-token');
        const newAccessToken = res.data.data.accessToken;
        console.log('New Access Token:', newAccessToken);
        
        const { setAccessToken } = await import('../features/auth/authSlice');
        store.dispatch(setAccessToken(newAccessToken));
  
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        return axiosInstance(originalRequest);
      } catch (err) {
        console.error('Refresh Token Error:', err);
        const { logout } = await import('../features/auth/authSlice');
        store.dispatch(logout());
        window.location.href = '/login';
        return Promise.reject(err);
      }
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;