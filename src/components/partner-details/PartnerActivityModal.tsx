import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    IconButton,
    TextField,
    Button,
    Tabs,
    Tab
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import PermIdentityOutlinedIcon from '@mui/icons-material/PermIdentityOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import PhoneCallbackIcon from '@mui/icons-material/PhoneCallback';
import '../../css/components/rnPartnerActivity.css';
import type { PartnerActivityModalProps, SnackBarData } from '../../types/partnerDetails';
// import { PRODUCTS_MAPPING } from '../../constants/appConfig';
import usePartnerActivity from '../../hooks/usePartnerActivity';


const PartnerActivityModal: React.FC<PartnerActivityModalProps> = ({ 
    open, 
    onClose, 
    partnerActivityDetailsData, 
    dealerId, 
    agentName,
    roleName,
    employeeCode, 
    getPartnerActivityDetails = () => {} 
}) => {
    const { submitActivityComment } = usePartnerActivity();
    const [comment, setComment] = useState<string>('');
    const [tabValue, setTabValue] = useState<number>(0);
    const [communicationSubTab, setCommunicationSubTab] = useState<string>("Sheet Logs");
    const [snackBarData, setSnackBarData] = useState<SnackBarData>({
        showSnackbar: false,
        message: '',
        value: '',
    });

    const allActivitesType = ['Outbound Call', 'Inbound Call', 'Missed Call'];
    // const communicationType = ['Mail Sent', 'SMS Sent', 'WhatsApp Message Sent'];
    const commentsType = ['Advisor Comments'];
    const sheetLogsType = ['Mail Sent', 'SMS Sent', 'WhatsApp Message Sent', 'Base Mail Sent'];
    const rnBitlyLogsType = ['RN & Bitly Mail Sent'];


    const activityData = partnerActivityDetailsData || {};

    // Flatten all activities from all dates
    const allActivities: any[] = [];
    for (const dateKey in activityData) {
        if (activityData.hasOwnProperty(dateKey)) {
            allActivities.push(...activityData[dateKey]);
        }
    }

    const filteredActivityData = allActivities.filter((ele: any) => {
        return allActivitesType.includes(ele.activity);
    });

    const bitlyLogs = allActivities.filter((ele: any) => {
        return rnBitlyLogsType.includes(ele.activity);
    });

    const sheetLogs = allActivities.filter((ele: any) => {
        return sheetLogsType.includes(ele.activity);
    });

    const commentsData = allActivities.filter((ele: any) => {
        return commentsType.includes(ele.activity);
    });

    const handleTabChange = (_: React.SyntheticEvent, newValue: number): void => {
        setTabValue(newValue);
    };

    function formatDuration(durationString: string): string {
        if (!durationString) return "Duration - 0 secs";
        if (!durationString.includes(' - ')) return "Duration - 0 secs";
        const parts = durationString.split(' - ');
        if (parts.length < 2 || !parts[1]) return "Duration - 0 secs";
        const durationInSeconds = parseInt(parts[1], 10);
        if (isNaN(durationInSeconds)) return "Duration - 0 secs";
        const minutes = Math.floor(durationInSeconds / 60);
        const seconds = durationInSeconds % 60;
        if (minutes > 0) {
            return `Duration - ${minutes} min ${seconds} secs`;
        } else {
            return `Duration - ${seconds} secs`;
        }
    }

    const handleCommentSubmit = async (): Promise<void> => {
        try {
            const requestBody = {
                dealer_id: dealerId,
                comment: comment,
                created_by_id: parseInt(employeeCode),
                created_by_name: agentName,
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
                
                // Refresh activity data
                getPartnerActivityDetails();
                
                // Auto-hide snackbar after 3 seconds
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
            
            // Auto-hide error snackbar after 3 seconds
            setTimeout(() => {
                setSnackBarData({
                    showSnackbar: false,
                    message: '',
                    value: ''
                });
            }, 3000);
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
                    InputProps={{
                        style: { paddingBottom: '24px' }
                    }}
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
        <>
            <Dialog 
                open={open} 
                onClose={onClose} 
                fullWidth 
                maxWidth="md" 
                PaperProps={{ style: { borderRadius: 20, maxWidth: '560px' } }}
            >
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
                        sx={{ display: 'flex' }}
                    >
                        <Tab label="All Activities" sx={{ paddingInline: '0', marginRight: '16px', textTransform: 'none',fontFamily:'Poppins' }} />
                        <Tab label="Comments" sx={{ paddingInline: '0', marginRight: '16px', textTransform: 'none',fontFamily:'Poppins' }} />
                        <Tab label="Communication" sx={{ paddingInline: '0', marginRight: '16px', textTransform: 'none',fontFamily:'Poppins' }} />
                    </Tabs>
                </DialogTitle>

                <DialogContent className="activity-dialog-content">
                    {tabValue === 0 && (
                        <>
                            <div className="comm-logs-scroll">
                                <div className="comm-logs-wrapper">
                                    {filteredActivityData.map((activity: any, index: number) => (
                                        <div key={`call-${index}`} className="activity-entry">
                                            <div className="activity-avatar">
                                                <PhoneCallbackIcon sx={{fontSize:"16px"}} />
                                            </div>
                                            <div className="activity-timeline-line" />
                                            <div className="activity-content">
                                                <div className="activity-details-box">
                                                    <div className="activity-title">Call Details</div>
                                                    <div className="activity-details-row">
                                                        <div>Disposition: {activity?.statusName}</div>
                                                        <div>Sub Disposition: {activity?.subStatusName}</div>
                                                        <div>Duration: {formatDuration(activity?.commentAditional)}</div>
                                                    </div>
                                                    <div className="activity-divider-line"></div>
                                                    <div className="activity-footer">
                                                        <span>By Advisor({activity?.byName})</span>
                                                        <span>{activity?.addedDateTime}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    {tabValue === 1 && (
                        <>
                            <div className="comm-logs-scroll" style={{ marginTop: '16px' }}>
                                <div className="comm-logs-wrapper">
                                    {commentsData.map((activity: any, index: number) => (
                                        <div key={`comment-tab-${index}`} style={{position:"relative"}}>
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
                                </div>
                            </div>
                            <div className="fixed-comment-input">
                                {renderCommentInput()}
                            </div>
                        </>
                    )}

                    {tabValue === 2 && (
                        <div>
                            <div className="comm-subtab-container">
                                <button
                                    className={`comm-tab-btn ${communicationSubTab === "Sheet Logs" ? "active-subtab" : ""}`}
                                    onClick={() => setCommunicationSubTab("Sheet Logs")}
                                >
                                    Sheet Logs
                                </button>
                                <button
                                    className={`comm-tab-btn ${communicationSubTab === "Renewal Notice/Bitly Logs" ? "active-subtab" : ""}`}
                                    onClick={() => setCommunicationSubTab("Renewal Notice/Bitly Logs")}
                                >
                                    Renewal Notice/Bitly Logs
                                </button>
                            </div>

                            {communicationSubTab === "Sheet Logs" && (
                                <div className="comm-logs-scroll">
                                    <div className="comm-logs-wrapper">
                                        {sheetLogs?.map((log: any, index: number) => (
                                            <div key={index} className="activity-entry">
                                                <PermIdentityOutlinedIcon sx={{ color: '#296F3E', background: '#F5FAF7' }} />
                                                <div className='vertical-separator'></div>
                                                <div className="comm-log-card">
                                                    <div className="comm-log-header">
                                                        <p className="comm-log-title">{log?.activity}</p>
                                                    </div>
                                                    <hr className="comm-divider" />
                                                    <div className="comm-log-footer">
                                                        <p className="comm-log-user">By Advisor ({log?.byName})</p>
                                                        <span className="comm-log-date">{log?.addedDateTime}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {communicationSubTab === "Renewal Notice/Bitly Logs" && (
                                <div className="comm-logs-scroll">
                                    <div className="comm-logs-wrapper">
                                        {bitlyLogs.map((log: any, index: number) => (
                                            <div key={index} className="activity-entry">
                                                <DescriptionOutlinedIcon sx={{ color: '#F39930' }} />
                                                <div className='vertical-separator'></div>
                                                <div className="comm-log-card">
                                                    <div className="comm-log-header">
                                                        <p className="comm-log-title">{log?.activity}</p>
                                                    </div>
                                                    <hr className="comm-divider" />
                                                    {/* <p className="comm-log-subtitle">Reg No: {log?.commentAditional}</p> */}
                                                    <hr className="comm-divider" />
                                                    <div className="comm-log-footer">
                                                        <p className="comm-log-user">By Advisor ({log?.byName})</p>
                                                        <span className="comm-log-date">{log?.addedDateTime}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
            {snackBarData.showSnackbar && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    backgroundColor: snackBarData.value === 'success' ? '#4caf50' : '#f44336',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: '4px',
                    zIndex: 9999
                }}>
                    {snackBarData.message}
                </div>
            )}
        </>
    );
};

export default PartnerActivityModal;
