import axios from 'axios';

const API_URL = 'http://172.20.10.3:5001/api'; // Update this with your actual API URL

const authService = {
    // Admin Authentication
    loginAdmin: async (credentials) => {
        try {
            const response = await axios.post(`${API_URL}/admin/login`, credentials);
            
            if (response.data.token) {
                sessionStorage.setItem('adminToken', response.data.token);
                sessionStorage.setItem('userType', 'admin');
                sessionStorage.setItem('adminData', JSON.stringify(response.data.admin));
                return { success: true };
            }
            
            return { success: false, message: response.data.message || 'Login failed' };
        } catch (error) {
            console.error('Admin login error:', error);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Authentication failed'
            };
        }
    },

    registerAdmin: async (adminData) => {
        try {
            const response = await axios.post(`${API_URL}/admin/register`, adminData);
            return { success: true, data: response.data };
        } catch (error) {
            console.error('Admin registration error:', error);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Registration failed'
            };
        }
    },

    // Voter Authentication
    loginVoter: async (credentials) => {
        try {
            const response = await axios.post(`${API_URL}/voter/login`, credentials);
            
            if (response.data.token) {
                sessionStorage.setItem('voterToken', response.data.token);
                sessionStorage.setItem('userType', 'voter');
                sessionStorage.setItem('voterData', JSON.stringify(response.data.voter));
                return { success: true };
            }
            
            return { success: false, message: response.data.message || 'Login failed' };
        } catch (error) {
            console.error('Voter login error:', error);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Authentication failed'
            };
        }
    },

    registerVoter: async (voterData) => {
        try {
            const response = await axios.post(`${API_URL}/voter/register`, voterData);
            return { success: true, data: response.data };
        } catch (error) {
            console.error('Voter registration error:', error);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Registration failed'
            };
        }
    },

    // Logout for any user type
    logout: () => {
        const userType = sessionStorage.getItem('userType');
        if (userType) {
            sessionStorage.removeItem(`${userType}Token`);
            sessionStorage.removeItem(`${userType}Data`);
        }
        sessionStorage.removeItem('userType');
    },

    // Get current user data
    getCurrentUser: () => {
        const userType = sessionStorage.getItem('userType');
        if (!userType) return null;
        
        return JSON.parse(sessionStorage.getItem(`${userType}Data`));
    },

    // Check if user is authenticated
    isAuthenticated: () => {
        const userType = sessionStorage.getItem('userType');
        return userType && sessionStorage.getItem(`${userType}Token`) ? true : false;
    },

    // Get auth token based on user type
    getToken: () => {
        const userType = sessionStorage.getItem('userType');
        return userType ? sessionStorage.getItem(`${userType}Token`) : null;
    }
};

export default authService; 