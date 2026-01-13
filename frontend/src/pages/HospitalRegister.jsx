import React, { useState } from 'react';
import { Container, Typography, Box, Alert, Chip, Grid } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Briefcase } from 'lucide-react';
import axios from 'axios';
import PageLayout from '../components/layouts/PageLayout';
import GlassCard from '../components/ui/GlassCard';
import GlassInput from '../components/ui/GlassInput';
import GlassButton from '../components/ui/GlassButton';
import { motion } from 'framer-motion';

const HospitalRegister = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        licenseNumber: '',
        address: '',
        phoneNumber: '',
        specialization: []
    });
    const [specializationInput, setSpecializationInput] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleAddSpecialization = () => {
        if (specializationInput.trim()) {
            setFormData({
                ...formData,
                specialization: [...formData.specialization, specializationInput.trim()]
            });
            setSpecializationInput('');
        }
    };

    const handleRemoveSpecialization = (index) => {
        setFormData({
            ...formData,
            specialization: formData.specialization.filter((_, i) => i !== index)
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5001/api/auth/hospital/signup', formData);
            setSuccess('Hospital registered successfully! Redirecting to login...');
            setTimeout(() => navigate('/hospital/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <PageLayout showLightRays={true} lightRaysOpacity={0.4}>
            <Box sx={{ minHeight: '100vh', pt: 12, pb: 6 }}>
                <Container maxWidth="md">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        {/* Header */}
                        <Box sx={{ textAlign: 'center', mb: 4 }}>
                            <Box
                                sx={{
                                    width: 72,
                                    height: 72,
                                    borderRadius: 3,
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    backdropFilter: 'blur(8px)',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    mx: 'auto',
                                    mb: 2,
                                }}
                            >
                                <Shield size={36} color="#FFFFFF" />
                            </Box>
                            <Typography variant="h3" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
                                Hospital Registration
                            </Typography>
                            <Typography variant="body1" sx={{ color: '#B0BEC5' }}>
                                Register your hospital to manage organ donations
                            </Typography>
                        </Box>

                        {error && (
                            <Alert
                                severity="error"
                                sx={{
                                    mb: 3,
                                    background: 'rgba(255, 82, 82, 0.1)',
                                    border: '1px solid rgba(255, 82, 82, 0.3)',
                                    color: '#FFFFFF',
                                    '& .MuiAlert-icon': { color: 'rgba(255, 82, 82, 0.8)' },
                                }}
                            >
                                {error}
                            </Alert>
                        )}
                        {success && (
                            <Alert
                                severity="success"
                                sx={{
                                    mb: 3,
                                    background: 'rgba(76, 175, 80, 0.1)',
                                    border: '1px solid rgba(76, 175, 80, 0.3)',
                                    color: '#FFFFFF',
                                    '& .MuiAlert-icon': { color: 'rgba(76, 175, 80, 0.8)' },
                                }}
                            >
                                {success}
                            </Alert>
                        )}

                        <Box component="form" onSubmit={handleSubmit}>
                            {/* Hospital Information Card */}
                            <GlassCard sx={{ mb: 3 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                                    <Briefcase size={24} color="#FFFFFF" />
                                    <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                        Hospital Information
                                    </Typography>
                                </Box>
                                <Grid container spacing={2.5}>
                                    <Grid item xs={12}>
                                        <GlassInput
                                            label="Hospital Name"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <GlassInput
                                            label="Email"
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            required
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <GlassInput
                                            label="Password"
                                            type="password"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            required
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <GlassInput
                                            label="License Number"
                                            value={formData.licenseNumber}
                                            onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                                            required
                                        />
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <GlassInput
                                            label="Phone Number"
                                            value={formData.phoneNumber}
                                            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                                            required
                                        />
                                    </Grid>
                                    <Grid item xs={12}>
                                        <GlassInput
                                            label="Address"
                                            multiline
                                            rows={2}
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            required
                                        />
                                    </Grid>

                                    {/* Specializations */}
                                    <Grid item xs={12}>
                                        <Typography variant="subtitle1" sx={{ color: '#FFFFFF', mb: 1.5, fontWeight: 600 }}>
                                            Specializations
                                        </Typography>
                                        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                            <GlassInput
                                                label="Add Specialization"
                                                value={specializationInput}
                                                onChange={(e) => setSpecializationInput(e.target.value)}
                                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSpecialization())}
                                                sx={{ flexGrow: 1 }}
                                            />
                                            <GlassButton
                                                variant="outlined"
                                                onClick={handleAddSpecialization}
                                                sx={{ minWidth: '100px' }}
                                            >
                                                Add
                                            </GlassButton>
                                        </Box>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                            {formData.specialization.map((spec, index) => (
                                                <Chip
                                                    key={index}
                                                    label={spec}
                                                    onDelete={() => handleRemoveSpecialization(index)}
                                                    sx={{
                                                        background: 'rgba(255, 255, 255, 0.1)',
                                                        color: '#FFFFFF',
                                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                                        '& .MuiChip-deleteIcon': {
                                                            color: 'rgba(255, 255, 255, 0.7)',
                                                            '&:hover': {
                                                                color: '#FFFFFF',
                                                            },
                                                        },
                                                    }}
                                                />
                                            ))}
                                        </Box>
                                    </Grid>
                                </Grid>
                            </GlassCard>

                            {/* Submit Button */}
                            <GlassButton
                                type="submit"
                                variant="primary"
                                fullWidth
                                size="large"
                                sx={{ mb: 2 }}
                            >
                                Register Hospital
                            </GlassButton>

                            <Typography align="center" sx={{ color: '#B0BEC5', fontSize: '0.95rem' }}>
                                Already have an account?{' '}
                                <Link
                                    to="/hospital/login"
                                    style={{
                                        color: '#FFFFFF',
                                        textDecoration: 'none',
                                        fontWeight: 600,
                                        borderBottom: '1px solid rgba(255,255,255,0.3)',
                                    }}
                                >
                                    Login
                                </Link>
                            </Typography>
                        </Box>
                    </motion.div>
                </Container>
            </Box>
        </PageLayout>
    );
};

export default HospitalRegister;
