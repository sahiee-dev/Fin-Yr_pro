import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const BlockchainVisualizer = ({ hash, compact = false }) => {
    // Only display part of the hash for a cleaner UI
    const displayHash = hash ? (
        compact ?
            `${hash.substring(0, 10)}...${hash.substring(hash.length - 10)}` :
            hash
    ) : 'No hash available';

    // Generate a color based on the hash (just for visual distinction)
    const getHashColor = () => {
        if (!hash) return '#f0f0f0';
        // Just use the first 6 chars after 0x as a color
        return `#${hash.substring(2, 8)}`;
    };

    return (
        <Paper
            elevation={1}
            sx={{
                p: compact ? 0.5 : 1.5,
                borderRadius: 1,
                border: '1px solid #e0e0e0',
                bgcolor: 'rgba(0, 230, 0, 0.05)',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Decorative blockchain "block" visual */}
            <Box sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '4px',
                height: '100%',
                bgcolor: getHashColor(),
            }} />

            <Typography
                variant={compact ? "caption" : "body2"}
                sx={{
                    fontFamily: 'monospace',
                    ml: 1,
                    wordBreak: compact ? 'normal' : 'break-all',
                    whiteSpace: compact ? 'nowrap' : 'normal',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                }}
            >
                {displayHash}
            </Typography>

            {!compact && (
                <Typography variant="caption" sx={{
                    display: 'block',
                    mt: 1,
                    color: 'text.secondary',
                    fontSize: '0.7rem'
                }}>
                    Verified on Ethereum Blockchain
                </Typography>
            )}
        </Paper>
    );
};

export default BlockchainVisualizer; 