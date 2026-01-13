import React from 'react';
import { TextField } from '@mui/material';

const GlassInput = ({
    label,
    value,
    onChange,
    type = 'text',
    fullWidth = true,
    required = false,
    error = false,
    helperText,
    multiline = false,
    rows = 1,
    select = false,
    children,
    sx = {},
    ...props
}) => {
    const glassStyles = {
        '& .MuiOutlinedInput-root': {
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(8px)',
            borderRadius: 2,
            color: '#FFFFFF',
            '& fieldset': {
                borderColor: 'rgba(255, 255, 255, 0.2)',
                borderWidth: '1px',
            },
            '&:hover fieldset': {
                borderColor: 'rgba(255, 255, 255, 0.3)',
            },
            '&.Mui-focused fieldset': {
                borderColor: 'rgba(255, 255, 255, 0.5)',
                borderWidth: '2px',
                boxShadow: '0 0 16px rgba(255, 255, 255, 0.2)',
            },
            '&.Mui-error fieldset': {
                borderColor: 'rgba(255, 82, 82, 0.6)',
            },
        },
        '& .MuiInputLabel-root': {
            color: 'rgba(255, 255, 255, 0.7)',
            '&.Mui-focused': {
                color: '#FFFFFF',
            },
            '&.Mui-error': {
                color: 'rgba(255, 82, 82, 0.8)',
            },
        },
        '& .MuiInputBase-input': {
            color: '#FFFFFF',
            '&::placeholder': {
                color: 'rgba(255, 255, 255, 0.5)',
                opacity: 1,
            },
        },
        '& .MuiFormHelperText-root': {
            color: 'rgba(255, 255, 255, 0.6)',
            '&.Mui-error': {
                color: 'rgba(255, 82, 82, 0.8)',
            },
        },
        '& .MuiSelect-icon': {
            color: 'rgba(255, 255, 255, 0.7)',
        },
        ...sx,
    };

    return (
        <TextField
            label={label}
            value={value}
            onChange={onChange}
            type={type}
            fullWidth={fullWidth}
            required={required}
            error={error}
            helperText={helperText}
            multiline={multiline}
            rows={rows}
            select={select}
            sx={glassStyles}
            {...props}
        >
            {children}
        </TextField>
    );
};

export default GlassInput;
