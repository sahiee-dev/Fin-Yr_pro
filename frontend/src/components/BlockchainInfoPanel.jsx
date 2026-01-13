import React, { useState, useEffect } from 'react';
import { Paper, Typography, Box, Chip, Divider } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import LinkIcon from '@mui/icons-material/Link';
import SpeedIcon from '@mui/icons-material/Speed';
import StorageIcon from '@mui/icons-material/Storage';

const BlockchainInfoPanel = () => {
    const [currentBlock, setCurrentBlock] = useState(1547892);
    const [gasPrice, setGasPrice] = useState(25);
    const [networkStatus, setNetworkStatus] = useState('Active');

    useEffect(() => {
        // Simulate new blocks every 15 seconds
        const interval = setInterval(() => {
            setCurrentBlock(prev => prev + 1);
            setGasPrice(prev => Math.max(15, Math.min(50, prev + (Math.random() - 0.5) * 5)));
        }, 15000);

        return () => clearInterval(interval);
    }, []);

    return (
        <Paper sx={{
            p: 2,
            background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
            color: 'white',
            mb: 3
        }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <LinkIcon />
                <Typography variant="h6">Blockchain Network Status</Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <StorageIcon fontSize="small" />
                        <Typography variant="caption">Current Block</Typography>
                    </Box>
                    <Typography variant="h5" fontWeight="bold">
                        #{currentBlock.toLocaleString()}
                    </Typography>
                </Box>

                <Divider orientation="vertical" flexItem sx={{ bgcolor: 'white', opacity: 0.3 }} />

                <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <SpeedIcon fontSize="small" />
                        <Typography variant="caption">Gas Price</Typography>
                    </Box>
                    <Typography variant="h5" fontWeight="bold">
                        {gasPrice.toFixed(1)} Gwei
                    </Typography>
                </Box>

                <Divider orientation="vertical" flexItem sx={{ bgcolor: 'white', opacity: 0.3 }} />

                <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <AccountBalanceWalletIcon fontSize="small" />
                        <Typography variant="caption">Network</Typography>
                    </Box>
                    <Chip
                        label={networkStatus}
                        size="small"
                        sx={{
                            bgcolor: 'success.main',
                            color: 'white',
                            fontWeight: 'bold'
                        }}
                    />
                </Box>
            </Box>

            <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    ⛓️ Connected to Ethereum Network • Block Time: ~15s • Confirmations Required: 6
                </Typography>
            </Box>
        </Paper>
    );
};

export default BlockchainInfoPanel;
