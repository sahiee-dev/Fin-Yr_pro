import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Table, TableBody, TableCell, TableHead, TableRow, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Grid } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Eye, Shield, Link as LinkIcon } from 'lucide-react';
import PageLayout from '../components/layouts/PageLayout';
import GlassCard from '../components/ui/GlassCard';
import GlassButton from '../components/ui/GlassButton';
import BlockchainInfoPanel from '../components/BlockchainInfoPanel';

const TransactionLog = () => {
    const [transplants, setTransplants] = useState([]);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchTransplants();
    }, []);

    const fetchTransplants = async () => {
        try {
            const token = sessionStorage.getItem('token');
            const res = await axios.get('http://localhost:5001/api/hospital/transplantations', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTransplants(res.data);
        } catch (err) {
            console.error(err);
            if (err.response?.status === 401) {
                navigate('/hospital/login');
            }
        }
    };

    const handleViewDetails = (transplant) => {
        setSelectedTransaction(transplant);
        setDialogOpen(true);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'success';
            case 'scheduled': return 'info';
            case 'in_progress': return 'warning';
            case 'cancelled': return 'error';
            default: return 'default';
        }
    };

    return (
        <PageLayout showLightRays={true} lightRaysOpacity={0.4}>
            <Box sx={{ minHeight: '100vh', pt: 12, pb: 6 }}>
                <Container maxWidth="lg">
                    {/* Header */}
                    <Box sx={{ mb: 4 }}>
                        <Typography variant="h3" sx={{ color: '#FFFFFF', fontWeight: 700, mb: 1 }}>
                            Transaction Log
                        </Typography>
                        <Typography variant="body1" sx={{ color: '#B0BEC5' }}>
                            View all blockchain-verified organ transplantation transactions
                        </Typography>
                    </Box>

                    {/* Transactions Table */}
                    <GlassCard>
                        <Box sx={{ overflowX: 'auto' }}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Transaction ID
                                        </TableCell>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Organ Type
                                        </TableCell>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Status
                                        </TableCell>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Date
                                        </TableCell>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Blockchain Hash
                                        </TableCell>
                                        <TableCell sx={{ color: '#FFFFFF', fontWeight: 600, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                            Actions
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {transplants.map((transplant) => (
                                        <TableRow
                                            key={transplant.id}
                                            sx={{
                                                '&:hover': {
                                                    background: 'rgba(255, 255, 255, 0.05)',
                                                },
                                                borderBottom: '1px solid rgba(255,255,255,0.05)',
                                            }}
                                        >
                                            <TableCell sx={{ color: '#FFFFFF' }}>
                                                <Chip
                                                    label={`TX-${transplant.id.toString().padStart(6, '0')}`}
                                                    size="small"
                                                    sx={{
                                                        background: 'rgba(255, 255, 255, 0.1)',
                                                        color: '#FFFFFF',
                                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ color: '#FFFFFF' }}>{transplant.organ_type}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={transplant.status}
                                                    color={getStatusColor(transplant.status)}
                                                    size="small"
                                                    sx={{ textTransform: 'capitalize' }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ color: '#B0BEC5' }}>
                                                {new Date(transplant.transplant_date).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell sx={{ color: '#B0BEC5', fontFamily: 'monospace', fontSize: '0.85rem' }}>
                                                {transplant.blockchain_hash?.substring(0, 16)}...
                                            </TableCell>
                                            <TableCell>
                                                <IconButton
                                                    onClick={() => handleViewDetails(transplant)}
                                                    sx={{
                                                        color: 'rgba(255, 255, 255, 0.7)',
                                                        '&:hover': {
                                                            color: '#FFFFFF',
                                                            background: 'rgba(255, 255, 255, 0.1)',
                                                        },
                                                    }}
                                                >
                                                    <Eye size={20} />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Box>
                    </GlassCard>

                    {/* Transaction Details Dialog */}
                    <Dialog
                        open={dialogOpen}
                        onClose={() => setDialogOpen(false)}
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
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Shield size={24} color="#FFFFFF" />
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                    Transaction Details
                                </Typography>
                            </Box>
                        </DialogTitle>
                        <DialogContent sx={{ mt: 2 }}>
                            {selectedTransaction && (
                                <Grid container spacing={2.5}>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Transaction ID</Typography>
                                        <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                            TX-{selectedTransaction.id.toString().padStart(6, '0')}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Organ Type</Typography>
                                        <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                            {selectedTransaction.organ_type}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Status</Typography>
                                        <Box sx={{ mt: 0.5 }}>
                                            <Chip
                                                label={selectedTransaction.status}
                                                color={getStatusColor(selectedTransaction.status)}
                                                sx={{ textTransform: 'capitalize' }}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Date</Typography>
                                        <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                            {new Date(selectedTransaction.transplant_date).toLocaleString()}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={12}>
                                        <Typography variant="caption" sx={{ color: '#B0BEC5' }}>Blockchain Hash</Typography>
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                color: '#FFFFFF',
                                                fontFamily: 'monospace',
                                                fontSize: '0.85rem',
                                                wordBreak: 'break-all',
                                                mt: 0.5,
                                            }}
                                        >
                                            {selectedTransaction.blockchain_hash}
                                        </Typography>
                                    </Grid>
                                    {selectedTransaction.blockchain_hash && (
                                        <Grid item xs={12}>
                                            <BlockchainInfoPanel hash={selectedTransaction.blockchain_hash} />
                                        </Grid>
                                    )}
                                </Grid>
                            )}
                        </DialogContent>
                        <DialogActions sx={{ p: 2.5, borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                            <GlassButton variant="outlined" onClick={() => setDialogOpen(false)}>
                                Close
                            </GlassButton>
                        </DialogActions>
                    </Dialog>
                </Container>
            </Box>
        </PageLayout>
    );
};

export default TransactionLog;
