import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5001/api', // Update with your actual backend URL
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add request interceptor to attach the auth token to requests
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add response interceptor to handle common error scenarios
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        // Handle unauthorized errors (e.g., token expired)
        if (error.response && error.response.status === 401) {
            sessionStorage.removeItem('token');
            sessionStorage.removeItem('userType');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api; 