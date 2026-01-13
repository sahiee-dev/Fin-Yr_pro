import React from 'react';
import { Box, Paper, Typography, Chip, Grid } from '@mui/material';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SecurityIcon from '@mui/icons-material/Security';
import GppGoodIcon from '@mui/icons-material/GppGood';
import PolicyIcon from '@mui/icons-material/Policy';

const ComplianceBadges = () => {
    const badges = [
        {
            icon: <VerifiedUserIcon />,
            label: 'HIPAA Compliant',
            color: '#4CAF50',
            description: 'Health Insurance Portability and Accountability Act'
        },
        {
            icon: <SecurityIcon />,
            label: 'GDPR Certified',
            color: '#2196F3',
            description: 'General Data Protection Regulation'
        },
        {
            icon: <GppGoodIcon />,
            label: 'SOC 2 Type II',
            color: '#9C27B0',
            description: 'Service Organization Control'
        },
        {
            icon: <PolicyIcon />,
            label: 'ISO 27001',
            color: '#FF9800',
            description: 'Information Security Management'
        }
    ];

    return (
        <Paper sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <VerifiedUserIcon color="success" />
                Security & Compliance
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                Our system meets the highest standards for healthcare data security and privacy
            </Typography>
            <Grid container spacing={2}>
                {badges.map((badge, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index}>
                        <Box sx={{
                            p: 2,
                            bgcolor: 'white',
                            borderRadius: 2,
                            border: '2px solid',
                            borderColor: badge.color,
                            textAlign: 'center',
                            transition: 'transform 0.2s',
                            '&:hover': {
                                transform: 'translateY(-4px)',
                                boxShadow: 3
                            }
                        }}>
                            <Box sx={{ color: badge.color, mb: 1 }}>
                                {React.cloneElement(badge.icon, { fontSize: 'large' })}
                            </Box>
                            <Typography variant="subtitle2" fontWeight="bold">
                                {badge.label}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                                {badge.description}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                                <Chip
                                    label="Certified"
                                    size="small"
                                    sx={{
                                        bgcolor: badge.color,
                                        color: 'white',
                                        fontWeight: 'bold'
                                    }}
                                />
                            </Box>
                        </Box>
                    </Grid>
                ))}
            </Grid>
            <Box sx={{ mt: 2, p: 2, bgcolor: 'info.50', borderRadius: 1 }}>
                <Typography variant="caption" color="textSecondary">
                    🔒 All medical data is encrypted with AES-256 encryption and stored on blockchain for immutability.
                    Regular security audits conducted by independent third parties.
                </Typography>
            </Box>
        </Paper>
    );
};

export default ComplianceBadges;
