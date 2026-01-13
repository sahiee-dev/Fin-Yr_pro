import React, { useContext } from 'react';
import { AppBar, Toolbar, Typography, Box, Container } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LiquidButton from './ui/LiquidButton';

const Navbar = () => {
    const { authState, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <AppBar
            position="fixed"
            elevation={0}
            sx={{
                background: 'rgba(10, 14, 26, 0.8)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 4px 24px rgba(0, 0, 0, 0.3)',
            }}
        >
            <Container maxWidth="xl">
                <Toolbar sx={{ justifyContent: 'space-between' }}>
                    {/* Logo Section */}
                    <Box
                        component={Link}
                        to="/"
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            textDecoration: 'none',
                            gap: 1.5,
                        }}
                    >
                        <Box
                            sx={{
                                width: 40,
                                height: 40,
                                borderRadius: 2,
                                background: 'rgba(255, 255, 255, 0.1)',
                                backdropFilter: 'blur(8px)',
                                border: '1px solid rgba(255, 255, 255, 0.2)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    background: 'rgba(255, 255, 255, 0.15)',
                                    transform: 'scale(1.05)',
                                },
                            }}
                        >
                            <LocalHospitalIcon sx={{ color: '#FFFFFF', fontSize: 24 }} />
                        </Box>
                        <Typography
                            variant="h6"
                            sx={{
                                color: '#FFFFFF',
                                fontWeight: 700,
                                letterSpacing: 0.5,
                                background: 'linear-gradient(90deg, #FFFFFF 0%, #E0E0E0 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}
                        >
                            OrganChain
                        </Typography>
                    </Box>

                    {/* Navigation Buttons */}
                    {!authState.isAuthenticated ? (
                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                            <Link to="/hospital/login" style={{ textDecoration: 'none' }}>
                                <LiquidButton size="sm">
                                    Hospital
                                </LiquidButton>
                            </Link>
                            <Link to="/donor/login" style={{ textDecoration: 'none' }}>
                                <LiquidButton size="sm">
                                    Donor
                                </LiquidButton>
                            </Link>
                            <Link to="/patient/login" style={{ textDecoration: 'none' }}>
                                <LiquidButton size="sm">
                                    Patient
                                </LiquidButton>
                            </Link>
                        </Box>
                    ) : (
                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                            <Link to={`/${authState.userType}/dashboard`} style={{ textDecoration: 'none' }}>
                                <LiquidButton size="sm">
                                    Dashboard
                                </LiquidButton>
                            </Link>
                            <LiquidButton size="sm" onClick={handleLogout}>
                                Logout
                            </LiquidButton>
                        </Box>
                    )}
                </Toolbar>
            </Container>
        </AppBar>
    );
};

export default Navbar;