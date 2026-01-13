import React, { useState } from 'react';
import { Container, Typography, Box, Alert } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';
import axios from 'axios';
import PageLayout from '../components/layouts/PageLayout';
import GlassCard from '../components/ui/GlassCard';
import GlassInput from '../components/ui/GlassInput';
import GlassButton from '../components/ui/GlassButton';
import { motion } from 'framer-motion';

const HospitalLogin = () => {
    const [formData, setFormData] = useState({ name: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5001/api/auth/hospital/login', formData);
            sessionStorage.setItem('token', res.data.access_token);
            sessionStorage.setItem('userType', 'hospital');
            sessionStorage.setItem('userId', res.data.hospital_id);
            navigate('/hospital/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <PageLayout showLightRays={true} lightRaysOpacity={0.4}>
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pt: 10,
                    pb: 4,
                }}
            >
                <Container maxWidth="sm">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <GlassCard sx={{ maxWidth: 500, mx: 'auto' }}>
                            {/* Icon Header */}
                            <Box
                                sx={{
                                    width: 64,
                                    height: 64,
                                    borderRadius: 3,
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    backdropFilter: 'blur(8px)',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    mx: 'auto',
                                    mb: 3,
                                }}
                            >
                                <Shield size={32} color="#FFFFFF" />
                            </Box>

                            <Typography
                                variant="h4"
                                align="center"
                                gutterBottom
                                sx={{
                                    color: '#FFFFFF',
                                    fontWeight: 700,
                                    mb: 1,
                                }}
                            >
                                Hospital Login
                            </Typography>

                            <Typography
                                variant="body2"
                                align="center"
                                sx={{
                                    color: '#B0BEC5',
                                    mb: 4,
                                }}
                            >
                                Sign in to your hospital account
                            </Typography>

                            {error && (
                                <Alert
                                    severity="error"
                                    sx={{
                                        mb: 3,
                                        background: 'rgba(255, 82, 82, 0.1)',
                                        border: '1px solid rgba(255, 82, 82, 0.3)',
                                        color: '#FFFFFF',
                                        '& .MuiAlert-icon': {
                                            color: 'rgba(255, 82, 82, 0.8)',
                                        },
                                    }}
                                >
                                    {error}
                                </Alert>
                            )}

                            <Box component="form" onSubmit={handleSubmit}>
                                <GlassInput
                                    label="Hospital Name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    sx={{ mb: 3 }}
                                />

                                <GlassInput
                                    label="Password"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required
                                    sx={{ mb: 4 }}
                                />

                                <GlassButton
                                    type="submit"
                                    variant="primary"
                                    fullWidth
                                    size="large"
                                >
                                    Login
                                </GlassButton>

                                <Typography
                                    align="center"
                                    sx={{
                                        mt: 3,
                                        color: '#B0BEC5',
                                        fontSize: '0.95rem',
                                    }}
                                >
                                    Don't have an account?{' '}
                                    <Link
                                        to="/hospital/register"
                                        style={{
                                            color: '#FFFFFF',
                                            textDecoration: 'none',
                                            fontWeight: 600,
                                            borderBottom: '1px solid rgba(255,255,255,0.3)',
                                            transition: 'border-color 0.3s',
                                        }}
                                    >
                                        Register
                                    </Link>
                                </Typography>
                            </Box>
                        </GlassCard>
                    </motion.div>
                </Container>
            </Box>
        </PageLayout>
    );
};

export default HospitalLogin;
