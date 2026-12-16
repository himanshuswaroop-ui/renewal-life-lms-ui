import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    MenuItem,
    Typography,
    Box,
    Grid,
    IconButton,
    InputAdornment,
    CircularProgress,
    Snackbar,
    Alert,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ClearIcon from '@mui/icons-material/Clear';
import { fetchLocalStorage } from "../../utils";
import { usePartnerDeatilsV2 } from '../../hooks/usePartnerDeatilsV2';
import type { 
    PartnerDispositionModalProps, 
    DispositionItem, 
    SubDispositionItem, 
} from '../../types/partnerDetails';
import { 
    DISPOSITION_TYPES_MAPPING
} from '../../constants/appConfig';
import { useAppSelector } from '../../app/hooks';

// Mapping functions to convert API response to modal types
const mapApiDispositionToModal = (apiDisposition: any): DispositionItem => {
    return {
        dialer_sub_status_id: apiDisposition.dialerStatusId || 0,
        dialer_sub_status_name: apiDisposition.dialerStatusName || ''
    };
};

const mapApiSubDispositionToModal = (apiSubDisposition: any): SubDispositionItem => {
    return {
        // dialer_sub_sub_status_id: apiSubDisposition.dialerSubStatusId || 0,
        // dialer_sub_sub_status_name: apiSubDisposition.dialerSubStatusName || '',
        // Add default values for other required properties
        status_name: apiSubDisposition.dialerStatusName || '',
        sub_status_name: apiSubDisposition.dialerSubStatusName || '',
        // sub_sub_status_name: apiSubDisposition.dialerSubStatusName || '',
        status_id: apiSubDisposition.dialerStatusId,
        sub_status_id: apiSubDisposition.dialerSubStatusId,
        // sub_sub_status_id: apiSubDisposition.dialerSubStatusId,
        is_callback: apiSubDisposition.isCallback || 0,
        is_close_status: apiSubDisposition.isCloseStatus,
        is_hot: apiSubDisposition.isHot,
        is_booking_status: apiSubDisposition.isBookingStatus,
        dialer_status_name: apiSubDisposition.dialerStatusName || '',
        dialer_sub_status_name: apiSubDisposition.dialerSubStatusName || '',
        dialer_status_id: apiSubDisposition.dialerStatusId,
        dialer_sub_status_id: apiSubDisposition.dialerSubStatusId,
        priority: apiSubDisposition.priority,
        is_calender: apiSubDisposition.isCalender,
        isRedial: apiSubDisposition.isRedial
    };
};

const PartnerDispositionModal: React.FC<PartnerDispositionModalProps> = ({ 
    open, 
    onClose, 
    fetchLeads = () => {}, 
    dialerCall = false,
    renewalCallData = {},
    fetchActivityData
}) => {
    const ALT_CONTACTS_TEMP_KEY = 'lms_partner_alt_contacts_temp';
    const [disposition, setDisposition] = useState<DispositionItem | ''>('');
    const [subDisposition, setSubDisposition] = useState<SubDispositionItem | ''>('');
    const [date, setDate] = useState<string>('');
    const [time, setTime] = useState<string>('');
    const [comment, setComment] = useState<string>('');
    const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');
    const [snackbarMessage, setSnackbarMessage] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [showFollowBackDateTime, setShowFollowBackDateTime] = useState<boolean>(false);
    const [dispositionList, setDispositionList] = useState<DispositionItem[]>([]);
    const [subDispositionList, setSubDispositionList] = useState<SubDispositionItem[]>([]);
    const [apiDispositionList, setApiDispositionList] = useState<any[]>([]);
    const [loggedInUserData] = useState<any>(
        fetchLocalStorage('user', {})
    );
    const [minFollowupDateTime, setMinFollowupDateTime] = useState<Date | null>(null);
    const [timeError, setTimeError] = useState<string>('');
    const { selectedPartner } = useAppSelector((state) => state.partner);

    // Use the usePartnerDeatilsV2 hook for disposition data and marking
    const {
        dispositions: apiDispositions,
        subDispositions: apiSubDispositions,
        dispositionsLoading,
        getDispositionList,
        getSubDispositionList,
        markDisposition
    } = usePartnerDeatilsV2();


    // Get session data
    const dealerId = selectedPartner?.dealer_id || 0;
    // const gcdCode = sessionStorage.getItem('gcdCode') || '';
    // const dealerName = sessionStorage.getItem('dealerName') || '';
    const employeeCode = loggedInUserData?.empCode || '';
    // const agentName = `${loggedInSessionData?.loginData?.firstName || ''}${loggedInSessionData?.loginData?.lastName || ''}`;

    useEffect(() => {
        if (open) {
            // Fetch disposition list when modal opens
            getDispositionList(DISPOSITION_TYPES_MAPPING.PARTNER_LEVEL);
        }
    }, [open, getDispositionList]);

    // Map API dispositions to modal dispositions
    useEffect(() => {
        if (apiDispositions.length > 0) {
            const mappedDispositions = apiDispositions.map(mapApiDispositionToModal);
            setDispositionList(mappedDispositions);
            setApiDispositionList(apiDispositions); // Store original API data
        }
    }, [apiDispositions]);

    // Map API sub-dispositions to modal sub-dispositions
    useEffect(() => {
        if (apiSubDispositions.length > 0) {
            const mappedSubDispositions = apiSubDispositions.map(mapApiSubDispositionToModal);
            setSubDispositionList(mappedSubDispositions);
        }
    }, [apiSubDispositions]);

    useEffect(() => {
        if (disposition && typeof disposition === 'object') {
            setSubDisposition('');
            // Find the corresponding API disposition to get the original data
            const apiDisposition = apiDispositionList.find(api =>
                api.dialerStatusId === disposition.dialer_sub_status_id
            );
            if (apiDisposition) {
                getSubDispositionList(apiDisposition.dialerId, apiDisposition.dialerStatusId);
            }
        }
    }, [disposition, getSubDispositionList, apiDispositionList]);

    useEffect(() => {
        if (typeof subDisposition === 'object' && subDisposition) {
            const shouldShow = subDisposition.is_calender ? true : false;
            setShowFollowBackDateTime(shouldShow);
            if (shouldShow) {
                const now = new Date();
                now.setMinutes(now.getMinutes() + 10);
                now.setSeconds(0, 0);
                setMinFollowupDateTime(now);
            } else {
                setMinFollowupDateTime(null);
                setTimeError('');
            }
        } else {
            setShowFollowBackDateTime(false);
            setMinFollowupDateTime(null);
            setTimeError('');
        }
    }, [subDisposition]);

    const getLocalDateString = (d: Date) => {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getLocalTimeString = (d: Date) => {
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    const formatMinFollowupMessage = () => {
        if (!minFollowupDateTime) return '';

        const options: Intl.DateTimeFormatOptions = {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        };

        return minFollowupDateTime.toLocaleString('en-GB', options).replace(',', '');
    };

    const validateFollowupDateTime = (selectedDate: string, selectedTime: string) => {
        if (!showFollowBackDateTime || !selectedDate || !selectedTime || !minFollowupDateTime) {
            setTimeError('');
            return;
        }

        const selectedDateTime = new Date(`${selectedDate}T${selectedTime}:00`);
        if (isNaN(selectedDateTime.getTime())) {
            setTimeError('');
            return;
        }

        if (selectedDateTime < minFollowupDateTime) {
            setTimeError(
                `Please select a time greater than ${formatMinFollowupMessage()}.`
            );
        } else {
            setTimeError('');
        }
    };

    const handleDateChange = (value: string) => {
        setDate(value);
        validateFollowupDateTime(value, time);
    };

    const handleTimeChange = (value: string) => {
        setTime(value);
        validateFollowupDateTime(date, value);
    };

    const handleDateKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        // Prevent typing more than 4 digits in year field
        const input = e.target as HTMLInputElement;
        const currentValue = input.value || '';
        const dateParts = currentValue.split('-');
        const yearPart = dateParts[0] || '';
        
        // Allow navigation and deletion keys
        const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', 'Home', 'End', 'Enter'];
        
        // Only check if user is typing a digit
        if (/[0-9]/.test(e.key) && !allowedKeys.includes(e.key) && !e.ctrlKey && !e.metaKey) {
            const cursorPosition = input.selectionStart || 0;
            const firstDashIndex = currentValue.indexOf('-');
            
            // Check if cursor is in the year portion (before first dash or within first 4 characters)
            const isInYearPortion = firstDashIndex === -1 ? cursorPosition < 4 : cursorPosition <= firstDashIndex;
            // Only prevent if we're in year portion AND year already has 4 non-zero digits
            // Check if year has 4 meaningful digits (not all zeros)
            const yearDigits = yearPart.replace(/^0+/, ''); // Remove leading zeros
            if (isInYearPortion && yearDigits.length >= 4) {
                e.preventDefault();
                return false;
            }
        }
    };

    const handleSubmit = async (): Promise<void> => {
        setIsSubmitting(true);
        try {
            const response = await markDealerDisposition();
            setSnackbarSeverity('success');
            setSnackbarMessage(response.data.message || 'Disposition marked successfully!');
            setSnackbarOpen(true);
            // Clear temp alternate-contacts cache after marking disposition
            localStorage.removeItem(ALT_CONTACTS_TEMP_KEY);
            onClose();
            setDate('');
            setTime('');
            setComment('');
            setDisposition('');
            setSubDisposition('');
            // Refresh activity data to show the new disposition entry
            if (fetchActivityData && dealerId) {
                await fetchActivityData({ dealer_id: dealerId });
            }
            fetchLeads();
        } catch (err) {
            console.error(err);
            setSnackbarSeverity('error');
            setSnackbarMessage(err instanceof Error ? err.message : 'Failed to mark disposition.');
            setSnackbarOpen(true);
            setDate('');
            setTime('');
            setComment('');
            setDisposition('');
            setSubDisposition('');
            localStorage.removeItem(ALT_CONTACTS_TEMP_KEY);
            // Refresh activity data even on error to ensure consistency
            if (fetchActivityData && dealerId) {
                await fetchActivityData({ dealer_id: dealerId });
            }
            fetchLeads();
        } finally {
            setIsSubmitting(false);
        }
    };

    const markDealerDisposition = async (): Promise<any> => {
        try {
            const isCallConnected = renewalCallData?.call_connected_status || 0;
            if (typeof subDisposition === 'object' && subDisposition) {
                const alternateContactId = JSON.parse(localStorage.getItem(ALT_CONTACTS_TEMP_KEY) || '{}')?.id;

                const requestBody = {
                    dealer_id: renewalCallData?.lead_id || dealerId,
                    agent_id: renewalCallData?.agent_id || employeeCode,
                    dialer_status_id: subDisposition.dialer_status_id,
                    dialer_sub_status_id: subDisposition.dialer_sub_status_id,
                    dialer_status_name: subDisposition.dialer_status_name,
                    dialer_sub_status_name: subDisposition.dialer_sub_status_name,
                    comments: comment,
                    call_type: renewalCallData?.call_type || "Outbound",
                    call_connected_status: isCallConnected,
                    // call_duration: 300, // Default duration
                    customer_talk_time: "", 
                    // call_datetime: new Date().toISOString(),
                    // recording_link: "", // Empty for now
                    is_hot: subDisposition.is_hot ? 1 : 0,
                    priority: subDisposition.priority || 0,
                    followup_datetime: date && time ? `${date}T${time}` : "",
                    is_calender: subDisposition.is_calender ? 1 : 0,
                    ...(alternateContactId ? { alternate_contact_id: alternateContactId } : {}),
                };

                const response = await markDisposition(requestBody);

                return response;
            }
        } catch (err) {
            console.error('Failed to mark disposition', err);
            throw err;
        }
    };

    return (
        <>
            <Dialog
                open={open}
                onClose={(_event, reason) => {
                    if (dialerCall && reason === 'backdropClick') return; // prevent close
                    onClose(); // allow close otherwise
                }}
                fullWidth
                PaperProps={{ style: { borderRadius: 20, maxWidth: '560px' } }}
            >
                <DialogTitle sx={{ fontSize: 24, fontWeight: 600 }}>
                    Partner Disposition
                    {!dialerCall && <IconButton onClick={onClose} size="small" sx={{ position: 'absolute', right: '30px' }}>
                        <CloseIcon />
                    </IconButton>}
                </DialogTitle>
                <DialogContent>
                    <Box>
                        <div style={{display:'flex',gap:'16px',marginBottom:'24px'}}>
                            <TextField
                                select
                                value={disposition}
                                onChange={(e) => setDisposition(e.target.value as any)}
                                size="small"
                                fullWidth
                                disabled={dispositionsLoading}
                                sx={{
                                    width: 'auto',
                                    minWidth: 160,
                                    borderRadius: '8px',
                                    backgroundColor: '#FFFFFF',
                                    '& fieldset': { borderColor: '#3338461A' },
                                }}
                                SelectProps={{
                                    displayEmpty: true,
                                    renderValue: selected =>
                                        (selected && typeof selected === 'object' && 'dialer_sub_status_name' in selected) 
                                            ? (selected as DispositionItem).dialer_sub_status_name 
                                            : <span style={{ color: '#888' }}>Disposition</span>
                                }}
                            >
                                <MenuItem value="" disabled>
                                    Disposition
                                </MenuItem>
                                {dispositionList.length === 0 && !dispositionsLoading ? (
                                    <MenuItem value="" disabled>
                                        <span style={{ color: '#ff6b6b' }}>No dispositions available</span>
                                    </MenuItem>
                                ) : (
                                    dispositionList.map((item) => (
                                        <MenuItem key={item.dialer_sub_status_id} value={item as any}>
                                            {item.dialer_sub_status_name}
                                        </MenuItem>
                                    ))
                                )}
                            </TextField>
                            {dispositionsLoading && (
                                <CircularProgress size={20} sx={{ marginLeft: 1 }} />
                            )}
                            {dispositionList.length === 0 && !dispositionsLoading && (
                                <Button
                                    size="small"
                                    onClick={() => {
                                        getDispositionList(DISPOSITION_TYPES_MAPPING.PARTNER_LEVEL);
                                    }}
                                    sx={{ marginLeft: 1, fontSize: '12px' }}
                                >
                                    Retry Disposition
                                </Button>
                            )}
                            <TextField
                                select
                                value={subDisposition}
                                onChange={(e) => setSubDisposition(e.target.value as any)}
                                size="small"
                                fullWidth
                                sx={{
                                    width: 'auto',
                                    minWidth: 180,
                                    borderRadius: '8px',
                                    backgroundColor: '#FFFFFF',
                                    '& fieldset': { borderColor: '#3338461A' },
                                }}
                                SelectProps={{
                                    displayEmpty: true,
                                    renderValue: selected =>
                                        (selected && typeof selected === 'object' && 'dialer_sub_status_name' in selected) 
                                            ? (selected as SubDispositionItem).dialer_sub_status_name 
                                            : <span style={{ color: '#888' }}>Sub Disposition</span>
                                }}
                            >
                                <MenuItem value="" disabled>
                                    Sub Disposition
                                </MenuItem>
                                {subDispositionList.map((item) => (
                                    <MenuItem key={item.dialer_sub_status_id} value={item as any}>
                                        {item.dialer_sub_status_name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </div>

                        {showFollowBackDateTime && <Typography variant="subtitle1" sx={{ fontWeight: 500, marginBottom: '12px' }}>
                            Add Call Back Date Time
                        </Typography>}
                        {showFollowBackDateTime && <div style={{display:'flex',gap:'16px',marginBottom:'24px'}}>
                                <TextField
                                    type="date"
                                    value={date}
                                    onChange={(e) => handleDateChange(e.target.value)}
                                    onKeyDown={handleDateKeyDown}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    fullWidth
                                    inputProps={{
                                        placeholder: 'Enter Date',
                                        min: minFollowupDateTime ? getLocalDateString(minFollowupDateTime) : undefined,
                                    }}
                                    sx={{
                                        width: '140px',
                                        borderRadius: '8px',
                                        backgroundColor: '#FFFFFF',
                                        '& input::placeholder': { color: '#888' },
                                        '& fieldset': { borderColor: '#3338461A' }
                                    }}
                                />
                            <TextField
                                type="time"
                                value={time}
                                onChange={(e) => handleTimeChange(e.target.value)}
                                InputLabelProps={{ shrink: true }}
                                size="small"
                                fullWidth
                                inputProps={{
                                    placeholder: 'Enter Time',
                                    min:
                                        minFollowupDateTime &&
                                        date === getLocalDateString(minFollowupDateTime)
                                            ? getLocalTimeString(minFollowupDateTime)
                                            : undefined,
                                }}
                                sx={{
                                    width: '140px',
                                    borderRadius: '8px',
                                    backgroundColor: '#FFFFFF',
                                    '& input::placeholder': { color: '#888' },
                                    '& fieldset': { borderColor: '#3338461A' }
                                }}
                                InputProps={{
                                    endAdornment: time ? (
                                        <InputAdornment position="end">
                                            <IconButton onClick={() => handleTimeChange('')} edge="end" size="small">
                                                <ClearIcon fontSize="small" />
                                            </IconButton>
                                        </InputAdornment>
                                    ) : null
                                }}
                            />
                        </div>}
                        {showFollowBackDateTime && timeError && (
                            <Typography variant="caption" color="error" sx={{ marginTop: '-16px', marginBottom: '16px' }}>
                                {timeError}
                            </Typography>
                        )}

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12 }}>
                                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 500 }}>
                                    Add Comment
                                </Typography>
                                <Box
                                    sx={{
                                        position: 'relative',
                                        borderRadius: '8px',
                                        border: '1px solid #3338461A',
                                        backgroundColor: '#FFFFFF'
                                    }}
                                >
                                    <TextField
                                        placeholder="Write a comment"
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        multiline
                                        rows={3}
                                        fullWidth
                                        size="small"
                                        inputProps={{ maxLength: 200 }}
                                        sx={{
                                            '& .MuiInputBase-root': {
                                                borderRadius: '8px',
                                                paddingBottom: '24px'
                                            }
                                        }}
                                    />
                                    <Typography
                                        variant="caption"
                                        sx={{ position: 'absolute', bottom: 8, right: 12, color: '#888' }}
                                    >
                                        {comment.length}/200
                                    </Typography>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ justifyContent: 'flex-start', px: 3, pb: 2 }}>
                    <Button
                        onClick={handleSubmit}
                        disabled={
                            !comment.length ||
                            !disposition ||
                            !subDisposition ||
                            (showFollowBackDateTime && (!time.length || !date.length || !!timeError)) ||
                            isSubmitting
                        } 
                        variant="contained"
                        sx={{
                            backgroundColor: 'red',
                            '&:hover': { backgroundColor: 'darkred' },
                            borderRadius: '8px',
                            minWidth: 100
                        }}
                    >
                        {isSubmitting ? (
                            <CircularProgress size={20} sx={{ color: 'white' }} />
                        ) : (
                            "Submit"
                        )}
                    </Button>
                </DialogActions>
            </Dialog>
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={3000}
                onClose={() => setSnackbarOpen(false)}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setSnackbarOpen(false)}
                    severity={snackbarSeverity}
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </>
    );
};

export default PartnerDispositionModal;
