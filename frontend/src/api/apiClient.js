import axios from 'axios';
import { API_URL } from '../config';

console.log('API URL configured as:', API_URL);

// Create instance
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000, // Increase timeout to 30 seconds
  withCredentials: false, // Change to true if using cookies
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Add a request interceptor to add the auth token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token');
    console.log(`Making ${config.method?.toUpperCase() || 'unknown'} request to: ${config.baseURL}${config.url}`);
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Authorization header set with token');
    } else {
      console.log('No token found in localStorage');
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle auth errors
apiClient.interceptors.response.use(
  (response) => {
    console.log(`Response from ${response.config.url}:`, response.status);
    return response;
  },
  (error) => {
    console.error('API Error Details:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    
    if (error.response && error.response.status === 401) {
      // Unauthorized - redirect to login
      console.error('Authentication failed');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('userType');
      sessionStorage.removeItem('userId');
      
      // Only redirect if we're not already on the login page
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    
    // Network errors need special handling
    if (error.message === 'Network Error') {
      console.error('Network Error: Cannot reach the backend server. Please check if the server is running and accessible.');
      console.error('Backend server should be running at:', API_URL);
      console.error('Try running these commands in your terminal:');
      console.error('1. lsof -i :5001 | grep LISTEN    (Check if backend is running)');
      console.error('2. cd backend && python3 run.py    (Start backend if not running)');
    }
    
    return Promise.reject(error);
  }
);

export default apiClient; 