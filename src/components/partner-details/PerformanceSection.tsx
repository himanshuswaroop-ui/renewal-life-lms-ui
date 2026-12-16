import React from 'react';
import {
    Paper,
    Box,
    Typography,
    Divider,
    Grid,
} from '@mui/material';
import type { CaseDetails, CallDetails } from '../../types/partnerDetails';

interface PerformanceSectionProps {
    caseDetails: CaseDetails;
    callDetails: CallDetails;
}

const PerformanceSection: React.FC<PerformanceSectionProps> = ({ 
    caseDetails, 
    callDetails 
}) => {
    const formattedDateTime = callDetails?.latest_call_details?.last_call_datetime
        ? new Intl.DateTimeFormat('en-US', {
            dateStyle: 'long',
            timeStyle: 'short',
        }).format(new Date(callDetails.latest_call_details.last_call_datetime))
        : 'N/A';

    return (
        <Paper className="performance-section" sx={{ p: 2 }}>
            <Box marginLeft={1}>
                <Typography variant="subtitle2" sx={{ m: 0 }} fontSize={15} fontWeight={500} fontFamily={"Poppins"}>
                    Performance Details
                </Typography>
            </Box>
            <Divider className="performance-divider" />
            <Grid container spacing={2} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle2" color="text.primary" gutterBottom marginLeft={1} fontFamily={"Poppins"}>
                        CASE DETAILS
                    </Typography>
                    <Box className="performance-key-value" sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: '1 1 45%' }}>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Total MTD Cases: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{caseDetails.total_mtd_cases ?? 'N/A'}</Typography>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Total MTD Renewed: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{caseDetails.total_mtd_renewed ?? 'N/A'}</Typography>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Current Month Upcoming: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{caseDetails.upcoming_cases ?? 'N/A'}</Typography>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Current Month Renewed From Upcoming: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{caseDetails.upcoming_renewed_cases ?? 'N/A'}</Typography>
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: '1 1 45%' }}>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Last Month Missed: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{caseDetails.last_month_missed_cases ?? 'N/A'}</Typography>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                MTD Missed Case: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{caseDetails.mtd_missed_cases ?? 'N/A'}</Typography>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Next Month Cases: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{caseDetails.next_month_cases ?? 'N/A'}</Typography>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Next Month Renewed: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{caseDetails.next_month_renewed ?? 'N/A'}</Typography>
                            </Typography>
                        </Box>
                    </Box>
                </Grid>
                <Divider orientation="vertical" flexItem className="vertical-divider" />
                <Grid size={{ xs: 12, md: 5 }}>
                    <Typography variant="subtitle2" color="text.primary" gutterBottom marginLeft={1} fontFamily={"Poppins"}>
                        CALL DETAILS
                    </Typography>

                    <Box className="performance-key-value" sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: '1 1 45%' }}>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Total Attempts: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{callDetails?.total_attempts ?? 'N/A'}</Typography>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Last Call Duration: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{callDetails?.latest_call_details?.last_call_duration ?? 'N/A'} sec</Typography>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Last Call Date and Time:{' '}
                                <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{formattedDateTime}</Typography>
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: '1 1 45%' }}>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Connected Calls: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{callDetails?.total_connected_calls ?? 'N/A'}</Typography>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Connection Rate: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{callDetails?.connection_rate}%</Typography>
                            </Typography>
                            <Typography variant="body2" color="text.secondary" fontFamily={"Poppins"}>
                                Last Call Status: <Typography color="text.primary" display="inline" fontFamily={"Poppins"}>{callDetails?.latest_call_details?.last_call_status ?? 'N/A'}</Typography>
                            </Typography>
                        </Box>
                    </Box>
                </Grid>
            </Grid>
        </Paper>
    );
};

export default PerformanceSection;
