import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Typography,
    Box,
    Grid,
    Card,
    CardContent,
    Paper
} from '@mui/material';
import { motion } from 'framer-motion';
import {
    Heart,
    Shield,
    Sparkles,
    Users,
    Activity,
    CheckCircle2,
    ArrowRight,
    Database,
    Brain,
    Clock,
    ChevronDown
} from 'lucide-react';
import LightRays from '../components/LightRays/LightRays';
import GlassButton from '../components/ui/GlassButton';

const Home = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        donors: 0,
        patients: 0,
        matches: 0,
        transactions: 0
    });


    useEffect(() => {
        const duration = 2000;
        const steps = 60;
        const interval = duration / steps;

        const targets = {
            donors: 1247,
            patients: 892,
            matches: 634,
            transactions: 2156
        };

        let step = 0;
        const timer = setInterval(() => {
            step++;
            const progress = step / steps;

            setStats({
                donors: Math.floor(targets.donors * progress),
                patients: Math.floor(targets.patients * progress),
                matches: Math.floor(targets.matches * progress),
                transactions: Math.floor(targets.transactions * progress)
            });

            if (step >= steps) {
                clearInterval(timer);
                setStats(targets);
            }
        }, interval);

        return () => clearInterval(timer);
    }, []);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#0A0E1A' }}>

            <Box
                sx={{
                    position: 'relative',
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    background: 'linear-gradient(to bottom, #0A0E1A 0%, #1A2233 100%)',
                }}
            >

                <Box sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.5 }}>
                    <LightRays
                        raysOrigin="top-center"
                        raysColor="#FFFFFF"
                        raysSpeed={1.0}
                        lightSpread={0.8}
                        rayLength={1.5}
                        followMouse={true}
                        mouseInfluence={0.15}
                        noiseAmount={0.08}
                        distortion={0.04}
                    />
                </Box>

                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        background: 'linear-gradient(to bottom, rgba(10,14,26,0.3) 0%, rgba(10,14,26,0.7) 100%)',
                        zIndex: 1,
                    }}
                />

                <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 2, textAlign: 'center', py: 8 }}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <Typography
                            variant="h1"
                            sx={{
                                color: '#FFFFFF',
                                fontWeight: 700,
                                fontSize: { xs: '2.5rem', md: '4rem' },
                                mb: 2,
                                textShadow: '0 4px 20px rgba(0,206,209,0.3)',
                            }}
                        >
                            Saving Lives Through
                            <br />
                            <span style={{
                                background: 'linear-gradient(90deg, #00CED1 0%, #20B2AA 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}>
                                Blockchain & AI
                            </span>
                        </Typography>

                        <Typography
                            variant="h5"
                            sx={{
                                color: '#B0BEC5',
                                mb: 4,
                                maxWidth: '800px',
                                mx: 'auto',
                                lineHeight: 1.6,
                                fontSize: { xs: '1.1rem', md: '1.4rem' },
                            }}
                        >
                            Transparent, efficient, and intelligent organ donation system powered by blockchain technology and AI-driven matching
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <GlassButton
                                variant="primary"
                                size="large"
                                onClick={() => navigate('/donor/register')}
                                endIcon={<Heart size={20} />}
                                sx={{ fontSize: '1.1rem', px: 5, py: 1.75 }}
                            >
                                Become a Donor
                            </GlassButton>
                            <GlassButton
                                variant="outlined"
                                size="large"
                                onClick={() => navigate('/patient/register')}
                                endIcon={<ArrowRight size={20} />}
                                sx={{ fontSize: '1.1rem', px: 5, py: 1.75 }}
                            >
                                Register as Patient
                            </GlassButton>
                        </Box>


                        <Box
                            onClick={() => {
                                const statsSection = document.getElementById('statistics-section');
                                if (statsSection) {
                                    statsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }
                            }}
                            sx={{
                                mt: 6,
                                cursor: 'pointer',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: 1,
                                transition: 'all 0.3s ease',
                                '&:hover': {
                                    transform: 'translateY(5px)',
                                },
                            }}
                        >
                            <Typography
                                variant="caption"
                                sx={{
                                    color: '#B0BEC5',
                                    fontSize: '0.875rem',
                                    fontWeight: 500,
                                    letterSpacing: 1,
                                }}
                            >
                                Scroll to explore
                            </Typography>
                            <Box
                                sx={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: '50%',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    animation: 'bounce 2s infinite',
                                    '@keyframes bounce': {
                                        '0%, 100%': {
                                            transform: 'translateY(0)',
                                        },
                                        '50%': {
                                            transform: 'translateY(10px)',
                                        },
                                    },
                                }}
                            >
                                <ChevronDown size={24} color="#FFFFFF" />
                            </Box>
                        </Box>
                    </motion.div>
                </Container>
            </Box>


            <Box id="statistics-section" sx={{ bgcolor: '#0F1419', py: 8 }}>
                <Container maxWidth="lg">
                    <Grid container spacing={4}>
                        {[
                            { icon: Users, label: 'Donors Registered', value: stats.donors, color: '#00CED1' },
                            { icon: Heart, label: 'Patients Helped', value: stats.patients, color: '#FF4081' },
                            { icon: CheckCircle2, label: 'Successful Matches', value: stats.matches, color: '#4CAF50' },
                            { icon: Database, label: 'Blockchain Transactions', value: stats.transactions, color: '#9C27B0' }
                        ].map((stat, index) => (
                            <Grid item xs={12} sm={6} md={3} key={index}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 3,
                                            textAlign: 'center',
                                            bgcolor: 'rgba(255,255,255,0.03)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            borderRadius: 3,
                                            transition: 'all 0.3s',
                                            '&:hover': {
                                                transform: 'translateY(-8px)',
                                                boxShadow: `0 12px 32px ${stat.color}40`,
                                                borderColor: stat.color,
                                            },
                                        }}
                                    >
                                        <stat.icon size={40} color={stat.color} style={{ marginBottom: 12 }} />
                                        <Typography
                                            variant="h3"
                                            sx={{
                                                color: stat.color,
                                                fontWeight: 700,
                                                mb: 1,
                                            }}
                                        >
                                            {stat.value.toLocaleString()}
                                        </Typography>
                                        <Typography
                                            variant="body1"
                                            sx={{
                                                color: '#B0BEC5',
                                                fontWeight: 500,
                                            }}
                                        >
                                            {stat.label}
                                        </Typography>
                                    </Paper>
                                </motion.div>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>


            <Box sx={{ bgcolor: '#0A0E1A', py: 10 }}>
                <Container maxWidth="lg">
                    <Typography
                        variant="h2"
                        sx={{
                            color: '#FFFFFF',
                            fontWeight: 700,
                            textAlign: 'center',
                            mb: 6,
                            fontSize: { xs: '2rem', md: '3rem' },
                        }}
                    >
                        How It Works
                    </Typography>

                    <Grid container spacing={4}>
                        {[
                            {
                                icon: Users,
                                title: '1. Register',
                                description: 'Donors, patients, and hospitals create verified accounts on our secure blockchain platform',
                                color: '#00CED1'
                            },
                            {
                                icon: Brain,
                                title: '2. AI Matching',
                                description: 'Our AI analyzes 20+ factors to find the best donor-patient matches with 83.5% accuracy',
                                color: '#9C27B0'
                            },
                            {
                                icon: Shield,
                                title: '3. Blockchain Verification',
                                description: 'Every transaction is recorded immutably on the blockchain for complete transparency',
                                color: '#FF4081'
                            },
                            {
                                icon: Heart,
                                title: '4. Lives Saved',
                                description: 'Successful matches lead to life-saving transplants with full traceability',
                                color: '#4CAF50'
                            }
                        ].map((step, index) => (
                            <Grid item xs={12} md={6} key={index}>
                                <motion.div
                                    initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.15 }}
                                >
                                    <Card
                                        sx={{
                                            height: '100%',
                                            bgcolor: 'rgba(255,255,255,0.03)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            borderRadius: 3,
                                            transition: 'all 0.3s',
                                            '&:hover': {
                                                transform: 'scale(1.02)',
                                                borderColor: step.color,
                                                boxShadow: `0 12px 32px ${step.color}40`,
                                            },
                                        }}
                                    >
                                        <CardContent sx={{ p: 4 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                                <Box
                                                    sx={{
                                                        width: 56,
                                                        height: 56,
                                                        borderRadius: 2,
                                                        bgcolor: `${step.color}20`,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        mr: 2,
                                                    }}
                                                >
                                                    <step.icon size={28} color={step.color} />
                                                </Box>
                                                <Typography
                                                    variant="h5"
                                                    sx={{
                                                        color: step.color,
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {step.title}
                                                </Typography>
                                            </Box>
                                            <Typography
                                                variant="body1"
                                                sx={{
                                                    color: '#B0BEC5',
                                                    lineHeight: 1.7,
                                                }}
                                            >
                                                {step.description}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>


            <Box sx={{ bgcolor: '#0F1419', py: 10 }}>
                <Container maxWidth="lg">
                    <Typography
                        variant="h2"
                        sx={{
                            color: '#FFFFFF',
                            fontWeight: 700,
                            textAlign: 'center',
                            mb: 2,
                            fontSize: { xs: '2rem', md: '3rem' },
                        }}
                    >
                        Why Choose Our Platform
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{
                            color: '#B0BEC5',
                            textAlign: 'center',
                            mb: 6,
                            fontSize: '1.1rem',
                        }}
                    >
                        Advanced technology meets compassionate healthcare
                    </Typography>

                    <Grid container spacing={4}>
                        {[
                            {
                                icon: Shield,
                                title: 'Blockchain Transparency',
                                description: 'Every donation and match is recorded on an immutable ledger, ensuring complete accountability and trust',
                            },
                            {
                                icon: Brain,
                                title: 'AI-Powered Matching',
                                description: 'Machine learning algorithms analyze compatibility factors to maximize successful transplants',
                            },
                            {
                                icon: Clock,
                                title: 'Real-Time Tracking',
                                description: 'Track organ donation status and matching progress in real-time with instant notifications',
                            },
                            {
                                icon: Database,
                                title: 'Secure Storage',
                                description: 'Medical records and donor information secured with enterprise-grade encryption',
                            },
                            {
                                icon: Activity,
                                title: 'Smart Contracts',
                                description: 'Automated verification processes reduce wait times and administrative overhead',
                            },
                            {
                                icon: Sparkles,
                                title: 'High Accuracy',
                                description: 'Our ML models achieve up to 98% accuracy in organ compatibility prediction',
                            },
                        ].map((feature, index) => (
                            <Grid item xs={12} md={4} key={index}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <Card
                                        sx={{
                                            height: '100%',
                                            bgcolor: 'rgba(255,255,255,0.03)',
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            borderRadius: 3,
                                            transition: 'all 0.3s',
                                            '&:hover': {
                                                transform: 'translateY(-8px)',
                                                borderColor: '#00CED1',
                                                boxShadow: '0 12px 32px rgba(0,206,209,0.3)',
                                            },
                                        }}
                                    >
                                        <CardContent sx={{ p: 3 }}>
                                            <Box
                                                sx={{
                                                    width: 48,
                                                    height: 48,
                                                    borderRadius: 2,
                                                    bgcolor: 'rgba(0,206,209,0.15)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    mb: 2,
                                                }}
                                            >
                                                <feature.icon size={24} color="#00CED1" />
                                            </Box>
                                            <Typography
                                                variant="h6"
                                                sx={{
                                                    color: '#FFFFFF',
                                                    fontWeight: 600,
                                                    mb: 1,
                                                }}
                                            >
                                                {feature.title}
                                            </Typography>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    color: '#B0BEC5',
                                                    lineHeight: 1.6,
                                                }}
                                            >
                                                {feature.description}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>


            <Box sx={{ bgcolor: '#0A0E1A', py: 10 }}>
                <Container maxWidth="lg">
                    <Typography
                        variant="h2"
                        sx={{
                            color: '#FFFFFF',
                            fontWeight: 700,
                            textAlign: 'center',
                            mb: 6,
                            fontSize: { xs: '2rem', md: '3rem' },
                        }}
                    >
                        Get Started Today
                    </Typography>

                    <Grid container spacing={4}>
                        {[
                            {
                                title: 'For Donors',
                                description: 'Register to become a life-saving organ donor and make a difference',
                                icon: Heart,
                                buttonText: 'Register as Donor',
                                color: '#00CED1',
                                route: '/donor/register',
                            },
                            {
                                title: 'For Patients',
                                description: 'Join our waiting list and get matched with compatible donors via AI',
                                icon: Users,
                                buttonText: 'Register as Patient',
                                color: '#FF4081',
                                route: '/patient/register',
                            },
                            {
                                title: 'For Hospitals',
                                description: 'Partner with us to manage donations and transplants efficiently',
                                icon: Shield,
                                buttonText: 'Hospital Portal',
                                color: '#9C27B0',
                                route: '/hospital/register',
                            },
                        ].map((cta, index) => (
                            <Grid item xs={12} md={4} key={index}>
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.15 }}
                                >
                                    <Card
                                        sx={{
                                            height: '100%',
                                            bgcolor: `${cta.color}10`,
                                            border: `2px solid ${cta.color}`,
                                            borderRadius: 3,
                                            transition: 'all 0.3s',
                                            '&:hover': {
                                                transform: 'scale(1.05)',
                                                boxShadow: `0 16px 40px ${cta.color}60`,
                                            },
                                        }}
                                    >
                                        <CardContent sx={{ p: 4, textAlign: 'center' }}>
                                            <Box
                                                sx={{
                                                    width: 64,
                                                    height: 64,
                                                    borderRadius: 3,
                                                    bgcolor: `${cta.color}30`,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    mx: 'auto',
                                                    mb: 3,
                                                }}
                                            >
                                                <cta.icon size={32} color={cta.color} />
                                            </Box>
                                            <Typography
                                                variant="h5"
                                                sx={{
                                                    color: '#FFFFFF',
                                                    fontWeight: 600,
                                                    mb: 2,
                                                }}
                                            >
                                                {cta.title}
                                            </Typography>
                                            <Typography
                                                variant="body1"
                                                sx={{
                                                    color: '#B0BEC5',
                                                    mb: 3,
                                                    lineHeight: 1.6,
                                                }}
                                            >
                                                {cta.description}
                                            </Typography>
                                            <GlassButton
                                                variant="primary"
                                                fullWidth
                                                onClick={() => navigate(cta.route)}
                                                sx={{
                                                    py: 1.75,
                                                    fontSize: '1rem',
                                                    borderColor: cta.color,
                                                    '&:hover': {
                                                        borderColor: cta.color,
                                                        boxShadow: `0 8px 24px ${cta.color}40`,
                                                    },
                                                }}
                                                endIcon={<ArrowRight size={20} />}
                                            >
                                                {cta.buttonText}
                                            </GlassButton>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            </Grid>
                        ))}
                    </Grid>
                </Container>
            </Box>


            <Box
                sx={{
                    bgcolor: '#0F1419',
                    py: 4,
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                }}
            >
                <Container maxWidth="lg">
                    <Typography
                        variant="body2"
                        sx={{
                            color: '#B0BEC5',
                            textAlign: 'center',
                        }}
                    >
                        © 2024 Blockchain Organ Donation System.
                    </Typography>
                </Container>
            </Box>
        </Box>
    );
};

export default Home;
