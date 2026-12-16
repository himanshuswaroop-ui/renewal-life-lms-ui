import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    IconButton,
    TextField,
    Button,
    Tabs,
    Tab,
    Box
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
// import PlayArrowIcon from '@mui/icons-material/PlayArrow';
// import DownloadIcon from '@mui/icons-material/Download';
import PermIdentityOutlinedIcon from '@mui/icons-material/PermIdentityOutlined';
import SentimentSatisfiedOutlinedIcon from '@mui/icons-material/SentimentSatisfiedOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import '../../css/components/rnPartnerActivity.css';
import type { 
    LeadActivityModalProps, 
    ActivityRecord
} from '../../types/partnerDetails';
import usePartnerActivity from '../../hooks/usePartnerActivity';

interface SnackBarData {
    showSnackbar: boolean;
    message: string;
    value: string;
}

const LeadActivityModal: React.FC<LeadActivityModalProps> = ({ 
    open, 
    onClose, 
    leadActivityDetailsData, 
    viewActivityRegistrationNumber, 
    leadId, 
    dealerId: _dealerId, 
    agentName: _agentName, 
    roleId: _roleId, 
    roleName,
    employeeCode: _employeeCode, 
    getLeadActivityDetails = () => { },
    loading = false,
    error = null
}) => {
    const { submitActivityComment } = usePartnerActivity();
    const [comment, setComment] = useState<string>('');
    const [tabValue, setTabValue] = useState<number>(0);
    // const [communicationSubTab, setCommunicationSubTab] = useState<string>("Sheet Logs");
    const [snackBarData, setSnackBarData] = useState<SnackBarData>({
        showSnackbar: false,
        message: '',
        value: '',
    });

    const allActivitesType = ['Lead Created', 'Lead Revisited', 'Payment Done', 'Lead Closed', 'Follow Up Scheduled', 'Step Changed', 'Advisor Comments', 'Lead Assigned', 'Lead Reassigned', 'Lead Reopened', 'Missed Call', 'SMS Sent', 'WhatsApp Message Sent', 'Mail Sent', 'Moved to HealthCRM', 'Lead Closed by System', 'Pushed to Dialer'];
    const communicationType = ['Mail Sent', 'RN & Bitly Mail Sent', 'Customer RN Mail Sent', 'Customer Bitly Mail Sent'];
    const commentsType = ['Advisor Comments'];

    const processedData = leadActivityDetailsData?.activities || leadActivityDetailsData?.data || leadActivityDetailsData;

    const allActivities: ActivityRecord[] = [];
    if (processedData && typeof processedData === 'object') {
        for (const dateKey in processedData) {
            if (processedData.hasOwnProperty(dateKey) && Array.isArray(processedData[dateKey])) {
                allActivities.push(...processedData[dateKey]);
            }
        }
    }

    const activityData = allActivities.filter((ele: ActivityRecord) => {
        return allActivitesType.includes(ele.activity);
    });

    const bitlyLogs = allActivities.filter((ele: ActivityRecord) => {
        return communicationType.includes(ele.activity);
    });

    const commentsData = allActivities.filter((ele: ActivityRecord) => {
        return commentsType.includes(ele.activity);
    });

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
        try {
            const requestBody = {
                dealer_id: _dealerId,
                lead_id: leadId,
                comment: comment,
                created_by_id: parseInt(_employeeCode),
                created_by_name: _agentName,
                created_by_role: roleName
            };
            const response = await submitActivityComment(requestBody);
            if (response?.statusCode === 200) {
                setComment("");
                setSnackBarData({
                    showSnackbar: true,
                    message: "Added comment successfully.",
                    value: "success"
                });
                
                getLeadActivityDetails(leadId, viewActivityRegistrationNumber);
            setTimeout(() => {
                setSnackBarData({
                    showSnackbar: false,
                    message: '',
                    value: ''
                });
            }, 3000);
            } else {
                throw new Error('Failed to add comment');
            }
        } catch (err) {
            console.error('Failed to add comment', err);
            setSnackBarData({
                showSnackbar: true,
                message: "Failed to add comment",
                value: "error"
            });
            getLeadActivityDetails(leadId, viewActivityRegistrationNumber);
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
                disabled={!comment.trim()}
            >
                Submit
            </Button>
        </div>
    );

    return (
        <Dialog open={open} onClose={onClose} fullWidth PaperProps={{ style: { borderRadius: 20, maxWidth: '560px' } }}>
            <DialogTitle className="activity-dialog-title" sx={{ fontSize: 24, fontWeight: 600 }}>
                Activity
                <IconButton onClick={onClose} size="small" sx={{ position: 'absolute', right: '30px' }}>
                    <CloseIcon />
                </IconButton>
                <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    indicatorColor="primary"
                    textColor="primary"
                    className="activity-tabs"
                >
                    <Tab label="All Activities" sx={{ paddingInline: '0', marginRight: '16px', textTransform: 'none',fontFamily:"Poppins" }} />
                    <Tab label="Comments" sx={{ paddingInline: '0', marginRight: '16px', textTransform: 'none',fontFamily:"Poppins" }} />
                    <Tab label="Communication" sx={{ paddingInline: '0', marginRight: '16px', textTransform: 'none',fontFamily:"Poppins" }} />
                </Tabs>
            </DialogTitle>
            <DialogContent className="activity-dialog-content">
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
                                            {activityData.map((activity, index) => {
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
