import React, { useState, useRef, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    IconButton,
    TextField,
    Button,
    Tabs,
    Tab,
    Box
} from '@mui/material';
import Slide from '@mui/material/Slide';
import CloseIcon from '@mui/icons-material/Close';
import PermIdentityOutlinedIcon from '@mui/icons-material/PermIdentityOutlined';
import SentimentSatisfiedOutlinedIcon from '@mui/icons-material/SentimentSatisfiedOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import '../../css/components/rnPartnerActivity.css';
import LeadCallDetails from '../customer-details-b2b/LeadCallDetails';
import type { 
    ActivityRecord,
    SubmitActivityCommentRequest,
    SubmitActivityCommentResponse
} from '../../types/partnerDetails';

interface LeadActivityModalV2Props {
    open: boolean;
    onClose: () => void;
    activityData: Record<string, ActivityRecord[]> | null;
    viewActivityRegistrationNumber: string;
    leadId: number;
    dealerId: number;
    agentName: string;
    roleName: string;
    employeeCode: string;
    submitActivityComment: (requestBody: SubmitActivityCommentRequest) => Promise<SubmitActivityCommentResponse>;
    loading?: boolean;
    error?: string | null;
    onRefreshLeadActivity: (leadId: number) => Promise<void>;
}

const LeadActivityModal: React.FC<LeadActivityModalV2Props> = ({ 
    open, 
    onClose, 
    activityData, 
    viewActivityRegistrationNumber, 
    leadId, 
    dealerId, 
    agentName, 
    roleName,
    employeeCode, 
    submitActivityComment,
    loading = false,
    error = null,
    onRefreshLeadActivity
}) => {
    const [comment, setComment] = useState<string>('');
    const [tabValue, setTabValue] = useState<number>(0);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [snackBarData, setSnackBarData] = useState<{
        showSnackbar: boolean;
        message: string;
        value: string;
    }>({
        showSnackbar: false,
        message: '',
        value: '',
    });
    const snackbarTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const allActivitesType = ['Lead Created', 'Lead Revisited', 'Payment Done', 'Lead Closed', 'Follow Up Scheduled', 'Step Changed', 'Advisor Comments', 'Lead Assigned', 'Lead Reassigned', 'Lead Reopened', 'Missed Call', 'SMS Sent', 'WhatsApp Message Sent', 'Mail Sent', 'Moved to HealthCRM', 'Lead Closed by System', 'Pushed to Dialer',
        // Customer-call activities (same list as the customer details activity panel)
        'Outbound Call', 'Inbound Call', 'Voicebot', 'EMI Disabled', 'EMI Enabled', 'Portability Disabled', 'Portability Enabled'];
    // Rendered as call cards (status, recording) - same as customer details
    const allActivitesCallType = ['Outbound Call', 'Inbound Call', 'Missed Call', 'Voicebot'];
    const communicationType = ['Mail Sent', 'RN & Bitly Mail Sent', 'Customer RN Mail Sent', 'Customer Bitly Mail Sent'];
    const commentsType = ['Advisor Comments'];

    // Lead-level activity comes from shared hook's activityData (already normalized as a date-keyed map)
    const processedData: Record<string, ActivityRecord[]> = activityData || {};

    const allActivities: ActivityRecord[] = [];
    if (processedData && typeof processedData === 'object') {
        for (const dateKey in processedData) {
            if (
                Object.prototype.hasOwnProperty.call(processedData, dateKey) &&
                Array.isArray(processedData[dateKey])
            ) {
                allActivities.push(...processedData[dateKey]);
            }
        }
    }

    const allActivitiesForTimeline: ActivityRecord[] = allActivities.filter((ele: ActivityRecord) =>
        allActivitesType.includes(ele.activity)
    );

    const bitlyLogs: ActivityRecord[] = allActivities.filter((ele: ActivityRecord) =>
        communicationType.includes(ele.activity)
    );

    const commentsData: ActivityRecord[] = allActivities.filter((ele: ActivityRecord) =>
        commentsType.includes(ele.activity)
    );

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (snackbarTimeoutRef.current) {
                clearTimeout(snackbarTimeoutRef.current);
            }
        };
    }, []);

    const handleTabChange = (_: React.SyntheticEvent, newValue: number): void => {
        setTabValue(newValue);
    };

    const renderCallDetails = (activity: ActivityRecord, index: number): React.ReactElement => (
        <div key={index} className="activity-entry">
            <SentimentSatisfiedOutlinedIcon sx={{ color: '#296F3E' }} />
            <div className='vertical-separator'></div>
            <div className="comm-log-card">
                <div className="comm-log-header">
                    <p className="comm-log-title">{activity?.header}</p>
                </div>
                {activity?.activity === 'Step Changed' && <>
                    <hr className="comm-divider" />
                    <div className="comm-log-footer">
                        <p className="comm-log-user">{activity?.description}</p>
                    </div></>
                }
                <hr className="comm-divider" />
                <div className="comm-log-footer">
                    <p className="comm-log-user">By {activity?.byName}</p>
                    <span className="comm-log-date">{activity?.addedDateTime}</span>
                </div>
            </div>
        </div>
    );

    const renderComment = (activity: ActivityRecord, index: number): React.ReactElement => (
        <div key={`comment-${index}`} className="activity-entry">
            <PermIdentityOutlinedIcon />
            <div className='vertical-separator'></div>
            <div className="activity-content">
                <div className="activity-comment-agent">{activity?.byName}</div>
                <div className="activity-comment-box">
                    <div className="activity-comment-text">{activity?.description}</div>
                    <div className="activity-comment-date">{activity?.addedDateTime}</div>
                </div>
            </div>
        </div>
    );

    const handleCommentSubmit = async (): Promise<void> => {
        setIsSubmitting(true);
        try {
            // Clear any existing timeout
            if (snackbarTimeoutRef.current) {
                clearTimeout(snackbarTimeoutRef.current);
            }

            const requestBody: SubmitActivityCommentRequest = {
                dealer_id: dealerId,
                lead_id: leadId,
                comment: comment,
                created_by_id: parseInt(employeeCode),
                created_by_name: agentName,
                created_by_role: roleName
            };
            const response: SubmitActivityCommentResponse = await submitActivityComment(requestBody);
            if (!response || response.statusCode !== 200) {
                throw new Error('Failed to add comment');
            }

            // Clear input
            setComment("");

            // Refresh lead-level activity so the new comment appears immediately
            if (leadId) {
                await onRefreshLeadActivity(leadId);
            }

            setSnackBarData({
                showSnackbar: true,
                message: "Added comment successfully.",
                value: "success"
            });
            snackbarTimeoutRef.current = setTimeout(() => {
                setSnackBarData({
                    showSnackbar: false,
                    message: '',
                    value: ''
                });
            }, 3000);
        } catch (err) {
            console.error('Failed to add comment', err);
            // Clear any existing timeout
            if (snackbarTimeoutRef.current) {
                clearTimeout(snackbarTimeoutRef.current);
            }
            setSnackBarData({
                showSnackbar: true,
                message: "Failed to add comment",
                value: "error"
            });
            snackbarTimeoutRef.current = setTimeout(() => {
                setSnackBarData({
                    showSnackbar: false,
                    message: '',
                    value: ''
                });
            }, 3000);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderCommentInput = (): React.ReactElement => (
        <div className="comment-section">
            <div className="comment-input-wrapper">
                <TextField
                    multiline
                    fullWidth
                    rows={3}
                    variant="outlined"
                    placeholder="Write a comment..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value.slice(0, 300))}
                    sx={{
                      "& .MuiInputBase-input": {
                        fontFamily: "Poppins",
                      },
                      "& .MuiInputBase-inputMultiline": {
                        fontFamily: "Poppins",
                      },
                    }}
                />
                <span className="char-count">{comment.length}/300</span>
            </div>
            <Button
                variant="contained"
                className="submit-btn"
                onClick={handleCommentSubmit}
                disabled={!comment.trim() || isSubmitting}
            >
                Submit
            </Button>
        </div>
    );

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth={false}
            maxWidth={false}
            slots={{
              transition: Slide,
            }}
             slotProps={{
              transition: {
                direction: 'left',
                timeout: 700,
              },
            }}
            PaperProps={{
                className: 'activity-dialog v2',
                sx: {
                    // Right-side panel layout (same as SalesHierarchyModal)
                    position: 'fixed',
                    top: 0,
                    right: 0,
                    height: '100vh',
                    minHeight: '100vh',
                    maxHeight: '100vh',
                    width: '420px',
                    margin: 0,
                    background: '#FFFFFF',
                    boxShadow: '0px 0px 48px rgba(0, 0, 0, 0.12)',
                    borderRadius: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '20px',
                    gap: '12px',
                    overflow: 'hidden',
                    boxSizing: 'border-box',
                    alignItems: 'stretch',
                }
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    flexShrink: 0,
                }}
            >
                <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    indicatorColor="primary"
                    textColor="primary"
                    className="activity-tabs"
                    sx={{ minHeight: 0 }}
                >
                    <Tab
                        label="All Activities"
                        sx={{
                            paddingInline: 0,
                            marginRight: '16px',
                            textTransform: 'none',
                            fontFamily: 'Poppins',
                            minHeight: 0,
                        }}
                    />
                    <Tab
                        label="Comments"
                        sx={{
                            paddingInline: 0,
                            marginRight: '16px',
                            textTransform: 'none',
                            fontFamily: 'Poppins',
                            minHeight: 0,
                        }}
                    />
                    <Tab
                        label="Communication"
                        sx={{
                            paddingInline: 0,
                            marginRight: '16px',
                            textTransform: 'none',
                            fontFamily: 'Poppins',
                            minHeight: 0,
                        }}
                    />
                </Tabs>

                <IconButton
                    onClick={onClose}
                    size="small"
                    sx={{
                        marginLeft: '8px',
                        width: '24px',
                        height: '24px',
                        borderRadius: '32px',
                        '&:hover': {
                            backgroundColor: 'rgba(51, 56, 70, 0.04)',
                        },
                    }}
                >
                    <CloseIcon sx={{ fontSize: '16px', color: '#333846' }} />
                </IconButton>
            </Box>

            <DialogContent
                className="activity-dialog-content lead-activity-full"
                sx={{
                    padding: '0 0 0 0',
                    flexGrow: 1,
                    overflowY: 'auto',
                    marginTop: '8px',
                }}
            >
                {loading ? (
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '200px',
                        fontSize: '16px',
                        color: '#666'
                    }}>
                        Loading activity data...
                    </div>
                ) : error ? (
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '200px',
                        fontSize: '16px',
                        color: '#d32f2f',
                        textAlign: 'center'
                    }}>
                        Error loading activity data: {error}
                    </div>
                ) : (
                    <>
                        <div className="comm-logs-scroll">
                            <div className="comm-logs-wrapper">
                                <Box hidden={tabValue !== 0}>
                                    {allActivitiesForTimeline.map((activity: ActivityRecord, index: number) => {
                                        if (allActivitesCallType.includes(activity.activity)) return <LeadCallDetails activity={activity} index={index} key={index} />;
                                        if (activity.activity !== 'Advisor Comments') return renderCallDetails(activity, index);
                                        if (activity.activity === 'Advisor Comments') return renderComment(activity, index);
                                        return null;
                                    })}
                                </Box>
                            </div>
                        </div>
                        <>
                            <div className="comm-logs-scroll" style={{ marginTop: '16px' }}>
                                <div className="comm-logs-wrapper">
                                    <Box hidden={tabValue !== 1}>
                                        {commentsData
                                            .map((activity, index) => (
                                                <div key={`comment-tab-${index}`} style={{position:"relative",marginBottom:"30px"}}>
                                                    <div className="figma-comment-entry">
                                                        <div className="figma-comment-avatar"><PermIdentityOutlinedIcon /></div>
                                                        <div className="figma-comment-header">
                                                            <span className="figma-agent-name">Advisor ({activity?.byName})</span>
                                                        </div>
                                                    </div>
                                                    <div className='vertical-separator'></div>
                                                    <div className="figma-comment-content">
                                                        <div className="figma-comment-text">{activity?.description}</div>
                                                    </div>
                                                    <div className="figma-comment-time">{activity?.addedDateTime}</div>
                                                </div>
                                            ))}
                                    </Box>
                                </div>
                            </div>
                            {tabValue === 1 && (
                                <div className="fixed-comment-input">{renderCommentInput()}</div>
                            )}
                        </>

                        {tabValue === 2 && (
                            <div>
                                <div className="comm-logs-scroll">
                                    <div className="comm-logs-wrapper">
                                        {bitlyLogs.map((activity, index) => (
                                            <div key={index} className="activity-entry">
                                                <DescriptionOutlinedIcon sx={{ color: '#F39930' }} />
                                                <div className='vertical-separator'></div>
                                                <div className="comm-log-card">
                                                    <div className="comm-log-header">
                                                        <p className="comm-log-title">{activity?.activity}</p>
                                                    </div>
                                                    <hr className="comm-divider" />
                                                    <p className="comm-log-subtitle">Reg No: {viewActivityRegistrationNumber}</p>
                                                    <hr className="comm-divider" />
                                                    <div className="comm-log-footer">
                                                        <p className="comm-log-user">By {activity?.byName}</p>
                                                        <span className="comm-log-date">{activity?.addedDateTime}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Simple Snackbar for now */}
                {snackBarData.showSnackbar && (
                    <div style={{
                        position: 'fixed',
                        top: '20px',
                        right: '20px',
                        background: snackBarData.value === 'success' ? '#4caf50' : '#f44336',
                        color: 'white',
                        padding: '12px 24px',
                        borderRadius: '4px',
                        zIndex: 9999
                    }}>
                        {snackBarData.message}
                        <button 
                            onClick={() => setSnackBarData((prev) => ({ ...prev, showSnackbar: false }))}
                            style={{ marginLeft: '12px', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
                        >
                            ×
                        </button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default LeadActivityModal;


