import React from 'react';
import { Button } from '@mui/material';
import { toast } from 'react-hot-toast';

const RefreshButton = ({ onRefresh, label = 'Refresh', color = 'primary', variant = 'outlined' }) => {
    const handleRefresh = async () => {
        try {
            await onRefresh();
            toast.success('Data refreshed successfully');
        } catch (error) {
            console.error('Error refreshing data:', error);
            toast.error('Failed to refresh data');
        }
    };

    return (
        <Button
            variant={variant}
            color={color}
            onClick={handleRefresh}
            startIcon={
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                    <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
                </svg>
            }
        >
            {label}
        </Button>
    );
};

export default RefreshButton; 