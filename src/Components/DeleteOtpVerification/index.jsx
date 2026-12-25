import React, { useEffect, useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    CircularProgress,
    Box,
    Typography,
    Alert
} from '@mui/material';
import { MdWarning, MdSecurity } from 'react-icons/md';
import { postData } from '../../utils/api';

const DeleteOtpVerification = ({ 
    open, 
    onClose, 
    onVerified, 
    itemName = "this item",
    itemCount = 1 
}) => {
    const [step, setStep] = useState('confirm');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [cooldown, setCooldown] = useState(0);

    const adminPhone = '8969737537';

    useEffect(() => {
        if (cooldown <= 0) return undefined;
        const t = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
        return () => window.clearTimeout(t);
    }, [cooldown]);

    const handleSendOtp = async () => {
        setLoading(true);
        setError('');
        
        try {
            const response = await postData('/api/admin/send-delete-otp', {
                phone: adminPhone,
                action: 'delete',
                itemName: itemName
            });

            if (response.error === false) {
                setStep('otp');
                setCooldown(30);
            } else {
                setError(response.message || 'Failed to send OTP');
            }
        } catch (err) {
            setError('Failed to send OTP. Please try again.');
            console.error('OTP send error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (!otp || otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await postData('/api/admin/verify-delete-otp', {
                phone: adminPhone,
                otp: otp
            });

            if (response.error === false) {
                onVerified();
                handleClose();
            } else {
                setError(response.message || 'Invalid OTP');
            }
        } catch (err) {
            setError('OTP verification failed. Please try again.');
            console.error('OTP verification error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setStep('confirm');
        setOtp('');
        setError('');
        setCooldown(0);
        setLoading(false);
        onClose();
    };

    const handleOtpChange = (e) => {
        const value = e.target.value.replace(/\D/g, '').slice(0, 6);
        setOtp(value);
        if (error) setError('');
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="xs"
            fullWidth
            PaperProps={{
                style: {
                    borderRadius: 6,
                    overflow: 'hidden',
                    border: '1px solid #e2e8f0',
                }
            }}
        >
            <div style={{
                height: 4,
                background: step === 'confirm'
                    ? 'linear-gradient(90deg, #ef4444, #f97316, #ec4899)'
                    : 'linear-gradient(90deg, #4f46e5, #0ea5e9, #10b981)',
            }} />
            {step === 'confirm' ? (
                <>
                    <DialogTitle sx={{ pb: 1 }}>
                        <Box display="flex" alignItems="center" gap={1.5}>
                            <span 
                                style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 5,
                                    background: 'linear-gradient(135deg, #fee2e2, #fecaca)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <MdWarning size={20} color="#dc2626" />
                            </span>
                            <Typography variant="h6" fontWeight={700} fontSize={17}>
                                Confirm Delete
                            </Typography>
                        </Box>
                    </DialogTitle>
                    <DialogContent>
                        <Typography variant="body2" color="text.secondary" mb={2}>
                            {itemCount > 1 
                                ? `Are you sure you want to delete ${itemCount} selected items?`
                                : `Are you sure you want to delete "${itemName}"?`
                            }
                        </Typography>
                        <Alert severity="warning" icon={<MdSecurity />} sx={{ borderRadius: '5px' }}>
                            For security, an OTP will be sent to <strong>{adminPhone}</strong> for verification.
                        </Alert>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
                        <Button
                            variant="outlined"
                            onClick={handleClose}
                            disabled={loading}
                            sx={{ textTransform: 'none', borderRadius: '4px', fontWeight: 700 }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color="error"
                            onClick={handleSendOtp}
                            disabled={loading}
                            sx={{
                                textTransform: 'none',
                                borderRadius: '4px',
                                fontWeight: 700,
                                minWidth: 120,
                                background: 'linear-gradient(120deg, #dc2626, #ea580c)',
                            }}
                        >
                            {loading ? <CircularProgress size={20} color="inherit" /> : 'Send OTP'}
                        </Button>
                    </DialogActions>
                </>
            ) : (
                <>
                    <DialogTitle sx={{ pb: 1 }}>
                        <Box display="flex" alignItems="center" gap={1.5}>
                            <span 
                                style={{
                                    width: 36,
                                    height: 36,
                                    borderRadius: 5,
                                    background: 'linear-gradient(135deg, #dbeafe, #e0e7ff)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <MdSecurity size={20} color="#4f46e5" />
                            </span>
                            <Typography variant="h6" fontWeight={700} fontSize={17}>
                                Enter OTP
                            </Typography>
                        </Box>
                    </DialogTitle>
                    <DialogContent>
                        <Typography variant="body2" color="text.secondary" mb={2}>
                            Please enter the 6-digit OTP sent to <strong>{adminPhone}</strong>
                        </Typography>
                        <TextField
                            fullWidth
                            label="Enter OTP"
                            value={otp}
                            onChange={handleOtpChange}
                            placeholder="000000"
                            inputProps={{
                                maxLength: 6,
                                style: {
                                    fontSize: '22px',
                                    letterSpacing: '8px',
                                    textAlign: 'center',
                                    fontWeight: 700
                                }
                            }}
                            error={!!error}
                            helperText={error}
                            autoFocus
                            onKeyPress={(e) => {
                                if (e.key === 'Enter' && otp.length === 6) {
                                    handleVerifyOtp();
                                }
                            }}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '4px'
                                }
                            }}
                        />
                        <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="caption" color="text.secondary">
                                Didn't receive OTP?
                            </Typography>
                            <Button
                                size="small"
                                onClick={handleSendOtp}
                                disabled={loading || cooldown > 0}
                                sx={{ textTransform: 'none', borderRadius: '4px', fontWeight: 700 }}
                            >
                                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                            </Button>
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
                        <Button
                            variant="outlined"
                            onClick={handleClose}
                            disabled={loading}
                            sx={{ textTransform: 'none', borderRadius: '4px', fontWeight: 700 }}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleVerifyOtp}
                            disabled={loading || otp.length !== 6}
                            sx={{
                                textTransform: 'none',
                                borderRadius: '4px',
                                fontWeight: 700,
                                minWidth: 130,
                                background: 'linear-gradient(120deg, #4f46e5, #0ea5e9)',
                            }}
                        >
                            {loading ? <CircularProgress size={20} color="inherit" /> : 'Verify & Delete'}
                        </Button>
                    </DialogActions>
                </>
            )}
        </Dialog>
    );
};

export default DeleteOtpVerification;
