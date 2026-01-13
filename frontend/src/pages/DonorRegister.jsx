import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Typography, Box, Grid, TextField, MenuItem, FormControlLabel, Checkbox, FormGroup, Alert } from '@mui/material';
import PageLayout from '../components/layouts/PageLayout';
import MultiStepForm from '../components/MultiStepForm';
import LabReportUpload from '../components/LabReportUpload';
import OCRDataReview from '../components/OCRDataReview';
import GlassCard from '../components/ui/GlassCard';
import GlassInput from '../components/ui/GlassInput';
import axios from 'axios';

// Step 1: Basic Information
const Step1BasicInfo = ({ formData, updateFormData, errors }) => (
    <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
            <GlassInput
                label="Username"
                value={formData.username || ''}
                onChange={(e) => updateFormData({ username: e.target.value })}
                required
                error={!!errors.username}
                helperText={errors.username}
            />
        </Grid>
        <Grid item xs={12} md={6}>
            <GlassInput
                label="Password"
                type="password"
                value={formData.password || ''}
                onChange={(e) => updateFormData({ password: e.target.value })}
                required
                error={!!errors.password}
                helperText={errors.password}
            />
        </Grid>
        <Grid item xs={12}>
            <GlassInput
                label="Full Name"
                value={formData.name || ''}
                onChange={(e) => updateFormData({ name: e.target.value })}
                required
                error={!!errors.name}
                helperText={errors.name}
            />
        </Grid>
        <Grid item xs={12} md={4}>
            <GlassInput
                label="Age"
                type="number"
                value={formData.age || ''}
                onChange={(e) => updateFormData({ age: e.target.value })}
                required
                error={!!errors.age}
                helperText={errors.age}
            />
        </Grid>
        <Grid item xs={12} md={4}>
            <GlassInput
                label="Gender"
                select
                value={formData.gender || ''}
                onChange={(e) => updateFormData({ gender: e.target.value })}
                required
            >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
            </GlassInput>
        </Grid>
        <Grid item xs={12} md={4}>
            <GlassInput
                label="Blood Group"
                select
                value={formData.blood_group || ''}
                onChange={(e) => updateFormData({ blood_group: e.target.value })}
                required
            >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <MenuItem key={bg} value={bg}>{bg}</MenuItem>
                ))}
            </GlassInput>
        </Grid>
        <Grid item xs={12}>
            <GlassInput
                label="Mobile Number"
                value={formData.mobile_number || ''}
                onChange={(e) => updateFormData({ mobile_number: e.target.value })}
                required
            />
        </Grid>
        <Grid item xs={12}>
            <GlassInput
                label="Address"
                multiline
                rows={3}
                value={formData.address || ''}
                onChange={(e) => updateFormData({ address: e.target.value })}
                required
            />
        </Grid>
    </Grid>
);

// Step 2: Medical History
const Step2MedicalHistory = ({ formData, updateFormData }) => (
    <Grid container spacing={3}>
        <Grid item xs={12}>
            <Typography variant="subtitle1" sx={{ color: '#FFFFFF', mb: 2, fontWeight: 600 }}>
                Health Conditions
            </Typography>
            <FormGroup>
                {[
                    { key: 'smoking_history', label: 'Smoking History' },
                    { key: 'has_hypertension', label: 'Hypertension' },
                    { key: 'has_diabetes', label: 'Diabetes' },
                    { key: 'has_kidney_disease', label: 'Kidney Disease' },
                    { key: 'has_heart_disease', label: 'Heart Disease' },
                    { key: 'has_respiratory_disease', label: 'Respiratory Disease' },
                    { key: 'has_liver_disease', label: 'Liver Disease' },
                ].map(({ key, label }) => (
                    <FormControlLabel
                        key={key}
                        control={
                            <Checkbox
                                checked={formData[key] || false}
                                onChange={(e) => updateFormData({ [key]: e.target.checked })}
                                sx={{
                                    color: 'rgba(255, 255, 255, 0.5)',
                                    '&.Mui-checked': { color: '#FFFFFF' },
                                }}
                            />
                        }
                        label={<Typography sx={{ color: '#B0BEC5' }}>{label}</Typography>}
                    />
                ))}
            </FormGroup>
        </Grid>
        <Grid item xs={12}>
            <GlassInput
                label="Additional Medical History (Optional)"
                multiline
                rows={4}
                value={formData.medical_history || ''}
                onChange={(e) => updateFormData({ medical_history: e.target.value })}
            />
        </Grid>
    </Grid>
);

// Step 3: Physical Measurements
const Step3PhysicalMeasurements = ({ formData, updateFormData }) => {
    const height = parseFloat(formData.height) || 0;
    const weight = parseFloat(formData.weight) || 0;
    const bmi = (height > 0 && weight > 0) ? (weight / ((height / 100) ** 2)).toFixed(1) : null;

    return (
        <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
                <GlassInput
                    label="Height (cm)"
                    type="number"
                    value={formData.height || ''}
                    onChange={(e) => updateFormData({ height: e.target.value })}
                    required
                />
            </Grid>
            <Grid item xs={12} md={4}>
                <GlassInput
                    label="Weight (kg)"
                    type="number"
                    value={formData.weight || ''}
                    onChange={(e) => updateFormData({ weight: e.target.value })}
                    required
                />
            </Grid>
            <Grid item xs={12} md={4}>
                <Box
                    sx={{
                        p: 2,
                        background: 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: 2,
                        height: '56px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Box textAlign="center">
                        <Typography variant="caption" sx={{ color: '#B0BEC5' }}>
                            BMI (Auto-calculated)
                        </Typography>
                        <Typography variant="h6" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                            {bmi || '—'}
                        </Typography>
                    </Box>
                </Box>
            </Grid>
        </Grid>
    );
};

// Step 4: Organs to Donate
const Step4OrgansSelection = ({ formData, updateFormData }) => {
    const organs = formData.organs_to_donate || [];

    const handleOrganToggle = (organ) => {
        const newOrgans = organs.includes(organ)
            ? organs.filter(o => o !== organ)
            : [...organs, organ];
        updateFormData({ organs_to_donate: newOrgans });
    };

    return (
        <Grid container spacing={3}>
            <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ color: '#FFFFFF', mb: 2, fontWeight: 600 }}>
                    Select Organs You Wish to Donate
                </Typography>
                <FormGroup row sx={{ gap: 2 }}>
                    {['Kidney', 'Liver', 'Heart', 'Lung', 'Pancreas', 'Cornea'].map((organ) => (
                        <FormControlLabel
                            key={organ}
                            control={
                                <Checkbox
                                    checked={organs.includes(organ)}
                                    onChange={() => handleOrganToggle(organ)}
                                    sx={{
                                        color: 'rgba(255, 255, 255, 0.5)',
                                        '&.Mui-checked': { color: '#00CED1' },
                                    }}
                                />
                            }
                            label={<Typography sx={{ color: '#B0BEC5' }}>{organ}</Typography>}
                        />
                    ))}
                </FormGroup>
            </Grid>
            {organs.length === 0 && (
                <Grid item xs={12}>
                    <Alert severity="warning" sx={{ bgcolor: 'rgba(255, 152, 0, 0.1)', color: '#FFA726' }}>
                        Please select at least one organ to donate
                    </Alert>
                </Grid>
            )}
        </Grid>
    );
};

// Step 5: Lab Report Upload
const Step5LabReports = ({ formData, updateFormData }) => {
    const handleUploadComplete = (labReport) => {
        console.log('Lab report uploaded:', labReport);

        // Save lab report to form data
        const currentReports = formData.lab_reports || [];
        updateFormData({
            lab_reports: [...currentReports, labReport],
            latest_lab_report: labReport // Store latest for easy access
        });

        // If OCR extracted data, save it too
        if (labReport.extracted_data) {
            updateFormData({
                ocr_extracted_data: labReport.extracted_data,
                ocr_test_type: labReport.test_type,
                ocr_confidence: labReport.ocr_confidence
            });
        }
    };

    return (
        <Box>
            <Alert severity="info" sx={{ mb: 3, bgcolor: 'rgba(0, 206, 209, 0.1)', color: '#00CED1' }}>
                Upload your recent lab reports (CBC, Kidney Function, Liver Function, etc.) for better ML matching
            </Alert>
            <LabReportUpload
                userId="temp"
                userType="donor"
                onUploadComplete={handleUploadComplete}
            />

            {formData.lab_reports && formData.lab_reports.length > 0 && (
                <Alert severity="success" sx={{ mt: 2, bgcolor: 'rgba(76, 175, 80, 0.1)', color: '#4CAF50' }}>
                    ✓ {formData.lab_reports.length} lab report(s) uploaded successfully!
                </Alert>
            )}
        </Box>
    );
};

// Step 6: Review OCR Data
const Step6ReviewData = ({ formData, updateFormData }) => {
    const hasExtractedData = formData.ocr_extracted_data && Object.keys(formData.ocr_extracted_data).length > 0;

    const handleDataConfirm = (verifiedData) => {
        updateFormData({
            clinical_data_verified: true,
            verified_lab_data: verifiedData
        });
    };

    return (
        <Box>
            {hasExtractedData ? (
                <>
                    <Alert severity="info" sx={{ mb: 3, bgcolor: 'rgba(0, 206, 209, 0.1)', color: '#00CED1' }}>
                        Review the clinical values extracted from your lab report. Click the edit icon to correct any errors.
                    </Alert>
                    <OCRDataReview
                        extractedData={formData.ocr_extracted_data}
                        testType={formData.ocr_test_type}
                        onConfirm={handleDataConfirm}
                    />
                </>
            ) : (
                <>
                    <Alert severity="success" sx={{ mb: 3, bgcolor: 'rgba(76, 175, 80, 0.1)', color: '#4CAF50' }}>
                        {formData.lab_reports && formData.lab_reports.length > 0
                            ? `✓ Lab reports uploaded successfully! ${formData.ocr_confidence ? `OCR confidence: ${formData.ocr_confidence}%` : ''}`
                            : '✓ You can proceed without uploading lab reports, but it\'s recommended for better matching'
                        }
                    </Alert>
                    {!hasExtractedData && formData.lab_reports && formData.lab_reports.length > 0 && (
                        <Alert severity="warning" sx={{ bgcolor: 'rgba(255, 152, 0, 0.1)', color: '#FFA726' }}>
                            OCR processing may still be in progress or no clinical values were detected. You can proceed or go back to upload another report.
                        </Alert>
                    )}
                </>
            )}
        </Box>
    );
};

// Step 7: Confirmation
const Step7Confirmation = ({ formData }) => (
    <Box>
        <Alert severity="success" sx={{ mb: 3, bgcolor: 'rgba(76, 175, 80, 0.1)', color: '#4CAF50' }}>
            Please review your information before submitting
        </Alert>
        <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" sx={{ color: '#B0BEC5' }}>Name:</Typography>
                <Typography variant="body1" sx={{ color: '#FFFFFF', mb: 2 }}>{formData.name}</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" sx={{ color: '#B0BEC5' }}>Blood Group:</Typography>
                <Typography variant="body1" sx={{ color: '#FFFFFF', mb: 2 }}>{formData.blood_group}</Typography>
            </Grid>
            <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ color: '#B0BEC5' }}>Organs to Donate:</Typography>
                <Typography variant="body1" sx={{ color: '#FFFFFF', mb: 2 }}>
                    {formData.organs_to_donate?.join(', ') || 'None selected'}
                </Typography>
            </Grid>
        </Grid>
    </Box>
);

const DonorRegister = () => {
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const steps = [
        {
            label: 'Basic Info',
            title: 'Basic Information',
            description: 'Please provide your personal details',
            component: Step1BasicInfo,
            validate: (data) => {
                const errors = {};
                if (!data.username) errors.username = 'Username is required';
                if (!data.password) errors.password = 'Password is required';
                if (!data.name) errors.name = 'Name is required';
                if (!data.age) errors.age = 'Age is required';
                return errors;
            }
        },
        {
            label: 'Medical History',
            title: 'Medical History',
            description: 'Tell us about your health conditions',
            component: Step2MedicalHistory
        },
        {
            label: 'Physical',
            title: 'Physical Measurements',
            description: 'Your height and weight for BMI calculation',
            component: Step3PhysicalMeasurements,
            validate: (data) => {
                const errors = {};
                if (!data.height) errors.height = 'Height is required';
                if (!data.weight) errors.weight = 'Weight is required';
                return errors;
            }
        },
        {
            label: 'Organs',
            title: 'Organ Selection',
            description: 'Choose which organs you wish to donate',
            component: Step4OrgansSelection,
            validate: (data) => {
                const errors = {};
                if (!data.organs_to_donate || data.organs_to_donate.length === 0) {
                    errors.organs = 'Please select at least one organ';
                }
                return errors;
            }
        },
        {
            label: 'Lab Reports',
            title: 'Upload Lab Reports',
            description: 'Upload your recent medical test results (optional but recommended)',
            component: Step5LabReports
        },
        {
            label: 'Review Data',
            title: 'Review Extracted Data',
            description: 'Verify the clinical values extracted from your lab reports',
            component: Step6ReviewData
        },
        {
            label: 'Confirm',
            title: 'Confirmation',
            description: 'Review and confirm your registration',
            component: Step7Confirmation
        }
    ];

    const handleComplete = async (formData) => {
        try {
            const payload = {
                ...formData,
                age: parseInt(formData.age),
                height: parseFloat(formData.height) || null,
                weight: parseFloat(formData.weight) || null,
                // Calculate BMI
                bmi: formData.height && formData.weight
                    ? parseFloat((formData.weight / ((formData.height / 100) ** 2)).toFixed(1))
                    : null
            };

            const response = await axios.post('http://localhost:5001/api/auth/donor/signup', payload);

            alert('Donor registered successfully! Redirecting to login...');
            setTimeout(() => navigate('/donor/login'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
            alert('Registration failed: ' + (err.response?.data?.message || 'Unknown error'));
        }
    };

    return (
        <PageLayout showLightRays={true} lightRaysOpacity={0.4}>
            <Box sx={{ minHeight: '100vh', pt: 12, pb: 6 }}>
                <Container maxWidth="lg">
                    <MultiStepForm
                        steps={steps}
                        onComplete={handleComplete}
                        title="🩺 Donor Registration"
                        initialData={{
                            organs_to_donate: [],
                            smoking_history: false,
                            has_hypertension: false,
                            has_diabetes: false,
                            has_kidney_disease: false,
                            has_heart_disease: false,
                            has_respiratory_disease: false,
                            has_liver_disease: false
                        }}
                    />
                </Container>
            </Box>
        </PageLayout>
    );
};

export default DonorRegister;
