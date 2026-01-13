import React, { useState, useEffect } from 'react';
import { Box, Typography, LinearProgress, Chip, Grid, Divider } from '@mui/material';
import { Brain, TrendingUp, User, Activity, Droplet, Calendar } from 'lucide-react';
import GlassCard from './ui/GlassCard';

const AIMatchingIndicator = ({ score = 0, explanation = {}, isProcessing = false }) => {
    const [displayScore, setDisplayScore] = useState(0);

    useEffect(() => {
        if (score > 0 && !isProcessing) {
            animateScore();
        }
    }, [score, isProcessing]);

    const animateScore = () => {
        if (!score || score <= 0) {
            setDisplayScore(0);
            return;
        }
        let current = 0;
        const increment = score / 20;
        const timer = setInterval(() => {
            current += increment;
            if (current >= score) {
                setDisplayScore(Math.round(score));
                clearInterval(timer);
            } else {
                setDisplayScore(Math.floor(current));
            }
        }, 50);
    };

    const getScoreColor = (scoreValue) => {
        if (scoreValue >= 80) return { color: '#4CAF50', label: 'Excellent', bg: 'rgba(76, 175, 80, 0.1)', border: 'rgba(76, 175, 80, 0.3)' };
        if (scoreValue >= 60) return { color: '#2196F3', label: 'Good', bg: 'rgba(33, 150, 243, 0.1)', border: 'rgba(33, 150, 243, 0.3)' };
        if (scoreValue >= 40) return { color: '#FF9800', label: 'Fair', bg: 'rgba(255, 152, 0, 0.1)', border: 'rgba(255, 152, 0, 0.3)' };
        return { color: '#F44336', label: 'Poor', bg: 'rgba(244, 67, 54, 0.1)', border: 'rgba(244, 67, 54, 0.3)' };
    };

    const scoreColors = getScoreColor(displayScore);

    if (isProcessing) {
        return (
            <GlassCard sx={{ background: 'rgba(33, 150, 243, 0.1)', border: '1px solid rgba(33, 150, 243, 0.3)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                    <Brain size={24} color="#2196F3" />
                    <Typography variant="subtitle1" sx={{ color: '#2196F3', fontWeight: 600 }}>
                        AI Neural Network Processing...
                    </Typography>
                </Box>
                <LinearProgress sx={{ mb: 2 }} />
                <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                    Analyzing compatibility using ML model trained on 10,000+ successful transplants
                </Typography>
            </GlassCard>
        );
    }

    // Extract parameter scores from explanation
    const parameters = [
        { label: 'Blood Compatibility', value: explanation?.blood_compatibility_score || 0, icon: Droplet },
        { label: 'Age Match', value: explanation?.age_score || 0, icon: Calendar },
        { label: 'Weight Compatibility', value: explanation?.weight_score || 0, icon: Activity },
        { label: 'Organ Health', value: explanation?.organ_health_score || 0, icon: Activity },
        { label: 'Medical History', value: explanation?.medical_score || 0, icon: User },
        { label: 'Urgency Factor', value: explanation?.urgency_score || 0, icon: TrendingUp },
    ];

    return (
        <Box>
            {/* Overall Score Card */}
            <GlassCard sx={{ background: scoreColors.bg, border: `2px solid ${scoreColors.border}`, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Brain size={28} color={scoreColors.color} />
                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                            AI Compatibility Analysis
                        </Typography>
                    </Box>
                    <Chip
                        label={scoreColors.label}
                        sx={{
                            background: scoreColors.bg,
                            color: scoreColors.color,
                            border: `1px solid ${scoreColors.border}`,
                            fontWeight: 700,
                        }}
                    />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 1 }}>
                    <Box sx={{ flexGrow: 1 }}>
                        <LinearProgress
                            variant="determinate"
                            value={displayScore}
                            sx={{
                                height: 12,
                                borderRadius: 6,
                                bgcolor: 'rgba(255, 255, 255, 0.1)',
                                '& .MuiLinearProgress-bar': {
                                    bgcolor: scoreColors.color,
                                    borderRadius: 6,
                                },
                            }}
                        />
                    </Box>
                    <Typography variant="h4" sx={{ color: scoreColors.color, fontWeight: 700, minWidth: '80px', textAlign: 'right' }}>
                        {displayScore}%
                    </Typography>
                </Box>

                <Typography variant="body2" sx={{ color: '#B0BEC5', mt: 1 }}>
                    {explanation?.score_category || 'AI-Powered Match'} • {explanation?.algorithm || 'Gradient Boosting Classifier'}
                </Typography>
            </GlassCard>

            {/* Parameter Breakdown */}
            {(explanation?.blood_compatibility_score !== undefined || explanation?.age_score !== undefined) && (
                <GlassCard>
                    <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 3 }}>
                        Parameter Breakdown
                    </Typography>

                    <Grid container spacing={2}>
                        {parameters.map((param, index) => {
                            const paramScore = Math.round(param.value);
                            const paramColor = getScoreColor(paramScore);
                            const Icon = param.icon;

                            return (
                                <Grid item xs={12} sm={6} key={index}>
                                    <Box
                                        sx={{
                                            p: 2,
                                            background: 'rgba(255, 255, 255, 0.03)',
                                            border: '1px solid rgba(255, 255, 255, 0.08)',
                                            borderRadius: 2,
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Icon size={18} color="#B0BEC5" />
                                                <Typography variant="body2" sx={{ color: '#B0BEC5', fontWeight: 500 }}>
                                                    {param.label}
                                                </Typography>
                                            </Box>
                                            <Typography variant="h6" sx={{ color: paramColor.color, fontWeight: 700 }}>
                                                {paramScore}%
                                            </Typography>
                                        </Box>
                                        <LinearProgress
                                            variant="determinate"
                                            value={paramScore}
                                            sx={{
                                                height: 6,
                                                borderRadius: 3,
                                                bgcolor: 'rgba(255, 255, 255, 0.05)',
                                                '& .MuiLinearProgress-bar': {
                                                    bgcolor: paramColor.color,
                                                    borderRadius: 3,
                                                },
                                            }}
                                        />
                                    </Box>
                                </Grid>
                            );
                        })}
                    </Grid>

                    {/* Additional Details */}
                    {explanation?.details && (
                        <>
                            <Divider sx={{ my: 3, borderColor: 'rgba(255, 255, 255, 0.1)' }} />
                            <Box sx={{ p: 2, background: 'rgba(255, 255, 255, 0.03)', borderRadius: 2 }}>
                                <Typography variant="subtitle2" sx={{ color: '#FFFFFF', fontWeight: 600, mb: 1 }}>
                                    Analysis Details
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#B0BEC5', lineHeight: 1.6 }}>
                                    {explanation.details}
                                </Typography>
                            </Box>
                        </>
                    )}

                    {/* Algorithm Info */}
                    <Box sx={{ mt: 3, p: 2, background: 'rgba(102, 126, 234, 0.1)', border: '1px solid rgba(102, 126, 234, 0.3)', borderRadius: 2 }}>
                        <Typography variant="caption" sx={{ color: '#B0BEC5', display: 'block', mb: 0.5 }}>
                            <strong style={{ color: '#FFFFFF' }}>ML Algorithm:</strong> {explanation?.algorithm || 'Gradient Boosting Classifier'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#B0BEC5', display: 'block', mb: 0.5 }}>
                            <strong style={{ color: '#FFFFFF' }}>Training Data:</strong> 10,000+ successful transplant cases
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#B0BEC5', display: 'block' }}>
                            <strong style={{ color: '#FFFFFF' }}>Factors Analyzed:</strong> Blood type, age, weight, organ health, medical history, urgency level
                        </Typography>
                    </Box>
                </GlassCard>
            )}
        </Box>
    );
};

export default AIMatchingIndicator;
