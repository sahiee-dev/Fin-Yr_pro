import React, { useState } from 'react';
import {
    Box,
    Stepper,
    Step,
    StepLabel,
    Button,
    Typography,
    Paper,
    LinearProgress
} from '@mui/material';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import GlassButton from '../components/ui/GlassButton';

const MultiStepForm = ({
    steps,
    onComplete,
    initialData = {},
    title
}) => {
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState(initialData);
    const [errors, setErrors] = useState({});

    const handleNext = async () => {
        // Validate current step
        const currentStepComponent = steps[activeStep];

        if (currentStepComponent.validate) {
            const validationErrors = await currentStepComponent.validate(formData);

            if (Object.keys(validationErrors).length > 0) {
                setErrors(validationErrors);
                return;
            }
        }

        setErrors({});

        if (activeStep === steps.length - 1) {
            // Last step - submit form
            await onComplete(formData);
        } else {
            setActiveStep((prevActiveStep) => prevActiveStep + 1);
        }
    };

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
        setErrors({});
    };

    const updateFormData = (newData) => {
        setFormData(prev => ({
            ...prev,
            ...newData
        }));
    };

    const CurrentStepComponent = steps[activeStep].component;
    const progress = ((activeStep + 1) / steps.length) * 100;

    return (
        <Box sx={{ width: '100%', maxWidth: 1000, mx: 'auto', py: 4 }}>
            {/* Title */}
            {title && (
                <Typography
                    variant="h4"
                    sx={{
                        color: '#FFFFFF',
                        fontWeight: 700,
                        mb: 4,
                        textAlign: 'center'
                    }}
                >
                    {title}
                </Typography>
            )}

            {/* Progress Bar */}
            <Box sx={{ mb: 4 }}>
                <LinearProgress
                    variant="determinate"
                    value={progress}
                    sx={{
                        height: 8,
                        borderRadius: 4,
                        bgcolor: 'rgba(255,255,255,0.1)',
                        '& .MuiLinearProgress-bar': {
                            background: 'linear-gradient(90deg, #00CED1 0%, #20B2AA 100%)',
                            borderRadius: 4
                        }
                    }}
                />
                <Typography
                    variant="body2"
                    sx={{
                        color: '#B0BEC5',
                        mt: 1,
                        textAlign: 'center'
                    }}
                >
                    Step {activeStep + 1} of {steps.length}
                </Typography>
            </Box>

            {/* Stepper */}
            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                {steps.map((step, index) => (
                    <Step key={step.label}>
                        <StepLabel
                            sx={{
                                '& .MuiStepLabel-label': {
                                    color: index <= activeStep ? '#00CED1' : '#546A8F',
                                    fontWeight: index === activeStep ? 600 : 400
                                },
                                '& .MuiStepIcon-root': {
                                    color: index <= activeStep ? '#00CED1' : '#546A8F'
                                }
                            }}
                        >
                            {step.label}
                        </StepLabel>
                    </Step>
                ))}
            </Stepper>

            {/* Form Content */}
            <Paper
                sx={{
                    p: 4,
                    bgcolor: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 3,
                    backdropFilter: 'blur(10px)'
                }}
            >
                <Typography
                    variant="h5"
                    sx={{
                        color: '#FFFFFF',
                        fontWeight: 600,
                        mb: 3
                    }}
                >
                    {steps[activeStep].title}
                </Typography>

                {steps[activeStep].description && (
                    <Typography
                        variant="body2"
                        sx={{
                            color: '#B0BEC5',
                            mb: 3
                        }}
                    >
                        {steps[activeStep].description}
                    </Typography>
                )}

                {/* Render current step component */}
                <CurrentStepComponent
                    formData={formData}
                    updateFormData={updateFormData}
                    errors={errors}
                />

                {/* Navigation Buttons */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                    <GlassButton
                        variant="outlined"
                        disabled={activeStep === 0}
                        onClick={handleBack}
                        startIcon={<ArrowLeft size={20} />}
                    >
                        Back
                    </GlassButton>

                    <GlassButton
                        variant="primary"
                        onClick={handleNext}
                        endIcon={<ArrowRight size={20} />}
                    >
                        {activeStep === steps.length - 1 ? 'Submit' : 'Next'}
                    </GlassButton>
                </Box>
            </Paper>
        </Box>
    );
};

export default MultiStepForm;
