import React, { useState, useEffect } from 'react';
import { Paper, Box, Typography, Button, Chip, Avatar } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import web3Service from '../services/web3Service';

const MetaMaskSimulation = () => {
    const [connected, setConnected] = useState(false);
    const [account, setAccount] = useState(null);
    const [balance, setBalance] = useState('0');

    useEffect(() => {
        checkConnection();
    }, []);

    const checkConnection = async () => {
        const isConnected = await web3Service.init();
        if (isConnected) {
            setConnected(true);
            setAccount(web3Service.currentAccount);
            const bal = await web3Service.getBalance(web3Service.currentAccount);
            setBalance(parseFloat(bal).toFixed(4));
        }
    };

    const handleConnect = async () => {
        await checkConnection();
    };

    if (connected) {
        return (
            <Paper sx={{
                p: 2,
                mb: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: 'success.main' }}>
                            <CheckCircleIcon />
                        </Avatar>
                        <Box>
                            <Typography variant="subtitle2">Wallet Connected</Typography>
                            <Typography variant="caption" sx={{ fontFamily: 'monospace' }}>
                                {account?.substring(0, 6)}...{account?.substring(account.length - 4)}
                            </Typography>
                        </Box>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="h6">{balance} ETH</Typography>
                        <Chip
                            label="Ganache Network"
                            size="small"
                            sx={{ bgcolor: 'rgba(255,255,255,0.2)', color: 'white' }}
                        />
                    </Box>
                </Box>
            </Paper>
        );
    }

    return (
        <Paper sx={{ p: 2, mb: 2, border: '2px dashed', borderColor: 'primary.main' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <AccountBalanceWalletIcon color="primary" fontSize="large" />
                    <Box>
                        <Typography variant="subtitle1">Connect Wallet</Typography>
                        <Typography variant="caption" color="textSecondary">
                            Connect to interact with blockchain
                        </Typography>
                    </Box>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AccountBalanceWalletIcon />}
                    onClick={handleConnect}
                >
                    Connect Wallet
                </Button>
            </Box>
        </Paper>
    );
};

export default MetaMaskSimulation;
