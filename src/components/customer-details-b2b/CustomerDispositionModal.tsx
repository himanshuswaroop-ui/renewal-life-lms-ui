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
    IconButton,
    InputAdornment,
    CircularProgress,
    Snackbar,
    Alert,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ClearIcon from '@mui/icons-material/Clear';
import { getCustomerDispositionsForStage } from "../../constants/dispositionConstants";
import { useCustomerDetailsB2B } from "../../hooks/useCustomerDetailsB2B";
import { useCustomerDetailsB2C } from "../../hooks/useCustomerDetailsB2C";
import { useAppSelector } from '../../app/hooks';
import { fetchLocalStorage } from '../../utils';

// Mapping functions to convert API response to modal types
const mapApiDispositionToModal = (apiDisposition: any): Disposition => {
    return {
        dialer_sub_status_id: apiDisposition.dialerStatusId || 0,
        dialer_sub_status_name: apiDisposition.dialerStatusName || '',
        status_name: apiDisposition.dialerStatusName || ''
    };
};

const mapApiSubDispositionToModal = (apiSubDisposition: any): SubDisposition => {
    return {
        dialer_sub_sub_status_id: apiSubDisposition.dialerSubStatusId || 0,
        dialer_sub_sub_status_name: apiSubDisposition.dialerSubStatusName || '',
        status_name: apiSubDisposition.dialerStatusName || '',
        sub_status_name: apiSubDisposition.dialerSubStatusName || '',
        sub_sub_status_name: apiSubDisposition.dialerSubStatusName || '',
        status_id: apiSubDisposition.dialerStatusId,
        sub_status_id: apiSubDisposition.dialerSubStatusId,
        sub_sub_status_id: apiSubDisposition.dialerSubStatusId,
        is_callback: apiSubDisposition.isCallback || false,
        is_close_status: apiSubDisposition.isCloseStatus || false,
        is_hot: apiSubDisposition.isHot || false,
        is_booking_status: apiSubDisposition.isBookingStatus || false,
        dialer_status_name: apiSubDisposition.dialerStatusName || '',
        dialer_sub_status_name_slug: apiSubDisposition.dialerSubStatusName || '',
        dialer_sub_sub_status_name_slug: apiSubDisposition.dialerSubStatusName || '',
        dialer_status_id: apiSubDisposition.dialerStatusId,
        dialer_sub_status_id: apiSubDisposition.dialerSubStatusId,
        priority: apiSubDisposition.priority || 0,
        is_calender: apiSubDisposition.isCalender || false,
        isRedial: apiSubDisposition.isRedial || false
    };
};

interface CustomerDispositionModalProps {
    open: boolean;
    onClose: () => void;
    renewalCallData?: any;
    getLeadActivityDetails?: () => void;
    dialerCall?: boolean;
    /** Lead stage from case-details API; dispositions with stage >= this are shown. Falls back to Redux caseStage when opened from Dialer. */
    stage?: number | null;
}

interface Disposition {
    dialer_sub_status_id: number;
    dialer_sub_status_name: string;
    status_name: string;
}

interface SubDisposition {
    dialer_sub_sub_status_id: number;
    dialer_sub_sub_status_name: string;
    status_name: string;
    sub_status_name: string;
    sub_sub_status_name: string;
    status_id: number;
    sub_status_id: number;
    sub_sub_status_id: number;
    is_callback: boolean;
    is_close_status: boolean;
    is_hot: boolean;
    is_booking_status: boolean;
    dialer_status_name: string;
    dialer_sub_status_name_slug: string;
    dialer_sub_sub_status_name_slug: string;
    dialer_status_id: number;
    dialer_sub_status_id: number;
    priority: number;
    is_calender: boolean;
    isRedial: boolean;
}

const CustomerDispositionModal: React.FC<CustomerDispositionModalProps> = ({ 
    open, 
    onClose, 
    renewalCallData = {}, 
    getLeadActivityDetails = () => { }, 
    dialerCall = false,
    stage: stageProp 
}) => {
    const [disposition, setDisposition] = useState<Disposition | ''>('');
    const [subDisposition, setSubDisposition] = useState<SubDisposition | ''>('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [comment, setComment] = useState('');
    const [dispositionList, setDispositionList] = useState<Disposition[]>([]);
    const [subDispositionList, setSubDispositionList] = useState<SubDisposition[]>([]);
    const [apiDispositionList, setApiDispositionList] = useState<any[]>([]);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [showFollowBackDateTime, setShowFollowBackDateTime] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [minFollowupDateTime, setMinFollowupDateTime] = useState<Date | null>(null);
    const [timeError, setTimeError] = useState<string>('');

    // Determine business type to use appropriate hook
    const isCustomerB2CPage = localStorage.getItem('isCustomerB2CPage') === "true";
    
    const b2bHook = useCustomerDetailsB2B();
    const b2cHook = useCustomerDetailsB2C();
    
    // Use appropriate hook based on page type (sub-disposition API + mark disposition only; disposition list from constants)
    const { 
        subDispositions: apiSubDispositions,
        fetchRenewalsSubDispositionList,
        markCustomerDisposition 
    } = isCustomerB2CPage ? b2cHook : b2bHook;

    const [loggedInUserData] = useState<any>(
        fetchLocalStorage('user', {})
    );
    const { selectedLeadData: selectedLeadDataB2B, caseStage: caseStageB2B } = useAppSelector((state) => state.customerB2B);
    const { selectedLeadData: selectedLeadDataB2C, caseStage: caseStageB2C } = useAppSelector((state) => state.customerB2C);
    const caseStage = isCustomerB2CPage ? caseStageB2C : caseStageB2B;
    const effectiveStage = stageProp ?? caseStage ?? undefined;
    
    // Priority: renewalCallData (from Dialer) > Redux state based on page type
    const leadId = renewalCallData?.lead_id 
        ? renewalCallData.lead_id.toString() 
        : (isCustomerB2CPage 
            ? (selectedLeadDataB2C?.lead_id || "") 
            : (selectedLeadDataB2B?.lead_id || ""));
    
    const employeeCode = loggedInUserData?.empCode || "";

    // Customer dispositions from constants, filtered by lead stage (stage >= apiStage)
    useEffect(() => {
        const allowed = getCustomerDispositionsForStage(effectiveStage);
        const mapped = allowed.map((d) => mapApiDispositionToModal({ dialerId: d.dialerId, dialerStatusId: d.dialerStatusId, dialerStatusName: d.dialerStatusName }));
        setDispositionList(mapped);
        setApiDispositionList(allowed);
        setDisposition('');
        setSubDisposition('');
        setSubDispositionList([]);
    }, [effectiveStage]);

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
            // Find the corresponding API disposition to get the dialerId
            const apiDisposition = apiDispositionList.find(api =>
                api.dialerStatusId === disposition.dialer_sub_status_id
            );
            if (apiDisposition && apiDisposition.dialerId !== undefined) {
                fetchRenewalsSubDispositionList(apiDisposition.dialerId, disposition.dialer_sub_status_id);
            }
        }
    }, [disposition, fetchRenewalsSubDispositionList, apiDispositionList]);

    useEffect(() => {
        const shouldShow = subDisposition && typeof subDisposition === 'object' && subDisposition.is_calender ? true : false;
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

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            await callCustomerDispositionApi();
            setSnackbarSeverity('success');
            setSnackbarMessage('Disposition marked successfully!');
            setSnackbarOpen(true);
            onClose();
            setDate('');
            setTime('');
            setComment('');
            setDisposition('');
            setSubDisposition('');
            getLeadActivityDetails();
        } catch (err) {
            console.error(err);
            setSnackbarSeverity('error');
            setSnackbarMessage('Failed to mark disposition.');
            setSnackbarOpen(true);
            setDate('');
            setTime('');
            setComment('');
            setDisposition('');
            setSubDisposition('');
            getLeadActivityDetails();
        } finally {
            setIsSubmitting(false);
        }
    };


    const callCustomerDispositionApi = async () => {
        try {
            const isCallConnected = renewalCallData?.call_connected_status ?? 0;
            const subDispositionData = subDisposition && typeof subDisposition === 'object' ? subDisposition as SubDisposition : {} as SubDisposition;

            // Get the selected sub-disposition
            const selectedSubDisposition = subDispositionData;

            // Determine business type
            const businessType = isCustomerB2CPage ? "B2C" : "B2B";
            
            const requestBody = {
                lead_id: leadId,
                business_type: businessType,
                agent_id: employeeCode,
                dialer_status_id: selectedSubDisposition.dialer_status_id || 0,
                dialer_sub_status_id: selectedSubDisposition.dialer_sub_status_id || 0,
                dialer_status_name: selectedSubDisposition.dialer_status_name || "",
                dialer_sub_status_name: selectedSubDisposition.dialer_sub_sub_status_name || "",
                comments: comment,
                call_type: "Outbound",
                call_connected_status: isCallConnected,
                call_datetime: new Date().toISOString(),
                is_hot: selectedSubDisposition.is_hot ? 1 : 0,
                priority: selectedSubDisposition.priority || 0,
                followup_datetime: date && time ? `${date}T${time}` : "",
                is_calender: selectedSubDisposition.is_calender ? 1 : 0
            };

            const dispositionResp = await markCustomerDisposition(requestBody);
            if (!dispositionResp?.data) {
                throw new Error('Failed to mark disposition.');
            }
        } catch (err) {
            console.error('Failed to mark customer disposition', err);
            throw err;
        }
    };

    return (
        <>
            <Dialog
                open={open}
                onClose={(_, reason) => {
                    if (dialerCall && reason === 'backdropClick') return; // prevent close
                    onClose(); // allow close otherwise
                }}
                fullWidth
                PaperProps={{ style: { borderRadius: 20, maxWidth: '560px' } }}
            >
                <DialogTitle sx={{ fontSize: 24, fontWeight: 600 }}>
                    Customer Disposition
                    {!dialerCall && <IconButton onClick={onClose} size="small" sx={{ position: 'absolute', right: '30px' }}>
                        <CloseIcon />
                    </IconButton>}
                </DialogTitle>
                <DialogContent>
                    <Box>
                        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                            <TextField
                                select
                                value={disposition}
                                onChange={(e) => setDisposition(e.target.value as any)}
                                size="small"
                                fullWidth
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
                                        selected && typeof selected === 'object' && (selected as Disposition).dialer_sub_status_name ? (selected as Disposition).dialer_sub_status_name : <span style={{ color: '#888' }}>Disposition</span>
                                }}
                            >
                                <MenuItem value="" disabled>
                                    Disposition
                                </MenuItem>
                                {dispositionList.map((item) => (
                                    <MenuItem key={item.dialer_sub_status_id} value={item as any}>
                                        {item.dialer_sub_status_name}
                                    </MenuItem>
                                ))}
                            </TextField>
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
                                        selected && typeof selected === 'object' && (selected as SubDisposition).dialer_sub_sub_status_name ? (selected as SubDisposition).dialer_sub_sub_status_name : <span style={{ color: '#888' }}>Sub Disposition</span>
                                }}
                            >
                                <MenuItem value="" disabled>
                                    Sub Disposition
                                </MenuItem>
                                {subDispositionList.map((item) => (
                                    <MenuItem key={item.dialer_sub_sub_status_id} value={item as any}>
                                        {item.dialer_sub_sub_status_name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </div>

                        {showFollowBackDateTime && <Typography variant="subtitle1" sx={{ fontWeight: 500, marginBottom: '12px' }}>
                            Add Call Back Date Time
                        </Typography>}
                        {showFollowBackDateTime && <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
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
                        </div>
                        }
                        {showFollowBackDateTime && timeError && (
                            <Typography variant="caption" color="error" sx={{ marginTop: '-16px', marginBottom: '16px' }}>
                                {timeError}
                            </Typography>
                        )}

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box>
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
                            </Box>
                        </Box>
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

export default CustomerDispositionModal;
