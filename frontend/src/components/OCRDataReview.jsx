import React, { useState } from 'react';
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    IconButton,
    Alert
} from '@mui/material';
import { Edit2, Check, X } from 'lucide-react';
import GlassCard from './ui/GlassCard';
import GlassButton from './ui/GlassButton';

const OCRDataReview = ({
    extractedData,
    onConfirm,
    testType
}) => {
    const [editingField, setEditingField] = useState(null);
    const [editedData, setEditedData] = useState(extractedData);
    const [tempValue, setTempValue] = useState('');

    const handleEdit = (fieldName, currentValue) => {
        setEditingField(fieldName);
        setTempValue(currentValue.toString());
    };

    const handleSave = (fieldName) => {
        setEditedData(prev => ({
            ...prev,
            [fieldName]: {
                ...prev[fieldName],
                value: parseFloat(tempValue)
            }
        }));
        setEditingField(null);
    };

    const handleCancel = () => {
        setEditingField(null);
        setTempValue('');
    };

    const getStatusColor = (isNormal) => {
        if (isNormal === true) return '#4CAF50';
        if (isNormal === false) return '#FF4081';
        return '#B0BEC5';
    };

    const getStatusIcon = (isNormal) => {
        if (isNormal === true) return '✓';
        if (isNormal === false) return '⚠';
        return '?';
    };

    return (
        <Box>
            <Alert severity="info" sx={{ mb: 3 }}>
                Please review the extracted values. Click the edit icon to correct any errors.
            </Alert>

            <GlassCard>
                <Typography variant="h6" sx={{ color: '#FFFFFF', mb: 2, fontWeight: 600 }}>
                    {testType || 'Lab Report'} - Extracted Values
                </Typography>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ color: '#00CED1', fontWeight: 600 }}>Test</TableCell>
                                <TableCell sx={{ color: '#00CED1', fontWeight: 600 }}>Value</TableCell>
                                <TableCell sx={{ color: '#00CED1', fontWeight: 600 }}>Unit</TableCell>
                                <TableCell sx={{ color: '#00CED1', fontWeight: 600 }}>Normal Range</TableCell>
                                <TableCell sx={{ color: '#00CED1', fontWeight: 600 }}>Status</TableCell>
                                <TableCell sx={{ color: '#00CED1', fontWeight: 600 }}>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {Object.entries(editedData).map(([fieldName, data]) => {
                                const isEditing = editingField === fieldName;
                                const value = data.value || data;
                                const isNormal = data.is_normal;

                                // Format field name for display
                                const displayName = fieldName
                                    .replace(/_/g, ' ')
                                    .replace(/\b\w/g, l => l.toUpperCase());

                                return (
                                    <TableRow key={fieldName}>
                                        <TableCell sx={{ color: '#FFFFFF' }}>
                                            {displayName}
                                        </TableCell>
                                        <TableCell>
                                            {isEditing ? (
                                                <TextField
                                                    value={tempValue}
                                                    onChange={(e) => setTempValue(e.target.value)}
                                                    type="number"
                                                    size="small"
                                                    autoFocus
                                                    sx={{
                                                        '& .MuiInputBase-input': {
                                                            color: '#FFFFFF'
                                                        },
                                                        '& .MuiOutlinedInput-root': {
                                                            '& fieldset': {
                                                                borderColor: '#00CED1'
                                                            }
                                                        }
                                                    }}
                                                />
                                            ) : (
                                                <Typography sx={{ color: '#FFFFFF', fontWeight: 600 }}>
                                                    {typeof value === 'number' ? value.toFixed(2) : value}
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ color: '#B0BEC5' }}>
                                            {data.unit || '-'}
                                        </TableCell>
                                        <TableCell sx={{ color: '#B0BEC5' }}>
                                            {data.range || '-'}
                                        </TableCell>
                                        <TableCell>
                                            <Box
                                                sx={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: 0.5,
                                                    px: 1,
                                                    py: 0.5,
                                                    borderRadius: 1,
                                                    bgcolor: `${getStatusColor(isNormal)}20`,
                                                    color: getStatusColor(isNormal)
                                                }}
                                            >
                                                <span>{getStatusIcon(isNormal)}</span>
                                                <span>{isNormal === true ? 'Normal' : isNormal === false ? 'Abnormal' : 'Unknown'}</span>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            {isEditing ? (
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleSave(fieldName)}
                                                        sx={{ color: '#4CAF50' }}
                                                    >
                                                        <Check size={18} />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        onClick={handleCancel}
                                                        sx={{ color: '#FF4081' }}
                                                    >
                                                        <X size={18} />
                                                    </IconButton>
                                                </Box>
                                            ) : (
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleEdit(fieldName, value)}
                                                    sx={{ color: '#00CED1' }}
                                                >
                                                    <Edit2 size={18} />
                                                </IconButton>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>

                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, gap: 2 }}>
                    <GlassButton
                        variant="primary"
                        onClick={() => onConfirm(editedData)}
                    >
                        Confirm All Values
                    </GlassButton>
                </Box>
            </GlassCard>
        </Box>
    );
};

export default OCRDataReview;
