import React from 'react';
import { Box } from '@mui/material';
import GlowingEffect from '../effects/GlowingEffect';

const GlassCard = ({
    children,
    hover = false,
    noPadding = false,
    glow = true,
    glowProps = {},
    sx = {},
    ...props
}) => {
    const baseStyles = {
        position: 'relative',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 4,
        backdropFilter: 'blur(10px)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
        p: noPadding ? 0 : 3,
        transition: 'all 0.3s ease',
    };

    const hoverStyles = hover ? {
        '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 12px 40px rgba(255, 255, 255, 0.1)',
            borderColor: 'rgba(255, 255, 255, 0.2)',
        },
    } : {};

    const defaultGlowProps = {
        spread: 40,
        disabled: !glow,
        proximity: 80,
        inactiveZone: 0.6,
        borderWidth: 2,
        ...glowProps,
    };

    return (
        <Box
            sx={{
                ...baseStyles,
                ...hoverStyles,
                ...sx,
            }}
            {...props}
        >
            {glow && <GlowingEffect {...defaultGlowProps} />}
            {children}
        </Box>
    );
};

export default GlassCard;
