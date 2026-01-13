import React from 'react';
import LiquidButton from './LiquidButton';

/**
 * GlassButton - Wrapper that uses LiquidButton with backwards compatibility
 */
const GlassButton = ({
    children,
    variant = 'primary',
    size = 'medium',
    fullWidth = false,
    startIcon,
    endIcon,
    onClick,
    disabled = false,
    type = 'button',
    sx = {},
    ...props
}) => {
    // Map old size to new size
    const sizeMap = {
        small: 'sm',
        medium: 'lg',
        large: 'xl',
    };

    const liquidSize = sizeMap[size] || 'lg';

    const wrapperStyle = {
        display: fullWidth ? 'block' : 'inline-block',
        width: fullWidth ? '100%' : 'auto',
        ...sx,
    };

    const buttonStyle = fullWidth ? { width: '100%' } : {};

    return (
        <div style={wrapperStyle}>
            <LiquidButton
                onClick={onClick}
                disabled={disabled}
                type={type}
                size={liquidSize}
                style={buttonStyle}
                {...props}
            >
                {startIcon && (
                    <span style={{ marginRight: '8px', display: 'inline-flex', alignItems: 'center' }}>
                        {startIcon}
                    </span>
                )}
                {children}
                {endIcon && (
                    <span style={{ marginLeft: '8px', display: 'inline-flex', alignItems: 'center' }}>
                        {endIcon}
                    </span>
                )}
            </LiquidButton>
        </div>
    );
};

export default GlassButton;
