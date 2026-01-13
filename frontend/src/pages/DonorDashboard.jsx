import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Grid, Table, TableBody, TableCell, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, Alert, IconButton, Divider, Collapse } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Heart, RefreshCw, Check, Copy, Link as LinkIcon, ChevronDown, ChevronUp } from 'lucide-react';
import PageLayout from '../components/layouts/PageLayout';
import GlassCard from '../components/ui/GlassCard';
import GlassInput from '../components/ui/GlassInput';
import GlassButton from '../components/ui/GlassButton';
import BlockchainInfoPanel from '../components/BlockchainInfoPanel';
import BlockchainStatus from '../components/BlockchainStatus';
import MetaMaskSimulation from '../components/MetaMaskSimulation';
import ComplianceBadges from '../components/ComplianceBadges';

const DonorDashboard = () => {
    const [profile, setProfile] = useState(null);
    const [donations, setDonations] = useState([]);
    const [stats, setStats] = useState(null);
    const [hospitals, setHospitals] = useState([]);
    const [hospitalsLoading, setHospitalsLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [newDonation, setNewDonation] = useState({ organ_type: '', hospital_id: '', medical_notes: '' });
    const [blockchainExpanded, setBlockchainExpanded] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
        fetchHospitals();
    }, []);

    const fetchHospitals = async () => {
        try {
            setHospitalsLoading(true);
            const response = await axios.get('http://localhost:5001/api/auth/hospitals');
            console.log('Fetched hospitals:', response.data);
            setHospitals(response.data || []);
        } catch (err) {
            console.error('Error fetching hospitals:', err);
            setHospitals([]);
        } finally {
            setHospitalsLoading(false);
        }
    };

    const handleOpenDialog = () => {
        fetchHospitals();  // Refetch hospitals every time dialog opens
        setOpenDialog(true);
    };

    const fetchData = async () => {
        try {
            const token = sessionStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [profileRes, donationsRes, statsRes] = await Promise.all([
                axios.get('http://localhost:5001/api/donor/profile', { headers }),
                axios.get('http://localhost:5001/api/donor/donations', { headers }),
                axios.get('http://localhost:5001/api/donor/stats', { headers })
            ]);

            setProfile(profileRes.data);
            setDonations(donationsRes.data);
            setStats(statsRes.data);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401) {
                navigate('/donor/login');
            }
        }
    };

    const handleSubmitDonation = async () => {
        try {
            const token = sessionStorage.getItem('token');
            await axios.post(
                'http://localhost:5001/api/donor/donations',
                newDonation,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setOpenDialog(false);
            setNewDonation({ organ_type: '', hospital_id: '', medical_notes: '' });
            fetchData();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Error submitting donation');
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': return 'success';
            case 'pending': return 'warning';
            case 'rejected': return 'error';
            case 'matched': return 'info';
            default: return 'default';
        }
    };

    if (!profile) {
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
                <Container maxWidth="lg">
                    {/* Header Section */}
                    <Box sx={{ mb: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h3" sx={{ color: '#FFFFFF', fontWeight: 700 }}>
                                Donor Dashboard
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                <IconButton
                                    onClick={handleRefresh}
                                    disabled={refreshing}
                                    sx={{
                                        color: 'rgba(255, 255, 255, 0.7)',
                                        '&:hover': { color: '#FFFFFF', background: 'rgba(255, 255, 255, 0.1)' },
                                    }}
                                >
                                    <RefreshCw size={20} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
                                </IconButton>
                                <GlassButton
                                    variant="primary"
                                    onClick={handleOpenDialog}
                                    disabled={!profile.is_approved}
                                    startIcon={<Heart size={18} />}
                                >
                                    Submit New Donation
                                </GlassButton>
                            </Box>
                        </Box>
                        {!profile.is_approved && (
                            <Alert
                                severity="warning"
                                sx={{
                                    background: 'rgba(255, 152, 0, 0.1)',
                                    border: '1px solid rgba(255, 152, 0, 0.3)',
                                    color: '#FFFFFF',
                                    '& .MuiAlert-icon': { color: 'rgba(255, 152, 0, 0.8)' },
                                }}
                            >
                                Your account is pending hospital approval. You can submit donations once approved.
                            </Alert>
                        )}
                    </Box>

                    {/* Profile Information Section */}
                    <GlassCard sx={{ mb: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                            {profile.is_approved ? (
                                <Check size={24} color="#4CAF50" />
                            ) : (
                                <RefreshCw size={24} color="#FF9800" />
                            )}
                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                Personal Information
                            </Typography>
                        </Box>
                        <Divider sx={{ mb: 3, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ mb: 2.5 }}>
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Name</Typography>
                                    <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                        {profile.name}
                                    </Typography>
                                </Box>
                                <Box sx={{ mb: 2.5 }}>
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Blood Group</Typography>
                                    <Box sx={{ mt: 0.5 }}>
                                        <Chip
                                            label={profile.blood_group}
                                            sx={{
                                                background: 'rgba(244, 67, 54, 0.15)',
                                                color: '#FF5252',
                                                border: '1px solid rgba(244, 67, 54, 0.3)',
                                                fontWeight: 600,
                                            }}
                                        />
                                    </Box>
                                </Box>
                                <Box>
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Age</Typography>
                                    <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                        {profile.age} years
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ mb: 2.5 }}>
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Gender</Typography>
                                    <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                        {profile.gender}
                                    </Typography>
                                </Box>
                                <Box sx={{ mb: 2.5 }}>
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Mobile Number</Typography>
                                    <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                        {profile.mobile_number}
                                    </Typography>
                                </Box>
                                <Box>
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Approval Status</Typography>
                                    <Box sx={{ mt: 0.5 }}>
                                        <Chip
                                            label={profile.is_approved ? 'Approved by Hospital' : 'Pending Hospital Approval'}
                                            color={profile.is_approved ? 'success' : 'warning'}
                                        />
                                    </Box>
                                </Box>
                            </Grid>
                            {profile.blockchain_address && (
                                <Grid item xs={12}>
                                    <Divider sx={{ my: 2, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                        <LinkIcon size={16} color="#B0BEC5" />
                                        <Typography variant="caption" sx={{ color: '#B0BEC5' }}>
                                            Blockchain Address
                                        </Typography>
                                    </Box>
                                    <Box
                                        sx={{
                                            p: 1.5,
                                            background: 'rgba(255, 255, 255, 0.05)',
                                            border: '1px solid rgba(255, 255, 255, 0.1)',
                                            borderRadius: 2,
                                            fontFamily: 'monospace',
                                            fontSize: '0.875rem',
                                            color: '#FFFFFF',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            wordBreak: 'break-all',
                                        }}
                                    >
                                        <Box component="span" sx={{ flexGrow: 1 }}>
                                            {profile.blockchain_address}
                                        </Box>
                                        <IconButton
                                            size="small"
                                            onClick={() => navigator.clipboard.writeText(profile.blockchain_address)}
                                            sx={{
                                                color: 'rgba(255, 255, 255, 0.7)',
                                                ml: 1,
                                                '&:hover': { color: '#FFFFFF' },
                                            }}
                                        >
                                            <Copy size={16} />
                                        </IconButton>
                                    </Box>
                                </Grid>
                            )}
                        </Grid>
                    </GlassCard>

                    {/* Donations History Section */}
                    <GlassCard>
                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 3 }}>
                            My Donations
                        </Typography>
                        <Divider sx={{ mb: 2, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                        <Box sx={{ overflowX: 'auto' }}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Organ Type
                                        </TableCell>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Status
                                        </TableCell>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Submission Date
                                        </TableCell>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Blockchain Verification
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {donations.map((donation) => (
                                        <TableRow
                                            key={donation.id}
                                            sx={{
                                                '&:hover': { background: 'rgba(255, 255, 255, 0.05)' },
                                                borderBottom: '1px solid rgba(255,255,255,0.05)',
                                            }}
                                        >
                                            <TableCell sx={{ color: '#FFFFFF' }}>
                                                <Chip
                                                    label={donation.organ_type}
                                                    sx={{
                                                        background: 'rgba(156, 39, 176, 0.15)',
                                                        color: '#CE93D8',
                                                        border: '1px solid rgba(156, 39, 176, 0.3)',
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={donation.status}
                                                    color={getStatusColor(donation.status)}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell sx={{ color: '#B0BEC5' }}>
                                                {new Date(donation.submission_date).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                {donation.blockchain_hash ? (
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Check size={16} color="#4CAF50" />
                                                        <Typography
                                                            variant="caption"
                                                            sx={{
                                                                fontFamily: 'monospace',
                                                                background: 'rgba(76, 175, 80, 0.1)',
                                                                color: '#81C784',
                                                                p: 0.5,
                                                                borderRadius: 1,
                                                            }}
                                                        >
                                                            {donation.blockchain_hash.substring(0, 16)}...
                                                        </Typography>
                                                    </Box>
                                                ) : (
                                                    <Chip label="Pending" size="small" />
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {donations.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center" sx={{ color: '#B0BEC5', py: 4 }}>
                                                No donations submitted yet
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </Box>
                    </GlassCard>

                    {/* Submit Donation Dialog */}
                    <Dialog
                        open={openDialog}
                        onClose={() => setOpenDialog(false)}
                        maxWidth="sm"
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
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Heart size={24} color="#FFFFFF" />
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    Submit New Organ Donation
                                </Typography>
                            </Box>
                        </DialogTitle>
                        <DialogContent sx={{ mt: 2 }}>
                            <GlassInput
                                select
                                label="Select Hospital"
                                value={newDonation.hospital_id}
                                onChange={(e) => setNewDonation({ ...newDonation, hospital_id: e.target.value })}
                                sx={{ mb: 2 }}
                                required
                                disabled={hospitalsLoading}
                            >
                                {hospitalsLoading ? (
                                    <MenuItem value="" disabled>Loading hospitals...</MenuItem>
                                ) : hospitals.length === 0 ? (
                                    <MenuItem value="" disabled>No hospitals available - please register a hospital first</MenuItem>
                                ) : (
                                    hospitals.map((hospital) => (
                                        <MenuItem key={hospital.id} value={hospital.id}>
                                            {hospital.name}
                                        </MenuItem>
                                    ))
                                )}
                            </GlassInput>
                            <GlassInput
                                select
                                label="Organ Type"
                                value={newDonation.organ_type}
                                onChange={(e) => setNewDonation({ ...newDonation, organ_type: e.target.value })}
                                sx={{ mb: 2 }}
                            >
                                {['Heart', 'Liver', 'Kidney', 'Lungs', 'Pancreas', 'Cornea'].map((organ) => (
                                    <MenuItem key={organ} value={organ}>{organ}</MenuItem>
                                ))}
                            </GlassInput>
                            <GlassInput
                                multiline
                                rows={4}
                                label="Medical Notes"
                                value={newDonation.medical_notes}
                                onChange={(e) => setNewDonation({ ...newDonation, medical_notes: e.target.value })}
                            />
                        </DialogContent>
                        <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            <GlassButton variant="outlined" onClick={() => setOpenDialog(false)}>
                                Cancel
                            </GlassButton>
                            <GlassButton
                                variant="primary"
                                onClick={handleSubmitDonation}
                                disabled={!newDonation.organ_type || !newDonation.hospital_id}
                            >
                                Submit
                            </GlassButton>
                        </DialogActions>
                    </Dialog>

                    {/* Blockchain Section */}
                    <GlassCard sx={{ mt: 4 }}>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                cursor: 'pointer',
                            }}
                            onClick={() => setBlockchainExpanded(!blockchainExpanded)}
                        >
                            <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                🔗 Blockchain Details
                            </Typography>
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
                                        <Box
                                            sx={{
                                                p: 3,
                                                background: 'rgba(76, 175, 80, 0.1)',
                                                border: '2px solid rgba(76, 175, 80, 0.3)',
                                                borderRadius: 3,
                                                textAlign: 'center',
                                            }}
                                        >
                                            <Typography variant="h2" sx={{ color: '#4CAF50', fontWeight: 700 }}>
                                                {stats?.total_donations || 0}
                                            </Typography>
                                            <Typography variant="h6" sx={{ color: '#B0BEC5', mt: 1 }}>
                                                Total Donations
                                            </Typography>
                                            <Divider sx={{ my: 2, borderColor: 'rgba(76, 175, 80, 0.2)' }} />
                                            <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                                                Lives Potentially Saved
                                            </Typography>
                                        </Box>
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

export default DonorDashboard;
