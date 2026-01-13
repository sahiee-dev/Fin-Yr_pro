import React, { useState, useEffect } from 'react';
import {
    Container, Grid, Typography, Box, Table, TableBody, TableCell, TableHead, TableRow,
    Tabs, Tab, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
    MenuItem, Alert, CircularProgress, Card, CardContent, Avatar, Collapse
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { Eye, CheckCircle, XCircle, Hospital, Clock, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { isBloodCompatible, getCompatibilityScore, getBloodGroupColor } from '../utils/bloodCompatibility';
import PageLayout from '../components/layouts/PageLayout';
import GlassCard from '../components/ui/GlassCard';
import GlassInput from '../components/ui/GlassInput';
import GlassButton from '../components/ui/GlassButton';
import BlockchainInfoPanel from '../components/BlockchainInfoPanel';
import MetaMaskSimulation from '../components/MetaMaskSimulation';
import ComplianceBadges from '../components/ComplianceBadges';
import AIMatchingIndicator from '../components/AIMatchingIndicator';

const HospitalDashboard = () => {
    const [activeTab, setActiveTab] = useState(0);
    const [analytics, setAnalytics] = useState(null);
    const [pendingDonors, setPendingDonors] = useState([]);
    const [donations, setDonations] = useState([]);
    const [patients, setPatients] = useState([]);
    const [approvedDonors, setApprovedDonors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [detailDialog, setDetailDialog] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [draggedDonor, setDraggedDonor] = useState(null);
    const [aiMatches, setAiMatches] = useState([]);
    const [aiLoading, setAiLoading] = useState(false);
    const [selectedMatch, setSelectedMatch] = useState(null);
    const [matchDetailDialog, setMatchDetailDialog] = useState(false);
    const [blockchainExpanded, setBlockchainExpanded] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = sessionStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [analyticsRes, pendingDonorsRes, donationsRes, patientsRes, approvedDonorsRes] = await Promise.all([
                axios.get('http://localhost:5001/api/hospital/analytics', { headers }),
                axios.get('http://localhost:5001/api/hospital/donors/pending', { headers }),
                axios.get('http://localhost:5001/api/hospital/donations?status=pending', { headers }),
                axios.get('http://localhost:5001/api/hospital/patients', { headers }),
                axios.get('http://localhost:5001/api/hospital/donors/approved', { headers })
            ]);

            setAnalytics(analyticsRes.data);
            setPendingDonors(pendingDonorsRes.data);
            setDonations(donationsRes.data);
            setPatients(patientsRes.data);
            setApprovedDonors(approvedDonorsRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401) {
                navigate('/hospital/login');
            }
        }
    };

    const fetchAIMatches = async () => {
        setAiLoading(true);
        try {
            const token = sessionStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            const response = await axios.get('http://localhost:5001/api/hospital/potential-matches', { headers });
            setAiMatches(response.data.matches || []);
        } catch (err) {
            console.error('Error fetching AI matches:', err);
            setAiMatches([]);
        } finally {
            setAiLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 3) {
            fetchAIMatches();
        }
    }, [activeTab]);

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchData();
        if (activeTab === 3) {
            await fetchAIMatches();
        }
        setRefreshing(false);
    };

    const triggerConfetti = () => {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

        function randomInRange(min, max) {
            return Math.random() * (max - min) + min;
        }

        const interval = setInterval(function () {
            const timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) {
                return clearInterval(interval);
            }
            const particleCount = 50 * (timeLeft / duration);
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
        }, 250);
    };

    const handleViewDetails = (user, type) => {
        setSelectedUser({ ...user, type });
        setDetailDialog(true);
    };

    const handleApproveDonor = async (donorId) => {
        try {
            const token = sessionStorage.getItem('token');
            await axios.post(`http://localhost:5001/api/hospital/donors/${donorId}/approve`, {}, { headers: { Authorization: `Bearer ${token}` } });
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const handleApproveDonation = async (donationId) => {
        try {
            const token = sessionStorage.getItem('token');
            await axios.post(`http://localhost:5001/api/hospital/donations/${donationId}/approve`, {}, { headers: { Authorization: `Bearer ${token}` } });
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const handleRejectDonation = async (donationId) => {
        try {
            const token = sessionStorage.getItem('token');
            await axios.post(`http://localhost:5001/api/hospital/donations/${donationId}/reject`, { reason: 'Medical incompatibility' }, { headers: { Authorization: `Bearer ${token}` } });
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const handleDragStart = (donor, organ) => {
        setDraggedDonor({ ...donor, organ });
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = async (patient) => {
        if (!draggedDonor) return;

        if (!isBloodCompatible(draggedDonor.blood_group, patient.blood_group)) {
            alert(`❌ Blood Incompatible!\n\nDonor: ${draggedDonor.blood_group}\nPatient: ${patient.blood_group}\n\nThis match cannot proceed.`);
            setDraggedDonor(null);
            return;
        }

        if (draggedDonor.organ !== patient.organ_needed) {
            alert(`❌ Organ Mismatch!\n\nDonor Organ: ${draggedDonor.organ}\nPatient Needs: ${patient.organ_needed}`);
            setDraggedDonor(null);
            return;
        }

        const score = getCompatibilityScore(draggedDonor, patient);
        const confirmed = window.confirm(
            `✅ Compatible Match Found!\n\n` +
            `Donor: ${draggedDonor.name} (${draggedDonor.blood_group})\n` +
            `Patient: ${patient.patient_name} (${patient.blood_group})\n` +
            `Organ: ${draggedDonor.organ}\n` +
            `Compatibility Score: ${score}/100\n\n` +
            `Proceed with matching?`
        );

        if (confirmed) {
            try {
                const token = sessionStorage.getItem('token');
                const donationRes = await axios.get('http://localhost:5001/api/hospital/donations?status=approved', { headers: { Authorization: `Bearer ${token}` } });
                const donation = donationRes.data.find(d => d.donor_id === draggedDonor.id && d.organ_type === draggedDonor.organ);

                if (donation) {
                    await axios.post('http://localhost:5001/api/hospital/match', {
                        donation_id: donation.id,
                        patient_id: patient.patient_id,
                        request_id: patient.request_id
                    }, { headers: { Authorization: `Bearer ${token}` } });

                    triggerConfetti();
                    setTimeout(() => {
                        alert('🎉 SUCCESS!\n\nCase Closed Successfully!\nTransplantation recorded on blockchain.');
                        fetchData();
                    }, 1000);
                }
            } catch (err) {
                console.error(err);
                alert('Error creating match. Please try again.');
            }
        }
        setDraggedDonor(null);
    };

    if (loading) {
        return (
            <PageLayout showLightRays={true} lightRaysOpacity={0.4}>
                <Container sx={{ pt: 12 }}>
                    <Typography sx={{ color: '#FFFFFF' }}>Loading...</Typography>
                </Container>
            </PageLayout>
        );
    }

    return (
        <PageLayout showLightRays={true} lightRaysOpacity={0.4}>
            <Box sx={{ minHeight: '100vh', pt: 12, pb: 6 }}>
                <Container maxWidth="xl">
                    {/* Header */}
                    <Box sx={{ mb: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h3" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                                Hospital Dashboard
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                <IconButton
                                    onClick={handleRefresh}
                                    disabled={refreshing}
                                    sx={{ color: 'rgba(255, 255, 255, 0.7)', '&:hover': { color: '#FFFFFF', background: 'rgba(255, 255, 255, 0.1)' } }}
                                >
                                    <RefreshCw size={20} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
                                </IconButton>
                                <GlassButton variant="secondary" onClick={() => navigate('/hospital/transactions')} startIcon={<Clock size={18} />}>
                                    View Transaction Log
                                </GlassButton>
                            </Box>
                        </Box>
                    </Box>

                    {/* Analytics Cards */}
                    <Box sx={{ mb: 4 }}>
                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 3 }}>Hospital Analytics</Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={3}>
                                <GlassCard sx={{ background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%)', border: '1px solid rgba(102, 126, 234, 0.3)' }}>
                                    <Typography variant="h6" sx={{ color: '#B19CD9', mb: 1 }}>Pending Donors</Typography>
                                    <Typography variant="h3" sx={{ color: '#FFFFFF', fontWeight: 700 }}>{pendingDonors.length}</Typography>
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Awaiting Approval</Typography>
                                </GlassCard>
                            </Grid>
                            <Grid item xs={12} md={3}>
                                <GlassCard sx={{ background: 'linear-gradient(135deg, rgba(240, 147, 251, 0.2) 0%, rgba(245, 87, 108, 0.2) 100%)', border: '1px solid rgba(240, 147, 251, 0.3)' }}>
                                    <Typography variant="h6" sx={{ color: '#F6A5C0', mb: 1 }}>Pending Donations</Typography>
                                    <Typography variant="h3" sx={{ color: '#FFFFFF', fontWeight: 700 }}>{analytics?.donations?.pending || 0}</Typography>
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Awaiting Review</Typography>
                                </GlassCard>
                            </Grid>
                            <Grid item xs={12} md={3}>
                                <GlassCard sx={{ background: 'linear-gradient(135deg, rgba(79, 172, 254, 0.2) 0%, rgba(0, 242, 254, 0.2) 100%)', border: '1px solid rgba(79, 172, 254, 0.3)' }}>
                                    <Typography variant="h6" sx={{ color: '#81D4FA', mb: 1 }}>Approved Donations</Typography>
                                    <Typography variant="h3" sx={{ color: '#FFFFFF', fontWeight: 700 }}>{analytics?.donations?.approved || 0}</Typography>
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Ready for Matching</Typography>
                                </GlassCard>
                            </Grid>
                            <Grid item xs={12} md={3}>
                                <GlassCard sx={{ background: 'linear-gradient(135deg, rgba(67, 233, 123, 0.2) 0%, rgba(56, 249, 215, 0.2) 100%)', border: '1px solid rgba(67, 233, 123, 0.3)' }}>
                                    <Typography variant="h6" sx={{ color: '#80DEEA', mb: 1 }}>Completed Transplants</Typography>
                                    <Typography variant="h3" sx={{ color: '#FFFFFF', fontWeight: 700 }}>{analytics?.transplantations?.completed || 0}</Typography>
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Successfully Completed</Typography>
                                </GlassCard>
                            </Grid>
                        </Grid>
                    </Box>

                    {/* Management Tabs */}
                    <GlassCard sx={{ mb: 3, p: 0 }}>
                        <Tabs
                            value={activeTab}
                            onChange={(e, v) => setActiveTab(v)}
                            sx={{
                                '& .MuiTab-root': { color: '#B0BEC5', fontWeight: 600 },
                                '& .Mui-selected': { color: '#FFFFFF' },
                                '& .MuiTabs-indicator': { backgroundColor: '#FFFFFF' },
                            }}
                        >
                            <Tab label={`Pending Donors (${pendingDonors.length})`} />
                            <Tab label={`Pending Donations (${donations.length})`} />
                            <Tab label={`Patients Waiting (${patients.length})`} />
                            <Tab label="🎯 AI-Powered Matching" />
                        </Tabs>
                    </GlassCard>

                    {/* Tab 0: Pending Donors */}
                    {activeTab === 0 && (
                        <GlassCard>
                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 2 }}>Donors Pending Approval</Typography>
                            <Typography variant="body2" sx={{ color: '#B0BEC5', mb: 3 }}>
                                Review and approve donors before they can submit organ donations
                            </Typography>
                            <Box sx={{ overflowX: 'auto' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            {['Name', 'Blood Group', 'Age', 'Gender', 'Mobile', 'Actions'].map((header) => (
                                                <TableCell key={header} sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                                    {header}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {pendingDonors.map((donor) => (
                                            <TableRow key={donor.id} sx={{ '&:hover': { background: 'rgba(255, 255, 255, 0.05)' }, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <TableCell sx={{ color: '#FFFFFF' }}>{donor.name}</TableCell>
                                                <TableCell>
                                                    <Chip label={donor.blood_group} size="small" sx={{ bgcolor: getBloodGroupColor(donor.blood_group), color: 'white' }} />
                                                </TableCell>
                                                <TableCell sx={{ color: '#B0BEC5' }}>{donor.age}</TableCell>
                                                <TableCell sx={{ color: '#B0BEC5' }}>{donor.gender}</TableCell>
                                                <TableCell sx={{ color: '#B0BEC5' }}>{donor.mobile_number}</TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <IconButton size="small" onClick={() => handleViewDetails(donor, 'donor')} sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                                            <Eye size={18} />
                                                        </IconButton>
                                                        <GlassButton variant="primary" size="small" onClick={() => handleApproveDonor(donor.id)}>
                                                            Approve
                                                        </GlassButton>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {pendingDonors.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={6} align="center" sx={{ color: '#B0BEC5', py: 4 }}>No pending donors</TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </Box>
                        </GlassCard>
                    )}

                    {/* Tab 1: Pending Donations */}
                    {activeTab === 1 && (
                        <GlassCard>
                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 3 }}>Pending Organ Donations</Typography>
                            <Box sx={{ overflowX: 'auto' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            {['Donor Name', 'Blood Group', 'Organ Type', 'Age', 'Actions'].map((header) => (
                                                <TableCell key={header} sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                                    {header}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {donations.map((donation) => (
                                            <TableRow key={donation.id} sx={{ '&:hover': { background: 'rgba(255, 255, 255, 0.05)' }, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <TableCell sx={{ color: '#FFFFFF' }}>{donation.donor_name}</TableCell>
                                                <TableCell>
                                                    <Chip label={donation.donor_blood_group} size="small" sx={{ bgcolor: getBloodGroupColor(donation.donor_blood_group), color: 'white' }} />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip label={donation.organ_type} sx={{ background: 'rgba(156, 39, 176, 0.15)', color: '#CE93D8', border: '1px solid rgba(156, 39, 176, 0.3)' }} />
                                                </TableCell>
                                                <TableCell sx={{ color: '#B0BEC5' }}>{donation.donor_age}</TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <IconButton size="small" onClick={() => handleViewDetails(donation, 'donation')} sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                                            <Eye size={18} />
                                                        </IconButton>
                                                        <GlassButton variant="primary" size="small" onClick={() => handleApproveDonation(donation.id)}>
                                                            Approve
                                                        </GlassButton>
                                                        <GlassButton variant="outlined" size="small" onClick={() => handleRejectDonation(donation.id)} sx={{ borderColor: 'rgba(244, 67, 54, 0.5)', color: '#FF5252' }}>
                                                            Reject
                                                        </GlassButton>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {donations.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={5} align="center" sx={{ color: '#B0BEC5', py: 4 }}>No pending donations</TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </Box>
                        </GlassCard>
                    )}

                    {/* Tab 2: Patients Waiting */}
                    {activeTab === 2 && (
                        <GlassCard>
                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 3 }}>Patients Waiting for Organs</Typography>
                            <Box sx={{ overflowX: 'auto' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            {['Patient Name', 'Blood Group', 'Organ Needed', 'Urgency', 'Age', 'Actions'].map((header) => (
                                                <TableCell key={header} sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                                    {header}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {patients.map((patient) => (
                                            <TableRow key={patient.request_id} sx={{ '&:hover': { background: 'rgba(255, 255, 255, 0.05)' }, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <TableCell sx={{ color: '#FFFFFF' }}>{patient.patient_name}</TableCell>
                                                <TableCell>
                                                    <Chip label={patient.blood_group} size="small" sx={{ bgcolor: getBloodGroupColor(patient.blood_group), color: 'white' }} />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip label={patient.organ_needed} sx={{ background: 'rgba(156, 39, 176, 0.15)', color: '#CE93D8', border: '1px solid rgba(156, 39, 176, 0.3)' }} />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={patient.urgency_level}
                                                        color={patient.urgency_level === 'critical' ? 'error' : patient.urgency_level === 'urgent' ? 'warning' : 'default'}
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ color: '#B0BEC5' }}>{patient.age}</TableCell>
                                                <TableCell>
                                                    <IconButton size="small" onClick={() => handleViewDetails(patient, 'patient')} sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                                        <Eye size={18} />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {patients.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={6} align="center" sx={{ color: '#B0BEC5', py: 4 }}>No patients waiting</TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </Box>
                        </GlassCard>
                    )}

                    {/* Tab 3: AI Matching & Drag-Drop */}
                    {activeTab === 3 && (
                        <Box>
                            {/* AI Recommendations */}
                            <GlassCard sx={{ mb: 3, background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%)', border: '1px solid rgba(102, 126, 234, 0.3)' }}>
                                <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 2 }}>
                                    🤖 AI-Powered Match Recommendations
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#B0BEC5', mb: 3 }}>
                                    Machine learning models analyze donor-patient compatibility based on blood type, age, weight, organ health, and medical history.
                                </Typography>

                                {aiLoading ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <CircularProgress size={24} sx={{ color: '#FFFFFF' }} />
                                        <Typography sx={{ color: '#FFFFFF' }}>Analyzing potential matches...</Typography>
                                    </Box>
                                ) : aiMatches.length > 0 ? (
                                    <>
                                        <Alert severity="success" sx={{ mb: 3, background: 'rgba(76, 175, 80, 0.2)', border: '1px solid rgba(76, 175, 80, 0.3)', color: '#FFFFFF' }}>
                                            <strong>✅ Found {aiMatches.length} AI-recommended matches!</strong> Click "View Details" to see full compatibility analysis.
                                        </Alert>
                                        <Grid container spacing={2}>
                                            {aiMatches.slice(0, 6).map((match, idx) => (
                                                <Grid item xs={12} md={6} lg={4} key={idx}>
                                                    <GlassCard sx={{ '&:hover': { transform: 'scale(1.02)' }, transition: 'all 0.2s' }}>
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                            <Typography variant="subtitle1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                                                Match #{idx + 1}
                                                            </Typography>
                                                            <Chip
                                                                label={`${Math.round(match.compatibility_score)}% Match`}
                                                                color={match.compatibility_score >= 80 ? 'success' : match.compatibility_score >= 60 ? 'warning' : 'error'}
                                                                size="small"
                                                            />
                                                        </Box>
                                                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                                                            <Box sx={{ flex: 1, textAlign: 'center', p: 1.5, background: 'rgba(33, 150, 243, 0.1)', border: '1px solid rgba(33, 150, 243, 0.3)', borderRadius: 2 }}>
                                                                <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Donor</Typography>
                                                                <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 600, mt: 0.5 }}>{match.donor_name}</Typography>
                                                                <Chip label={match.donor_blood} size="small" sx={{ mt: 1, bgcolor: getBloodGroupColor(match.donor_blood), color: 'white' }} />
                                                            </Box>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', color: '#FFFFFF' }}>→</Box>
                                                            <Box sx={{ flex: 1, textAlign: 'center', p: 1.5, background: 'rgba(156, 39, 176, 0.1)', border: '1px solid rgba(156, 39, 176, 0.3)', borderRadius: 2 }}>
                                                                <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Patient</Typography>
                                                                <Typography variant="body2" sx={{ color: '#FFFFFF', fontWeight: 600, mt: 0.5 }}>{match.patient_name}</Typography>
                                                                <Chip label={match.patient_blood} size="small" sx={{ mt: 1, bgcolor: getBloodGroupColor(match.patient_blood), color: 'white' }} />
                                                            </Box>
                                                        </Box>
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                            <Chip label={match.organ_type} sx={{ background: 'rgba(156, 39, 176, 0.15)', color: '#CE93D8', border: '1px solid rgba(156, 39, 176, 0.3)' }} size="small" />
                                                            <Typography variant="caption" sx={{ color: '#B0BEC5' }}>
                                                                {match.explanation?.score_category || 'AI Predicted'}
                                                            </Typography>
                                                        </Box>
                                                        <GlassButton
                                                            variant="outlined"
                                                            fullWidth
                                                            size="small"
                                                            onClick={() => { setSelectedMatch(match); setMatchDetailDialog(true); }}
                                                        >
                                                            View Details
                                                        </GlassButton>
                                                    </GlassCard>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    </>
                                ) : (
                                    <Alert severity="info" sx={{ background: 'rgba(33, 150, 243, 0.2)', border: '1px solid rgba(33, 150, 243, 0.3)', color: '#FFFFFF' }}>
                                        No AI matches available. Make sure there are approved donors and waiting patients in the system.
                                    </Alert>
                                )}
                            </GlassCard>

                            <Alert severity="info" sx={{ mb: 3, background: 'rgba(33, 150, 243, 0.1)', border: '1px solid rgba(33, 150, 243, 0.3)', color: '#FFFFFF' }}>
                                <strong>Drag & Drop Matching:</strong> Drag a donor card and drop it onto a compatible patient card to create a match.
                            </Alert>

                            <Grid container spacing={3}>
                                {/* Donors Column */}
                                <Grid item xs={12} md={6}>
                                    <GlassCard sx={{ background: 'rgba(33, 150, 243, 0.05)', border: '1px solid rgba(33, 150, 243, 0.2)' }}>
                                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 3 }}>Available Donors</Typography>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                            {approvedDonors.map((donor) =>
                                                donor.available_organs.map((organ, idx) => (
                                                    <Card
                                                        key={`${donor.id}-${idx}`}
                                                        draggable
                                                        onDragStart={() => handleDragStart(donor, organ)}
                                                        sx={{
                                                            cursor: 'grab',
                                                            background: 'rgba(255, 255, 255, 0.05)',
                                                            backdropFilter: 'blur(10px)',
                                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                                            '&:active': { cursor: 'grabbing' },
                                                            '&:hover': { transform: 'scale(1.02)', background: 'rgba(255, 255, 255, 0.08)' },
                                                            transition: 'all 0.2s',
                                                        }}
                                                    >
                                                        <CardContent>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                                <Avatar sx={{ bgcolor: getBloodGroupColor(donor.blood_group) }}>{donor.name.charAt(0)}</Avatar>
                                                                <Box sx={{ flexGrow: 1 }}>
                                                                    <Typography variant="h6" sx={{ color: '#FFFFFF' }}>{donor.name}</Typography>
                                                                    <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                                                                        <Chip label={donor.blood_group} size="small" sx={{ bgcolor: getBloodGroupColor(donor.blood_group), color: 'white' }} />
                                                                        <Chip label={organ} size="small" sx={{ background: 'rgba(156, 39, 176, 0.15)', color: '#CE93D8', border: '1px solid rgba(156, 39, 176, 0.3)' }} />
                                                                        <Chip label={`Age: ${donor.age}`} size="small" sx={{ background: 'rgba(255, 255, 255, 0.1)', color: '#B0BEC5', border: '1px solid rgba(255, 255, 255, 0.2)' }} />
                                                                    </Box>
                                                                </Box>
                                                            </Box>
                                                        </CardContent>
                                                    </Card>
                                                ))
                                            )}
                                            {approvedDonors.length === 0 && (
                                                <Typography sx={{ color: '#B0BEC5', textAlign: 'center', py: 4 }}>No approved donors available</Typography>
                                            )}
                                        </Box>
                                    </GlassCard>
                                </Grid>

                                {/* Patients Column */}
                                <Grid item xs={12} md={6}>
                                    <GlassCard sx={{ background: 'rgba(156, 39, 176, 0.05)', border: '1px solid rgba(156, 39, 176, 0.2)' }}>
                                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 3 }}>Waiting Patients</Typography>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                            {patients.map((patient) => (
                                                <Card
                                                    key={patient.request_id}
                                                    onDragOver={handleDragOver}
                                                    onDrop={() => handleDrop(patient)}
                                                    sx={{
                                                        border: '2px dashed rgba(156, 39, 176, 0.5)',
                                                        background: 'rgba(255, 255, 255, 0.05)',
                                                        backdropFilter: 'blur(10px)',
                                                        '&:hover': { borderColor: 'rgba(156, 39, 176, 0.8)', background: 'rgba(156, 39, 176, 0.1)' },
                                                        transition: 'all 0.2s',
                                                    }}
                                                >
                                                    <CardContent>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                            <Avatar sx={{ bgcolor: getBloodGroupColor(patient.blood_group) }}>{patient.patient_name.charAt(0)}</Avatar>
                                                            <Box sx={{ flexGrow: 1 }}>
                                                                <Typography variant="h6" sx={{ color: '#FFFFFF' }}>{patient.patient_name}</Typography>
                                                                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                                                                    <Chip label={patient.blood_group} size="small" sx={{ bgcolor: getBloodGroupColor(patient.blood_group), color: 'white' }} />
                                                                    <Chip label={patient.organ_needed} size="small" sx={{ background: 'rgba(156, 39, 176, 0.15)', color: '#CE93D8', border: '1px solid rgba(156, 39, 176, 0.3)' }} />
                                                                    <Chip
                                                                        label={patient.urgency_level}
                                                                        color={patient.urgency_level === 'critical' ? 'error' : patient.urgency_level === 'urgent' ? 'warning' : 'default'}
                                                                        size="small"
                                                                    />
                                                                </Box>
                                                            </Box>
                                                        </Box>
                                                    </CardContent>
                                                </Card>
                                            ))}
                                            {patients.length === 0 && (
                                                <Typography sx={{ color: '#B0BEC5', textAlign: 'center', py: 4 }}>No patients waiting</Typography>
                                            )}
                                        </Box>
                                    </GlassCard>
                                </Grid>
                            </Grid>
                        </Box>
                    )}

                    {/* User Details Dialog */}
                    <Dialog
                        open={detailDialog}
                        onClose={() => setDetailDialog(false)}
                        maxWidth="md"
                        fullWidth
                        PaperProps={{
                            sx: {
                                background: 'rgba(10, 14, 26, 0.95)',
                                backdropFilter: 'blur(20px)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: 3,
                            },
                        }}
                    >
                        <DialogTitle sx={{ color: '#FFFFFF', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            {selectedUser?.type === 'donor' && 'Donor Details'}
                            {selectedUser?.type === 'patient' && 'Patient Details'}
                            {selectedUser?.type === 'donation' && 'Donation Details'}
                        </DialogTitle>
                        <DialogContent sx={{ mt: 2 }}>
                            {selectedUser && (
                                <Grid container spacing={2.5}>
                                    <Grid item xs={12}>
                                        <Box sx={{ p: 2, background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 2 }}>
                                            <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 2 }}>Personal Information</Typography>
                                            <Typography sx={{ color: '#B0BEC5', mb: 1 }}><strong style={{ color: '#FFFFFF' }}>Name:</strong> {selectedUser.name || selectedUser.donor_name || selectedUser.patient_name}</Typography>
                                            <Typography sx={{ color: '#B0BEC5', mb: 1 }}><strong style={{ color: '#FFFFFF' }}>Blood Group:</strong> {selectedUser.blood_group || selectedUser.donor_blood_group}</Typography>
                                            <Typography sx={{ color: '#B0BEC5', mb: 1 }}><strong style={{ color: '#FFFFFF' }}>Age:</strong> {selectedUser.age || selectedUser.donor_age}</Typography>
                                            <Typography sx={{ color: '#B0BEC5', mb: 1 }}><strong style={{ color: '#FFFFFF' }}>Gender:</strong> {selectedUser.gender}</Typography>
                                            {selectedUser.mobile_number && (
                                                <Typography sx={{ color: '#B0BEC5', mb: 1 }}><strong style={{ color: '#FFFFFF' }}>Mobile:</strong> {selectedUser.mobile_number}</Typography>
                                            )}
                                            {selectedUser.address && (
                                                <Typography sx={{ color: '#B0BEC5' }}><strong style={{ color: '#FFFFFF' }}>Address:</strong> {selectedUser.address}</Typography>
                                            )}
                                        </Box>
                                    </Grid>
                                    {selectedUser.medical_history && (
                                        <Grid item xs={12}>
                                            <Box sx={{ p: 2, background: 'rgba(255, 152, 0, 0.1)', border: '1px solid rgba(255, 152, 0, 0.3)', borderRadius: 2 }}>
                                                <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 1 }}>Medical History</Typography>
                                                <Typography sx={{ color: '#B0BEC5' }}>{selectedUser.medical_history || selectedUser.medical_notes}</Typography>
                                            </Box>
                                        </Grid>
                                    )}
                                    {selectedUser.blockchain_address && (
                                        <Grid item xs={12}>
                                            <Box sx={{ p: 2, background: 'rgba(76, 175, 80, 0.1)', border: '1px solid rgba(76, 175, 80, 0.3)', borderRadius: 2 }}>
                                                <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 1 }}>Blockchain Information</Typography>
                                                <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Blockchain Address:</Typography>
                                                <Box sx={{ mt: 1, p: 1.5, background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 1, fontFamily: 'monospace', color: '#FFFFFF', fontSize: '0.85rem', wordBreak: 'break-all' }}>
                                                    {selectedUser.blockchain_address}
                                                </Box>
                                            </Box>
                                        </Grid>
                                    )}
                                </Grid>
                            )}
                        </DialogContent>
                        <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            <GlassButton variant="outlined" onClick={() => setDetailDialog(false)}>Close</GlassButton>
                        </DialogActions>
                    </Dialog>

                    {/* AI Match Details Dialog */}
                    <Dialog
                        open={matchDetailDialog}
                        onClose={() => setMatchDetailDialog(false)}
                        maxWidth="md"
                        fullWidth
                        PaperProps={{
                            sx: {
                                background: 'rgba(10, 14, 26, 0.95)',
                                backdropFilter: 'blur(20px)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: 3,
                            },
                        }}
                    >
                        <DialogTitle sx={{ color: '#FFFFFF', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            AI Match Analysis
                        </DialogTitle>
                        <DialogContent sx={{ mt: 2 }}>
                            {selectedMatch && (
                                <Box>
                                    <AIMatchingIndicator score={selectedMatch.compatibility_score} explanation={selectedMatch.explanation} />
                                </Box>
                            )}
                        </DialogContent>
                        <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            <GlassButton variant="outlined" onClick={() => setMatchDetailDialog(false)}>Close</GlassButton>
                        </DialogActions>
                    </Dialog>

                    {/* Blockchain Section */}
                    <GlassCard sx={{ mt: 4 }}>
                        <Box
                            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                            onClick={() => setBlockchainExpanded(!blockchainExpanded)}
                        >
                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>🔗 Blockchain Details</Typography>
                            <IconButton size="small" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                                {blockchainExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                            </IconButton>
                        </Box>
                        <Collapse in={blockchainExpanded}>
                            <Box sx={{ mt: 3 }}>
                                <Grid container spacing={3}>
                                    <Grid item xs={12}>
                                        <BlockchainInfoPanel />
                                    </Grid>
                                    <Grid item xs={12} md={8}>
                                        <MetaMaskSimulation />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                        <ComplianceBadges />
                                    </Grid>
                                </Grid>
                            </Box>
                        </Collapse>
                    </GlassCard>
                </Container>
            </Box>
        </PageLayout>
    );
};

export default HospitalDashboard;
