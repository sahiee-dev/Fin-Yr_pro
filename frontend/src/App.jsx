import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import HospitalLogin from './pages/HospitalLogin';
import HospitalRegister from './pages/HospitalRegister';
import HospitalDashboard from './pages/HospitalDashboard';
import DonorLogin from './pages/DonorLogin';
import DonorRegister from './pages/DonorRegister';
import DonorDashboard from './pages/DonorDashboard';
import PatientLogin from './pages/PatientLogin';
import PatientRegister from './pages/PatientRegister';
import PatientDashboard from './pages/PatientDashboard';
import TransactionLog from './pages/TransactionLog';
import { AuthProvider } from './contexts/AuthContext';

const theme = createTheme({
    palette: {
        primary: {
            main: '#2E3B55', // Dark blue
            light: '#546A8F',
            dark: '#1A2233',
        },
        secondary: {
            main: '#FF4081', // Pink
            light: '#FF79B0',
            dark: '#C60055',
        },
        background: {
            default: '#F9FAFB',
            paper: '#FFFFFF',
        },
    },
    typography: {
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        h1: {
            fontSize: '2.5rem',
            fontWeight: 600,
        },
        h2: {
            fontSize: '2rem',
            fontWeight: 600,
        },
        h3: {
            fontSize: '1.75rem',
            fontWeight: 600,
        },
        button: {
            textTransform: 'none',
            fontWeight: 500,
        },
    },
    shape: {
        borderRadius: 8,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    padding: '8px 16px',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    boxShadow: '0px 5px 15px rgba(0, 0, 0, 0.05)',
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    boxShadow: '0px 5px 15px rgba(0, 0, 0, 0.05)',
                },
            },
        },
    },
});

function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <AuthProvider>
                <Router>
                    <Navbar />
                    <Routes>
                        <Route path="/" element={<Home />} />

                        {/* Hospital Routes */}
                        <Route path="/hospital">
                            <Route path="login" element={<HospitalLogin />} />
                            <Route path="register" element={<HospitalRegister />} />
                            <Route path="dashboard" element={<HospitalDashboard />} />
                            <Route path="transactions" element={<TransactionLog />} />
                        </Route>

                        {/* Donor Routes */}
                        <Route path="/donor">
                            <Route path="login" element={<DonorLogin />} />
                            <Route path="register" element={<DonorRegister />} />
                            <Route path="dashboard" element={<DonorDashboard />} />
                        </Route>

                        {/* Patient Routes */}
                        <Route path="/patient">
                            <Route path="login" element={<PatientLogin />} />
                            <Route path="register" element={<PatientRegister />} />
                            <Route path="dashboard" element={<PatientDashboard />} />
                        </Route>

                        {/* Catch all route */}
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;