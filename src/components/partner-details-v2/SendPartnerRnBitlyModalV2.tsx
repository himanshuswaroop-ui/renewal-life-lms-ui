import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    IconButton,
    Radio,
    RadioGroup,
    FormControlLabel,
    FormControl,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

interface SendPartnerRnBitlyModalV2Props {
    open: boolean;
    onClose: () => void;
    onSend: (partnerEmail: string) => void;
    partnerEmail?: string;
}

const SendPartnerRnBitlyModalV2: React.FC<SendPartnerRnBitlyModalV2Props> = ({
    open,
    onClose,
    onSend,
    partnerEmail,
}) => {
    const [emailOption, setEmailOption] = useState<'default' | 'other'>('default');
    const [email, setEmail] = useState<string>(''); // For custom email input
    const [defaultEmail, setDefaultEmail] = useState<string>(partnerEmail || ''); // Store the original partner email

    // Function to mask email (show start and end, mask the center)
    const maskEmail = (email: string): string => {
        if (!email || email.length === 0) return '';
        
        const atIndex = email.indexOf('@');
        if (atIndex === -1) return email; // Invalid email format
        
        const localPart = email.substring(0, atIndex);
        const domainPart = email.substring(atIndex);
        
        const localLength = localPart.length;
        
        // Always mask the middle part, regardless of length
        if (localLength <= 1) {
            // If only 1 character, show it as is
            return email;
        } else if (localLength === 2) {
            // For 2 chars: show first 1, mask 1
            return `${localPart[0]}x${domainPart}`;
        } else if (localLength === 3) {
            // For 3 chars: show first 1, mask 1, show last 1
            return `${localPart[0]}x${localPart[2]}${domainPart}`;
        } else if (localLength <= 7) {
            // For 4-7 chars: show first 1, mask middle, show last 1
            const startChar = localPart[0];
            const endChar = localPart[localLength - 1];
            const maskedLength = localLength - 2;
            return `${startChar}${'x'.repeat(maskedLength)}${endChar}${domainPart}`;
        } else {
            // For 8+ chars: show first 4, mask middle, show last 4
            const startChars = localPart.substring(0, 4);
            const endChars = localPart.substring(localLength - 4);
            const maskedLength = localLength - 8;
            return `${startChars}${'x'.repeat(maskedLength)}${endChars}${domainPart}`;
        }
    };

    // Validate email format
    const isValidEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const isSendDisabled = () => {
        // Check if a valid email is available
        const emailToUse = emailOption === 'default' ? defaultEmail : email;
        if (!emailToUse.trim() || !isValidEmail(emailToUse.trim())) {
            return true;
        }
        return false;
    };

    const handleSend = () => {
        if (isSendDisabled()) {
            return;
        }

        // Use default email or custom email based on selection
        const emailToUse = emailOption === 'default' ? defaultEmail : email.trim();
        onSend(emailToUse);
        onClose();
    };

    useEffect(() => {
        if (open) {
            // Reset email option to default
            setEmailOption('default');
            // Clear custom email input
            setEmail('');
            // Update default email from prop
            setDefaultEmail(partnerEmail || '');
        }
    }, [open, partnerEmail]);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: {
                    position: "relative",
                    left: "-20px",
                    fontFamily: "Poppins",
                    borderRadius: "20px",
                },
            }}
        >
            <DialogTitle
                sx={{
                    fontWeight: 600,
                    fontSize: "18px",
                    pr: 5,
                    position: "relative",
                    fontFamily: "Poppins",
                }}
            >
                Send RN/Bitly Links
                <IconButton
                    onClick={onClose}
                    size="small"
                    sx={{
                        position: "absolute",
                        right: 8,
                        top: 8,
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent sx={{ display: "flex", flexDirection: "column", gap: "16px", mt: 1, fontFamily: "Poppins", paddingBottom: "8px" }}>
                <TextField
                    fullWidth
                    value={emailOption === 'default' ? maskEmail(defaultEmail) : email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address"
                    disabled={emailOption === 'default'}
                    sx={{ 
                        fontFamily: "Poppins",
                        '& .MuiInputBase-input.Mui-disabled': {
                            WebkitTextFillColor: '#000',
                            color: '#000',
                            opacity: 1,
                        },
                        '& .MuiInputBase-root.Mui-disabled': {
                            '& fieldset': {
                                borderColor: 'rgba(0, 0, 0, 0.23)',
                            },
                        },
                    }}
                />
            </DialogContent>

            <DialogActions sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '3px', paddingTop: 'unset' }}>
                <FormControl component="fieldset">
                    <RadioGroup
                        row
                        value={emailOption}
                        onChange={(e) => {
                            setEmailOption(e.target.value as 'default' | 'other');
                            if (e.target.value === 'other') {
                                setEmail(''); // Clear email when switching to other
                            } else {
                                setEmail(''); // Clear custom email when switching back to default
                            }
                        }}
                        sx={{ gap: '16px' }}
                    >
                        <FormControlLabel
                            value="default"
                            control={
                                <Radio
                                    sx={{
                                        color: '#d32f2f',
                                        '&.Mui-checked': {
                                            color: '#d32f2f',
                                        },
                                    }}
                                />
                            }
                            label={
                                <span style={{ fontFamily: 'Poppins', color: '#000' }}>
                                    Use Default Email
                                </span>
                            }
                        />
                        <FormControlLabel
                            value="other"
                            control={
                                <Radio
                                    sx={{
                                        color: '#d32f2f',
                                        '&.Mui-checked': {
                                            color: '#d32f2f',
                                        },
                                    }}
                                />
                            }
                            label={
                                <span style={{ fontFamily: 'Poppins', color: '#000' }}>
                                    Use Other Email
                                </span>
                            }
                        />
                    </RadioGroup>
                </FormControl>
                <Button
                    variant="contained"
                    sx={{
                        backgroundColor: "#d32f2f",
                        "&:hover": { backgroundColor: "#b71c1c" },
                        "&:disabled": { backgroundColor: "#ccc" },
                        borderRadius: "8px",
                        textTransform: "none",
                        fontFamily: "Poppins",
                    }}
                    onClick={handleSend}
                    disabled={isSendDisabled()}
                >
                    Send
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default SendPartnerRnBitlyModalV2;
