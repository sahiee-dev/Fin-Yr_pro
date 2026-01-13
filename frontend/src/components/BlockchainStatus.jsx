import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Chip, LinearProgress } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';

const BlockchainStatus = ({ hash, timestamp, status = 'confirmed' }) => {
    const [confirmations, setConfirmations] = useState(0);
    const [blockTime, setBlockTime] = useState(0);
    const [isProcessing, setIsProcessing] = useState(status === 'pending');

    useEffect(() => {
        if (status === 'pending') {
            // Simulate blockchain confirmation process (15 seconds)
            const interval = setInterval(() => {
                setBlockTime(prev => {
                    if (prev >= 15) {
                        setIsProcessing(false);
                        clearInterval(interval);
                        return 15;
                    }
                    return prev + 1;
                });
            }, 1000);

            // Simulate confirmations
            const confInterval = setInterval(() => {
                setConfirmations(prev => {
                    if (prev >= 6) {
                        clearInterval(confInterval);
                        return 6;
                    }
                    return prev + 1;
                });
            }, 2500);

            return () => {
                clearInterval(interval);
                clearInterval(confInterval);
            };
        } else {
            setConfirmations(6);
            setBlockTime(15);
        }
    }, [status]);

    const progress = (blockTime / 15) * 100;

    return (
        <Paper sx={{ p: 2, bgcolor: isProcessing ? 'warning.50' : 'success.50', border: '1px solid', borderColor: isProcessing ? 'warning.main' : 'success.main' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                {isProcessing ? (
                    <PendingIcon color="warning" />
                ) : (
                    <CheckCircleIcon color="success" />
                )}
                <Typography variant="subtitle2" fontWeight="bold">
                    {isProcessing ? 'Processing on Blockchain...' : 'Confirmed on Blockchain'}
                </Typography>
            </Box>

            {hash && (
                <Box sx={{ mb: 1 }}>
                    <Typography variant="caption" color="textSecondary">Transaction Hash:</Typography>
                    <Box sx={{
                        bgcolor: 'white',
                        p: 1,
                        borderRadius: 1,
                        fontFamily: 'monospace',
                        fontSize: '0.75rem',
                        wordBreak: 'break-all',
                        border: '1px solid',
                        borderColor: 'grey.300'
                    }}>
                        {hash}
                    </Box>
                </Box>
            )}

            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                <Chip
                    icon={<CheckCircleIcon />}
                    label={`${confirmations}/6 Confirmations`}
                    size="small"
                    color={confirmations >= 6 ? 'success' : 'warning'}
                />
                <Chip
                    icon={<AccessTimeIcon />}
                    label={`Block Time: ${blockTime}s`}
                    size="small"
                    color={isProcessing ? 'warning' : 'success'}
                />
                {timestamp && (
                    <Chip
                        label={new Date(timestamp).toLocaleString()}
                        size="small"
                        variant="outlined"
                    />
                )}
            </Box>

            {isProcessing && (
                <Box sx={{ mt: 2 }}>
                    <Typography variant="caption" color="textSecondary">
                        Mining block... {Math.floor(progress)}%
                    </Typography>
                    <LinearProgress variant="determinate" value={progress} sx={{ mt: 0.5 }} />
                </Box>
            )}
        </Paper>
    );
};

export default BlockchainStatus;
