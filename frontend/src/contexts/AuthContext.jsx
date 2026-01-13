import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

const API_URL = 'http://localhost:5001/api';

export const AuthProvider = ({ children }) => {
    const [authState, setAuthState] = useState({
        token: sessionStorage.getItem('token') || null,
        isAuthenticated: false,
        isLoading: true,
        userType: sessionStorage.getItem('userType') || null,
        userId: sessionStorage.getItem('userId') || null,
        name: null,
    });

    useEffect(() => {
        const loadUser = async () => {
            const token = sessionStorage.getItem('token');
            const userType = sessionStorage.getItem('userType');
            const userId = sessionStorage.getItem('userId');

            if (!token || !userType) {
                setAuthState({
                    token: null,
                    isAuthenticated: false,
                    isLoading: false,
                    userType: null,
                    userId: null,
                    name: null,
                });
                return;
            }

            try {
                const endpoint = `/${userType}/profile`;
                const res = await axios.get(`${API_URL}${endpoint}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                setAuthState({
                    token,
                    isAuthenticated: true,
                    isLoading: false,
                    userType,
                    userId,
                    name: res.data.name,
                });
            } catch (err) {
                sessionStorage.removeItem('token');
                sessionStorage.removeItem('userType');
                sessionStorage.removeItem('userId');

                setAuthState({
                    token: null,
                    isAuthenticated: false,
                    isLoading: false,
                    userType: null,
                    userId: null,
                    name: null,
                });
            }
        };

        loadUser();
    }, []);

    const loginHospital = async (credentials) => {
        try {
            const res = await axios.post(`${API_URL}/auth/hospital/login`, credentials);

            sessionStorage.setItem('token', res.data.access_token);
            sessionStorage.setItem('userType', 'hospital');
            sessionStorage.setItem('userId', res.data.hospital_id);

            setAuthState({
                token: res.data.access_token,
                isAuthenticated: true,
                isLoading: false,
                userType: 'hospital',
                userId: res.data.hospital_id,
                name: res.data.name,
            });

            return { success: true };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || 'Login failed'
            };
        }
    };

    const loginDonor = async (credentials) => {
        try {
            const res = await axios.post(`${API_URL}/auth/donor/login`, credentials);

            sessionStorage.setItem('token', res.data.access_token);
            sessionStorage.setItem('userType', 'donor');
            sessionStorage.setItem('userId', res.data.donor_id);

            setAuthState({
                token: res.data.access_token,
                isAuthenticated: true,
                isLoading: false,
                userType: 'donor',
                userId: res.data.donor_id,
                name: res.data.username,
            });

            return { success: true };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || 'Login failed'
            };
        }
    };

    const loginPatient = async (credentials) => {
        try {
            const res = await axios.post(`${API_URL}/auth/patient/login`, credentials);

            sessionStorage.setItem('token', res.data.access_token);
            sessionStorage.setItem('userType', 'patient');
            sessionStorage.setItem('userId', res.data.patient_id);

            setAuthState({
                token: res.data.access_token,
                isAuthenticated: true,
                isLoading: false,
                userType: 'patient',
                userId: res.data.patient_id,
                name: res.data.username,
            });

            return { success: true };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || 'Login failed'
            };
        }
    };

    const registerHospital = async (hospitalData) => {
        try {
            const res = await axios.post(`${API_URL}/auth/hospital/signup`, hospitalData);
            return { success: true, message: res.data.message };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || 'Registration failed'
            };
        }
    };

    const registerDonor = async (donorData) => {
        try {
            const res = await axios.post(`${API_URL}/auth/donor/signup`, donorData);
            return { success: true, message: res.data.message };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || 'Registration failed'
            };
        }
    };

    const registerPatient = async (patientData) => {
        try {
            const res = await axios.post(`${API_URL}/auth/patient/signup`, patientData);
            return { success: true, message: res.data.message };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || 'Registration failed'
            };
        }
    };

    const logout = () => {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('userType');
        sessionStorage.removeItem('userId');

        setAuthState({
            token: null,
            isAuthenticated: false,
            isLoading: false,
            userType: null,
            userId: null,
            name: null,
        });
    };

    return (
        <AuthContext.Provider
            value={{
                authState,
                loginHospital,
                loginDonor,
                loginPatient,
                registerHospital,
                registerDonor,
                registerPatient,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};