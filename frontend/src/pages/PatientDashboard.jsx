import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Grid, Table, TableBody, TableCell, TableHead, TableRow, Chip, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, IconButton, Divider, Collapse } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Users, RefreshCw, Check, Copy, Link as LinkIcon, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import PageLayout from '../components/layouts/PageLayout';
import GlassCard from '../components/ui/GlassCard';
import GlassInput from '../components/ui/GlassInput';
import GlassButton from '../components/ui/GlassButton';
import BlockchainInfoPanel from '../components/BlockchainInfoPanel';
import BlockchainStatus from '../components/BlockchainStatus';
import MetaMaskSimulation from '../components/MetaMaskSimulation';
import ComplianceBadges from '../components/ComplianceBadges';

const PatientDashboard = () => {
    const [profile, setProfile] = useState(null);
    const [requests, setRequests] = useState([]);
    const [matches, setMatches] = useState([]);
    const [stats, setStats] = useState(null);
    const [hospitals, setHospitals] = useState([]);
    const [hospitalsLoading, setHospitalsLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [newRequest, setNewRequest] = useState({
        organ_type: '',
        hospital_id: '',
        urgency_level: 'normal',
        medical_notes: ''
    });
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

            const [profileRes, requestsRes, matchesRes, statsRes] = await Promise.all([
                axios.get('http://localhost:5001/api/patient/profile', { headers }),
                axios.get('http://localhost:5001/api/patient/requests', { headers }),
                axios.get('http://localhost:5001/api/patient/matches', { headers }),
                axios.get('http://localhost:5001/api/patient/stats', { headers })
            ]);

            setProfile(profileRes.data);
            setRequests(requestsRes.data);
            setMatches(matchesRes.data);
            setStats(statsRes.data);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401) {
                navigate('/patient/login');
            }
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchData();
        setRefreshing(false);
    };

    const handleSubmitRequest = async () => {
        try {
            const token = sessionStorage.getItem('token');
            await axios.post(
                'http://localhost:5001/api/patient/requests',
                newRequest,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setOpenDialog(false);
            setNewRequest({ organ_type: '', hospital_id: '', urgency_level: 'normal', medical_notes: '' });
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'matched': return 'success';
            case 'pending': return 'warning';
            case 'rejected': return 'error';
            default: return 'default';
        }
    };

    const getUrgencyColor = (urgency) => {
        switch (urgency) {
            case 'critical': return 'error';
            case 'urgent': return 'warning';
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
                                Patient Dashboard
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
                                    startIcon={<Users size={18} />}
                                >
                                    Request Organ Transplant
                                </GlassButton>
                            </Box>
                        </Box>
                    </Box>

                    {/* Profile Information Section */}
                    <GlassCard sx={{ mb: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                            <Check size={24} color="#2196F3" />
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
                                    <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Organ Needed</Typography>
                                    <Box sx={{ mt: 0.5 }}>
                                        {profile.organ_needed ? (
                                            <Chip
                                                label={profile.organ_needed}
                                                sx={{
                                                    background: 'rgba(156, 39, 176, 0.15)',
                                                    color: '#CE93D8',
                                                    border: '1px solid rgba(156, 39, 176, 0.3)',
                                                }}
                                            />
                                        ) : (
                                            <Typography sx={{ color: '#B0BEC5' }}>Not specified</Typography>
                                        )}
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

                    {/* Matched Donors Section */}
                    {matches.length > 0 && (
                        <GlassCard
                            sx={{
                                mb: 4,
                                background: 'rgba(76, 175, 80, 0.1)',
                                border: '2px solid rgba(76, 175, 80, 0.3)',
                            }}
                        >
                            <Typography variant="h6" sx={{ color: '#4CAF50', fontWeight: 700, mb: 3 }}>
                                🎉 Matched Donors Found!
                            </Typography>
                            <Divider sx={{ mb: 2, borderColor: 'rgba(76, 175, 80, 0.2)' }} />
                            <Box sx={{ overflowX: 'auto' }}>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(76,175,80,0.2)' }}>
                                                Donor Blood Group
                                            </TableCell>
                                            <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(76,175,80,0.2)' }}>
                                                Organ Type
                                            </TableCell>
                                            <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(76,175,80,0.2)' }}>
                                                Match Date
                                            </TableCell>
                                            <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(76,175,80,0.2)' }}>
                                                Status
                                            </TableCell>
                                            <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(76,175,80,0.2)' }}>
                                                Blockchain Verification
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {matches.map((match) => (
                                            <TableRow key={match.id} sx={{ borderBottom: '1px solid rgba(76,175,80,0.1)' }}>
                                                <TableCell>
                                                    <Chip label={match.donor_blood_group} size="small" color="error" />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip label={match.organ_type} color="secondary" />
                                                </TableCell>
                                                <TableCell sx={{ color: '#B0BEC5' }}>
                                                    {new Date(match.matched_date).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip label="Matched" color="success" />
                                                </TableCell>
                                                <TableCell>
                                                    {match.blockchain_hash ? (
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <Check size={16} color="#4CAF50" />
                                                            <Typography
                                                                variant="caption"
                                                                sx={{
                                                                    fontFamily: 'monospace',
                                                                    background: 'rgba(76, 175, 80, 0.2)',
                                                                    color: '#81C784',
                                                                    p: 0.5,
                                                                    borderRadius: 1,
                                                                }}
                                                            >
                                                                {match.blockchain_hash.substring(0, 16)}...
                                                            </Typography>
                                                        </Box>
                                                    ) : (
                                                        <Chip label="Pending" size="small" />
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Box>
                        </GlassCard>
                    )}

                    {/* Transplant Requests Section */}
                    <GlassCard sx={{ mb: 4 }}>
                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 3 }}>
                            My Transplant Requests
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
                                            Urgency Level
                                        </TableCell>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Request Date
                                        </TableCell>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Status
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {requests.map((request) => (
                                        <TableRow
                                            key={request.id}
                                            sx={{
                                                '&:hover': { background: 'rgba(255, 255, 255, 0.05)' },
                                                borderBottom: '1px solid rgba(255,255,255,0.05)',
                                            }}
                                        >
                                            <TableCell sx={{ color: '#FFFFFF' }}>
                                                <Chip
                                                    label={request.organ_type}
                                                    sx={{
                                                        background: 'rgba(156, 39, 176, 0.15)',
                                                        color: '#CE93D8',
                                                        border: '1px solid rgba(156, 39, 176, 0.3)',
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={request.urgency_level}
                                                    color={getUrgencyColor(request.urgency_level)}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell sx={{ color: '#B0BEC5' }}>
                                                {new Date(request.request_date).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={request.status}
                                                    color={getStatusColor(request.status)}
                                                    size="small"
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {requests.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center" sx={{ color: '#B0BEC5', py: 4 }}>
                                                No transplant requests submitted yet
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </Box>
                    </GlassCard>

                    {/* Request Organ Dialog */}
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
                                <Users size={24} color="#FFFFFF" />
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    Request Organ Transplant
                                </Typography>
                            </Box>
                        </DialogTitle>
                        <DialogContent sx={{ mt: 2 }}>
                            <GlassInput
                                select
                                label="Select Hospital"
                                value={newRequest.hospital_id}
                                onChange={(e) => setNewRequest({ ...newRequest, hospital_id: e.target.value })}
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
                                value={newRequest.organ_type}
                                onChange={(e) => setNewRequest({ ...newRequest, organ_type: e.target.value })}
                                sx={{ mb: 2 }}
                            >
                                {['Heart', 'Liver', 'Kidney', 'Lungs', 'Pancreas', 'Cornea'].map((organ) => (
                                    <MenuItem key={organ} value={organ}>{organ}</MenuItem>
                                ))}
                            </GlassInput>
                            <GlassInput
                                select
                                label="Urgency Level"
                                value={newRequest.urgency_level}
                                onChange={(e) => setNewRequest({ ...newRequest, urgency_level: e.target.value })}
                                sx={{ mb: 2 }}
                            >
                                <MenuItem value="normal">Normal</MenuItem>
                                <MenuItem value="urgent">Urgent</MenuItem>
                                <MenuItem value="critical">Critical</MenuItem>
                            </GlassInput>
                            <GlassInput
                                multiline
                                rows={4}
                                label="Medical Notes"
                                value={newRequest.medical_notes}
                                onChange={(e) => setNewRequest({ ...newRequest, medical_notes: e.target.value })}
                            />
                        </DialogContent>
                        <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            <GlassButton variant="outlined" onClick={() => setOpenDialog(false)}>
                                Cancel
                            </GlassButton>
                            <GlassButton
                                variant="primary"
                                onClick={handleSubmitRequest}
                                disabled={!newRequest.organ_type || !newRequest.hospital_id}
                            >
                                Submit Request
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
                                                background: 'rgba(33, 150, 243, 0.1)',
                                                border: '2px solid rgba(33, 150, 243, 0.3)',
                                                borderRadius: 3,
                                                textAlign: 'center',
                                            }}
                                        >
                                            <Typography variant="h2" sx={{ color: '#2196F3', fontWeight: 700 }}>
                                                {stats?.total_requests || 0}
                                            </Typography>
                                            <Typography variant="h6" sx={{ color: '#B0BEC5', mt: 1 }}>
                                                Active Requests
                                            </Typography>
                                            <Divider sx={{ my: 2, borderColor: 'rgba(33, 150, 243, 0.2)' }} />
                                            <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                                                Waiting for Matches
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

export default PatientDashboard;
