import React, { useState, useCallback } from 'react';
import {
    Box,
    Typography,
    Alert,
    IconButton,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    CircularProgress
} from '@mui/material';
import { Upload, X, CheckCircle, AlertCircle, FileText, Loader } from 'lucide-react';
import GlassCard from './ui/GlassCard';

const LabReportUpload = ({
    userId,
    userType, // 'donor' or 'patient'
    onUploadComplete,
    onDataExtracted
}) => {
    const [uploading, setUploading] = useState(false);
    const [uploadedReports, setUploadedReports] = useState([]);
    const [dragActive, setDragActive] = useState(false);
    const [error, setError] = useState(null);

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    }, []);

    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFileUpload(e.target.files[0]);
        }
    };

    const handleFileUpload = async (file) => {
        // Validate file
        const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
        const maxSize = 10 * 1024 * 1024; // 10MB

        if (!allowedTypes.includes(file.type)) {
            setError('File type not allowed. Please upload PDF or image files.');
            return;
        }

        if (file.size > maxSize) {
            setError('File size exceeds 10MB limit.');
            return;
        }

        setError(null);
        setUploading(true);

        try {
            // Create form data
            const formData = new FormData();
            formData.append('file', file);
            formData.append('user_id', userId);
            formData.append('user_type', userType);

            // Upload file
            const token = sessionStorage.getItem('token');
            const headers = {};
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch('http://localhost:5001/api/lab-reports/upload', {
                method: 'POST',
                headers: headers,
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                setUploadedReports(prev => [...prev, data.lab_report]);

                if (onUploadComplete) {
                    onUploadComplete(data.lab_report);
                }

                // If OCR extracted data, notify parent
                if (data.lab_report.extracted_data && onDataExtracted) {
                    onDataExtracted(data.lab_report.extracted_data);
                }
            } else {
                setError(data.error || 'Upload failed');
            }
        } catch (err) {
            setError('Upload failed: ' + err.message);
        } finally {
            setUploading(false);
        }
    };

    const removeReport = (reportId) => {
        setUploadedReports(prev => prev.filter(r => r.id !== reportId));
    };

    return (
        <Box>
            {/* Drag & Drop Upload Zone */}
            <GlassCard
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                sx={{
                    border: dragActive ? '2px dashed #00CED1' : '2px dashed rgba(255,255,255,0.2)',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    '&:hover': {
                        borderColor: '#00CED1',
                        transform: 'scale(1.01)'
                    }
                }}
            >
                <input
                    type="file"
                    id="file-upload"
                    accept=".pdf,.png,.jpg,.jpeg"
                    style={{ display: 'none' }}
                    onChange={handleFileSelect}
                    disabled={uploading}
                />

                <label htmlFor="file-upload" style={{ cursor: 'pointer', display: 'block', padding: '32px' }}>
                    {uploading ? (
                        <>
                            <CircularProgress size={48} sx={{ color: '#00CED1', mb: 2 }} />
                            <Typography variant="body1" sx={{ color: '#B0BEC5' }}>
                                Uploading and processing...
                            </Typography>
                        </>
                    ) : (
                        <>
                            <Upload size={48} color="#00CED1" style={{ marginBottom: 16 }} />
                            <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 1 }}>
                                Drag & Drop or Click to Upload Lab Report
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#B0BEC5' }}>
                                Supported formats: PDF, JPG, PNG (Max 10MB)
                            </Typography>
                        </>
                    )}
                </label>
            </GlassCard>

            {/* Error Message */}
            {error && (
                <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {/* Uploaded Reports List */}
            {uploadedReports.length > 0 && (
                <Box sx={{ mt: 3 }}>
                    <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 2 }}>
                        Uploaded Lab Reports
                    </Typography>

                    {uploadedReports.map((report) => (
                        <GlassCard key={report.id} sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <FileText size={32} color="#00CED1" />

                                    <Box>
                                        <Typography variant="body1" sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                            {report.file_name}
                                        </Typography>

                                        <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                                            {report.test_type && (
                                                <Chip
                                                    label={report.test_type}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: '#00CED120',
                                                        color: '#00CED1',
                                                        fontSize: '0.75rem'
                                                    }}
                                                />
                                            )}

                                            <Chip
                                                icon={
                                                    report.ocr_status === 'completed' ? (
                                                        <CheckCircle size={14} />
                                                    ) : report.ocr_status === 'failed' ? (
                                                        <AlertCircle size={14} />
                                                    ) : (
                                                        <Loader size={14} />
                                                    )
                                                }
                                                label={report.ocr_status}
                                                size="small"
                                                sx={{
                                                    bgcolor: report.ocr_status === 'completed' ? '#4CAF5020' :
                                                        report.ocr_status === 'failed' ? '#FF408120' :
                                                            '#FFC10720',
                                                    color: report.ocr_status === 'completed' ? '#4CAF50' :
                                                        report.ocr_status === 'failed' ? '#FF4081' :
                                                            '#FFC107',
                                                    fontSize: '0.75rem'
                                                }}
                                            />

                                            {report.ocr_confidence && (
                                                <Chip
                                                    label={`${report.ocr_confidence}% confident`}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: '#9C27B020',
                                                        color: '#9C27B0',
                                                        fontSize: '0.75rem'
                                                    }}
                                                />
                                            )}
                                        </Box>
                                    </Box>
                                </Box>

                                <IconButton
                                    onClick={() => removeReport(report.id)}
                                    size="small"
                                    sx={{ color: '#FF4081' }}
                                >
                                    <X size={20} />
                                </IconButton>
                            </Box>
                        </GlassCard>
                    ))}
                </Box>
            )}
        </Box>
    );
};

export default LabReportUpload;
