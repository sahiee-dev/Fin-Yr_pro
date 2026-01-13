import React, { forwardRef } from 'react';

// Glass Filter SVG Component - Creates the liquid distortion effect
function GlassFilter() {
    return (
        <svg style={{ position: 'absolute', width: 0, height: 0 }}>
            <defs>
                <filter
                    id="container-glass"
                    x="0%"
                    y="0%"
                    width="100%"
                    height="100%"
                    colorInterpolationFilters="sRGB"
                >
                    <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.05 0.05"
                        numOctaves="1"
                        seed="1"
                        result="turbulence"
                    />
                    <feGaussianBlur in="turbulence" stdDeviation="2" result="blurredNoise" />
                    <feDisplacementMap
                        in="SourceGraphic"
                        in2="blurredNoise"
                        scale="70"
                        xChannelSelector="R"
                        yChannelSelector="B"
                        result="displaced"
                    />
                    <feGaussianBlur in="displaced" stdDeviation="4" result="finalBlur" />
                    <feComposite in="finalBlur" in2="finalBlur" operator="over" />
                </filter>
            </defs>
        </svg>
    );
}

// Liquid Button Component with Pure CSS
export const LiquidButton = forwardRef(({
    children,
    onClick,
    disabled = false,
    type = 'button',
    size = 'lg',
    className = '',
    style = {},
    ...props
}, ref) => {
    // Size configurations - Made larger for better visibility
    const sizes = {
        sm: { height: '40px', padding: '0 20px', fontSize: '14px' },
        default: { height: '48px', padding: '0 24px', fontSize: '16px' },
        lg: { height: '52px', padding: '0 32px', fontSize: '17px' },
        xl: { height: '56px', padding: '0 40px', fontSize: '18px' },
        xxl: { height: '64px', padding: '0 48px', fontSize: '20px' },
    };

    const sizeStyle = sizes[size] || sizes.xl; // Default to xl for bigger buttons

    // Complex shadow effects for liquid glass look
    const lightShadow = `
        0 0 6px rgba(0,0,0,0.03),
        0 2px 6px rgba(0,0,0,0.08),
        inset 3px 3px 0.5px -3px rgba(0,0,0,0.9),
        inset -3px -3px 0.5px -3px rgba(0,0,0,0.85),
        inset 1px 1px 1px -0.5px rgba(0,0,0,0.6),
        inset -1px -1px 1px -0.5px rgba(0,0,0,0.6),
        inset 0 0 6px 6px rgba(0,0,0,0.12),
        inset 0 0 2px 2px rgba(0,0,0,0.06),
        0 0 12px rgba(255,255,255,0.15)
    `;

    const darkShadow = `
        0 0 8px rgba(0,0,0,0.03),
        0 2px 6px rgba(0,0,0,0.08),
        inset 3px 3px 0.5px -3.5px rgba(255,255,255,0.09),
        inset -3px -3px 0.5px -3.5px rgba(255,255,255,0.85),
        inset 1px 1px 1px -0.5px rgba(255,255,255,0.6),
        inset -1px -1px 1px -0.5px rgba(255,255,255,0.6),
        inset 0 0 6px 6px rgba(255,255,255,0.12),
        inset 0 0 2px 2px rgba(255,255,255,0.06),
        0 0 12px rgba(0,0,0,0.15)
    `;

    const buttonStyle = {
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        ...sizeStyle,
        borderRadius: '8px',
        border: 'none',
        background: 'transparent',
        color: '#FFFFFF',
        fontWeight: 600,
        lineHeight: '1',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 300ms ease',
        opacity: disabled ? 0.5 : 1,
        outline: 'none',
        whiteSpace: 'nowrap',
        textAlign: 'center',
        verticalAlign: 'middle',
        ...style,
    };

    const glassBackgroundStyle = {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        borderRadius: '9999px', // Full rounded
        boxShadow: darkShadow,
        transition: 'all 300ms ease',
        pointerEvents: 'none',
        zIndex: 0,
    };

    const backdropFilterStyle = {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        borderRadius: '8px',
        isolation: 'isolate',
        zIndex: -1,
        filter: 'url(#container-glass)',
        pointerEvents: 'none',
    };

    const contentStyle = {
        position: 'relative',
        zIndex: 10,
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: '1',
    };

    return (
        <>
            <GlassFilter />
            <button
                ref={ref}
                type={type}
                onClick={onClick}
                disabled={disabled}
                className={className}
                style={buttonStyle}
                onMouseEnter={(e) => {
                    if (!disabled) {
                        e.currentTarget.style.transform = 'scale(1.05)';
                    }
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                }}
                {...props}
            >
                {/* Glass background layer */}
                <div style={glassBackgroundStyle} />

                {/* Backdrop filter layer */}
                <div style={backdropFilterStyle} />

                {/* Content */}
                <div style={contentStyle}>
                    {children}
                </div>
            </button>
        </>
    );
});

LiquidButton.displayName = 'LiquidButton';

export default LiquidButton;
