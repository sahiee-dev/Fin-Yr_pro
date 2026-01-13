import React from 'react';
import { Box } from '@mui/material';
import LightRays from '../LightRays/LightRays';

const PageLayout = ({
    children,
    showLightRays = true,
    lightRaysOpacity = 0.4,
    lightRaysConfig = {},
    sx = {},
    ...props
}) => {
    return (
        <Box
            sx={{
                minHeight: '100vh',
                background: 'linear-gradient(to bottom, #0A0E1A 0%, #1A2233 100%)',
                position: 'relative',
                overflow: 'hidden',
                ...sx,
            }}
            {...props}
        >
            {/* LightRays Background */}
            {showLightRays && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        opacity: lightRaysOpacity,
                        pointerEvents: 'none',
                    }}
                >
                    <LightRays
                        raysOrigin="top-center"
                        raysColor="#FFFFFF"
                        raysSpeed={1.0}
                        lightSpread={0.8}
                        rayLength={1.5}
                        followMouse={false}
                        noiseAmount={0.05}
                        distortion={0.03}
                        {...lightRaysConfig}
                    />
                </Box>
            )}

            {/* Content */}
            <Box sx={{ position: 'relative', zIndex: 1 }}>
                {children}
            </Box>
        </Box>
    );
};

export default PageLayout;
