import { memo, useCallback, useEffect, useRef } from 'react';
import { animate } from 'motion/react';

const GlowingEffect = memo(({
    blur = 0,
    inactiveZone = 0.7,
    proximity = 0,
    spread = 20,
    glow = false,
    className = '',
    disabled = true,
    movementDuration = 2,
    borderWidth = 1,
}) => {
    const containerRef = useRef(null);
    const lastPosition = useRef({ x: 0, y: 0 });
    const animationFrameRef = useRef(0);

    const handleMove = useCallback((e) => {
        if (!containerRef.current) return;

        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }

        animationFrameRef.current = requestAnimationFrame(() => {
            const element = containerRef.current;
            if (!element) return;

            const { left, top, width, height } = element.getBoundingClientRect();
            const mouseX = e?.x ?? lastPosition.current.x;
            const mouseY = e?.y ?? lastPosition.current.y;

            if (e) {
                lastPosition.current = { x: mouseX, y: mouseY };
            }

            const center = [left + width * 0.5, top + height * 0.5];
            const distanceFromCenter = Math.hypot(
                mouseX - center[0],
                mouseY - center[1]
            );
            const inactiveRadius = 0.5 * Math.min(width, height) * inactiveZone;

            if (distanceFromCenter < inactiveRadius) {
                element.style.setProperty('--active', '0');
                return;
            }

            const isActive =
                mouseX > left - proximity &&
                mouseX < left + width + proximity &&
                mouseY > top - proximity &&
                mouseY < top + height + proximity;

            element.style.setProperty('--active', isActive ? '1' : '0');

            if (!isActive) return;

            const currentAngle =
                parseFloat(element.style.getPropertyValue('--start')) || 0;
            let targetAngle =
                (180 * Math.atan2(mouseY - center[1], mouseX - center[0])) /
                Math.PI +
                90;

            const angleDiff = ((targetAngle - currentAngle + 180) % 360) - 180;
            const newAngle = currentAngle + angleDiff;

            animate(currentAngle, newAngle, {
                duration: movementDuration,
                ease: [0.16, 1, 0.3, 1],
                onUpdate: (value) => {
                    element.style.setProperty('--start', String(value));
                },
            });
        });
    }, [inactiveZone, proximity, movementDuration]);

    useEffect(() => {
        if (disabled) return;

        const handleScroll = () => handleMove();
        const handlePointerMove = (e) => handleMove(e);

        window.addEventListener('scroll', handleScroll, { passive: true });
        document.body.addEventListener('pointermove', handlePointerMove, {
            passive: true,
        });

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
            window.removeEventListener('scroll', handleScroll);
            document.body.removeEventListener('pointermove', handlePointerMove);
        };
    }, [handleMove, disabled]);

    if (disabled) return null;

    // Glassmorphic gradient - soft white glow
    const gradient = `
        radial-gradient(circle, rgba(255, 255, 255, 0.2) 10%, rgba(255, 255, 255, 0) 20%),
        radial-gradient(circle at 40% 40%, rgba(255, 255, 255, 0.15) 5%, rgba(255, 255, 255, 0) 15%),
        radial-gradient(circle at 60% 60%, rgba(255, 255, 255, 0.12) 10%, rgba(255, 255, 255, 0) 20%),
        repeating-conic-gradient(
            from 236.84deg at 50% 50%,
            rgba(255, 255, 255, 0.15) 0%,
            rgba(255, 255, 255, 0.25) 5%,
            rgba(255, 255, 255, 0.15) 10%,
            rgba(255, 255, 255, 0.12) 15%,
            rgba(255, 255, 255, 0.15) 20%
        )
    `;

    const containerStyle = {
        pointerEvents: 'none',
        position: 'absolute',
        inset: 0,
        borderRadius: 'inherit',
        opacity: glow ? 1 : 0,
        transition: 'opacity 0.3s',
        filter: blur > 0 ? `blur(${blur}px)` : 'none',
        '--blur': `${blur}px`,
        '--spread': spread,
        '--start': '0',
        '--active': '0',
        '--glowingeffect-border-width': `${borderWidth}px`,
        '--gradient': gradient,
    };

    const glowStyle = {
        borderRadius: 'inherit',
        position: 'relative',
        width: '100%',
        height: '100%',
    };

    const afterStyle = {
        content: '""',
        borderRadius: 'inherit',
        position: 'absolute',
        inset: `calc(-1 * ${borderWidth}px)`,
        border: `${borderWidth}px solid transparent`,
        background: gradient,
        backgroundAttachment: 'fixed',
        opacity: 'var(--active, 0)',
        transition: 'opacity 300ms',
        WebkitMaskClip: 'padding-box, border-box',
        maskClip: 'padding-box, border-box',
        WebkitMaskComposite: 'xor',
        maskComposite: 'intersect',
        maskImage: `
            linear-gradient(transparent, transparent),
            conic-gradient(
                from calc((var(--start, 0) - var(--spread, 20)) * 1deg),
                transparent 0deg,
                white,
                transparent calc(var(--spread, 20) * 2deg)
            )
        `,
        WebkitMaskImage: `
            linear-gradient(transparent, transparent),
            conic-gradient(
                from calc((var(--start, 0) - var(--spread, 20)) * 1deg),
                transparent 0deg,
                white,
                transparent calc(var(--spread, 20) * 2deg)
            )
        `,
    };

    return (
        <div
            ref={containerRef}
            style={containerStyle}
            className={className}
        >
            <div className="glow" style={glowStyle}>
                <div style={afterStyle} />
            </div>
        </div>
    );
});

GlowingEffect.displayName = 'GlowingEffect';

export default GlowingEffect;
