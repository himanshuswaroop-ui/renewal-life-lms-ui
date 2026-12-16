// PartnerActivityPanel.tsx
import React, { useState } from "react";
import {
  Tabs,
  Tab,
  Box,
  TextField,
  Button,
  IconButton,
  Modal,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PermIdentityOutlinedIcon from "@mui/icons-material/PermIdentityOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import PhoneCallbackIcon from "@mui/icons-material/PhoneCallback";
import "../../css/components/rnLeadActivity.css";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import type { 
  ActivityRequest, 
  SubmitActivityCommentRequest, 
  SubmitActivityCommentResponse 
} from "../../types/partnerDetails";

interface PartnerActivityPanelProps {
  dealerId: number;
  agentName: string;
  roleName: string;
  employeeCode: string;
  partnerActivityData: Record<string, any> | null;
  fetchActivityData: (request: ActivityRequest) => Promise<void>;
  activityLoading: boolean;
  activityError: string | null;
  submitActivityComment: (requestBody: SubmitActivityCommentRequest) => Promise<SubmitActivityCommentResponse>;
}

interface ActivityData {
  activity: string;
  header: string;
  description?: string;
  byName?: string;
  byRole?: string;
  addedDateTime: string;
  statusName?: string;
  subStatusName?: string;
  commentAditional?: string;
  callerType?: string;
  callerMobileMasked?: string;
}

const PartnerActivityPanel: React.FC<PartnerActivityPanelProps> = ({
  dealerId,
  agentName,
  roleName,
  employeeCode,
  partnerActivityData,
  fetchActivityData,
  activityLoading: _activityLoading,
  activityError: _activityError,
  submitActivityComment,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [comment, setComment] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => setOpenModal(false);

  /**
   * Activity classification is kept in sync with legacy PartnerDetails:
   * - "All Activities" tab shows only call activities (Outbound/Inbound/Missed)
   * - "Comments" tab shows Advisor Comments
   * - "Communication" tab shows Sheet Logs (Mail/SMS/WhatsApp/Base) and RN & Bitly logs
   */
  const allActivitesType = ["Outbound Call", "Inbound Call", "Missed Call"];
  const commentsType = ['Advisor Comments'];
  const sheetLogsType = ['Mail Sent', 'SMS Sent', 'WhatsApp Message Sent', 'Base Mail Sent'];
  const rnBitlyLogsType = ['RN & Bitly Mail Sent'];

  // Process partner activity data
  const processedData = partnerActivityData || {};

  const allActivities: ActivityData[] = [];
  if (processedData) {
    for (const dateKey in processedData) {
      if (processedData.hasOwnProperty(dateKey)) {
        allActivities.push(...processedData[dateKey]);
      }
    }
  }

  const activityData = allActivities.filter((ele) =>
    allActivitesType.includes(ele.activity)
  );

  const commentsData = allActivities.filter((ele: any) => {
    return commentsType.includes(ele.activity);
  });

  const sheetLogs = allActivities.filter((ele: any) => {
    return sheetLogsType.includes(ele.activity);
  });

  const bitlyLogs = allActivities.filter((ele: any) => {
    return rnBitlyLogsType.includes(ele.activity);
  });

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => setTabValue(newValue);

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

  const handleCommentSubmit = async () => {
    try {
      const requestBody = {
        dealer_id: dealerId,
        comment: comment,
        created_by_id: parseInt(employeeCode || '0'),
        created_by_name: agentName,
        created_by_role: roleName?.toLowerCase() || 'advisor',
      };
      setComment("");

      await submitActivityComment(requestBody);

      // Refresh activity data
      await fetchActivityData({ dealer_id: dealerId });
    } catch (err) {
      console.error("Failed to add comment", err);
      // Refresh activity data even on error
      await fetchActivityData({ dealer_id: dealerId });
    }
  };

  const renderCommentInput = () => (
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
            style: { paddingBottom: "24px", fontFamily: "Poppins" },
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

  const renderCallDetails = (activity: ActivityData, index: number) => (
    <div key={`call-${index}`} className="activity-entry">
      <div className="activity-avatar">
        <PhoneCallbackIcon sx={{ fontSize: "16px" }} />
      </div>
      <div className="activity-timeline-line" />
      <div className="activity-content inner">
        <div className="activity-details-box">
          <div
            className="activity-title"
            style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}
          >
            <span>Call Details</span>
            {activity?.callerType && activity?.callerMobileMasked && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "2px 8px",
                  borderRadius: "999px",
                  fontSize: "11px",
                  fontWeight: 500,
                  lineHeight: 1.6,
                  color: activity.callerType === "Alternate" ? "#B56A00" : "#0F9D7A",
                  background: activity.callerType === "Alternate" ? "#FFF3E0" : "#E9FFF8",
                  border: `1px solid ${activity.callerType === "Alternate" ? "#F5B55A" : "#7DD9BF"}`,
                }}
              >
                {`${activity.callerType} · ${activity.callerMobileMasked}`}
              </span>
            )}
          </div>
          <div className="activity-details-row">
            <div>Disposition: {activity?.statusName || 'N/A'}</div>
            <div>Sub Disposition: {activity?.subStatusName || 'N/A'}</div>
            <div>Duration: {formatDuration(activity?.commentAditional || '')}</div>
          </div>
          <div className="activity-divider-line"></div>
          <div className="activity-footer">
            <span>By Advisor({activity?.byName || activity?.byRole})</span>
            <span>{activity?.addedDateTime}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCommunication = (activity: ActivityData, index: number) => (
    <div key={index} className="activity-card">
      <DescriptionOutlinedIcon sx={{ color: "#F39930" }} />
      <div>
        <p>{activity.activity}</p>
        <small>{activity.addedDateTime}</small>
      </div>
    </div>
  );

  const renderActivityTabs = () => (
    <>
      <Tabs
        value={tabValue}
        onChange={handleTabChange}
        indicatorColor="primary"
        textColor="primary"
        className="activity-tabs"
      >
        <Tab label="All Activities" sx={{ textTransform: "none", fontFamily: "Poppins", fontSize: "13px" }} />
        <Tab label="Comments" sx={{ textTransform: "none", fontFamily: "Poppins", fontSize: "13px" }} />
        <Tab label="Communication" sx={{ textTransform: "none", fontFamily: "Poppins", fontSize: "13px" }} />
      </Tabs>

      <div className="activity-content">
        {tabValue === 0 && (
          <div className="comm-logs-scroll">
            <div className="comm-logs-wrapper">
              {activityData.map((activity, index) => renderCallDetails(activity, index))}
            </div>
          </div>
        )}

        {tabValue === 1 && (
          <Box className="comments-tab">
            <div className="comments-list-wrapper">
              <div className="comm-logs-scroll" style={{ marginTop: '16px' }}>
                <div className="comm-logs-wrapper">
                  {commentsData.map((activity: any, index: number) => (
                    <div key={`comment-tab-${index}`} style={{ position: "relative" }}>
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
            </div>
            {renderCommentInput()}
          </Box>
        )}

        {tabValue === 2 && (
          <Box sx={{ maxHeight: '300px' }}>
            <div className="comm-logs-scroll">
              <div className="comm-logs-wrapper">
                {[...sheetLogs, ...bitlyLogs]
                  .filter((act) => !commentsType.includes(act.activity))
                  .map((act, i) => renderCommunication(act, i))}
              </div>
            </div>
          </Box>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Compact panel */}
      <div className="activity-panel">
        <div className="activity-header">
          <h3>Activity</h3>
          <IconButton size="small" onClick={handleOpenModal}>
            <OpenInFullIcon />
          </IconButton>
        </div>
        {renderActivityTabs()}
      </div>

      {/* Modal for expanded view */}
      <Modal open={openModal} onClose={handleCloseModal}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "650px",
            height: "50vh",
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 3,
            overflowY: "auto",
            borderRadius: 2,
          }}
        >
          <div className="activity-header" style={{ paddingTop: 'unset', paddingInline: 'unset' }}>
            <h3 style={{ marginBlock: 'unset' }}>Activity</h3>
            <IconButton size="small" onClick={handleCloseModal}>
              <CloseIcon />
            </IconButton>
          </div>
          {renderActivityTabs()}
        </Box>
      </Modal>
    </>
  );
};

export default PartnerActivityPanel;
