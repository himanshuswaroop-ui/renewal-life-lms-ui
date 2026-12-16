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
    CircularProgress,
    Snackbar,
    Alert,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { fetchLocalStorage } from "../../utils";
import { usePartnerDeatilsV2 } from '../../hooks/usePartnerDeatilsV2';
import type { 
    LeadDispositionModalProps, 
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

const LeadDispositionModal: React.FC<LeadDispositionModalProps> = ({ 
    open, 
    onClose, 
    selectedLeads, 
    fetchLeads = () => {},
    fetchActivityData
}) => {
    const ALT_CONTACTS_TEMP_KEY = 'lms_partner_alt_contacts_temp';
    const [disposition, setDisposition] = useState<DispositionItem | ''>('');
    const [subDisposition, setSubDisposition] = useState<SubDispositionItem | ''>('');
    const [comment, setComment] = useState<string>('');
    const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');
    const [snackbarMessage, setSnackbarMessage] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [dispositionList, setDispositionList] = useState<DispositionItem[]>([]);
    const [subDispositionList, setSubDispositionList] = useState<SubDispositionItem[]>([]);
    const [apiDispositionList, setApiDispositionList] = useState<any[]>([]);
    const [loggedInUserData] = useState<any>(
        fetchLocalStorage('user', {})
    );
    const { selectedPartner } = useAppSelector((state) => state.partner);

    console.log('loggedInUserData', loggedInUserData);

    // Use the usePartnerDeatilsV2 hook for disposition data and marking
    const {
        dispositions: apiDispositions,
        subDispositions: apiSubDispositions,
        dispositionsLoading,
        getDispositionList,
        getSubDispositionList,
        markLeadDisposition
    } = usePartnerDeatilsV2();

    const dealerId = selectedPartner?.dealer_id || 0;
    const employeeCode = loggedInUserData.empCode || '';

    useEffect(() => {
        if (open) {
            // Fetch disposition list when modal opens
            getDispositionList(DISPOSITION_TYPES_MAPPING.PARTNER_CASE_LEVEL);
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
                getSubDispositionList(apiDisposition.dialerId || 0, apiDisposition.dialerStatusId || 0);
            }
        }
    }, [disposition, getSubDispositionList, apiDispositionList]);

    const handleSubmit = async (): Promise<void> => {
        setIsSubmitting(true);
        try {
            const response = await markLeadDispositionAPI();
            setSnackbarSeverity('success');
            setSnackbarMessage(response.data.message || 'Disposition marked successfully!');
            setSnackbarOpen(true);
            // Clear temp alternate-contacts cache after marking disposition
            localStorage.removeItem(ALT_CONTACTS_TEMP_KEY);
            onClose();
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
            onClose();
            setComment('');
            setDisposition('');
            setSubDisposition('');
            // Refresh activity data even on error to ensure consistency
            if (fetchActivityData && dealerId) {
                await fetchActivityData({ dealer_id: dealerId });
            }
            fetchLeads();
        } finally {
            setIsSubmitting(false);
        }
    };

    const markLeadDispositionAPI = async (): Promise<any> => {
        try {
            if (typeof subDisposition === 'object' && subDisposition) {
                const requestBody = {
                    lead_id: selectedLeads, // Use the selectedLeads array
                    dealer_id: dealerId,
                    dialer_status_name: subDisposition.dialer_status_name,
                    dialer_sub_status_name: subDisposition.dialer_sub_status_name,
                    dialer_status_id: subDisposition.dialer_status_id,
                    dialer_sub_status_id: subDisposition.dialer_sub_status_id,
                    is_booking_status: subDisposition.is_booking_status ? 1 : 0,
                    priority: subDisposition.priority || 0,
                    comments: comment,
                    agent_id: employeeCode,
                    is_calender: subDisposition.is_calender ? 1 : 0
                };

                const response = await markLeadDisposition(requestBody);

                if (!response?.data?.status) {
                    throw new Error(response?.data?.message || 'Failed to mark disposition.');
                }

                return response;
            }
        } catch (err) {
            console.error('Failed to mark lead disposition', err);
            throw err;
        }
    };

    return (
        <>
            <Dialog 
                open={open} 
                onClose={onClose}  
                PaperProps={{ style: { borderRadius: 20, maxWidth: '560px' } }} 
                fullWidth
            >
                <DialogTitle sx={{ fontSize: 24, fontWeight: 600 }}>
                    Case Level Disposition
                    <IconButton onClick={onClose} size="small" sx={{ position: 'absolute', right: '30px' }}>
                        <CloseIcon />
                    </IconButton>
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
                                        getDispositionList(DISPOSITION_TYPES_MAPPING.PARTNER_CASE_LEVEL);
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
                                {subDispositionList?.map((item) => (
                                    <MenuItem key={item?.dialer_sub_status_id} value={item as any}>
                                        {item?.dialer_sub_status_name}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </div>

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
                        disabled={!comment.length || !disposition || !subDisposition || isSubmitting}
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

export default LeadDispositionModal;
