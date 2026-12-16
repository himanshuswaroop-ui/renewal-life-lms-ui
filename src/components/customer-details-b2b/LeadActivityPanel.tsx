// LeadActivityPanel.tsx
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
import SentimentSatisfiedOutlinedIcon from "@mui/icons-material/SentimentSatisfiedOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
// The activity cards, call details and timeline are styled in rnPartnerActivity.css. Health loaded it
// through the partner pages; Life does not route those, so load it here.
import "../../css/components/rnPartnerActivity.css";
import "../../css/components/rnLeadActivity.css";
import { useCustomerDetailsB2B } from "../../hooks/useCustomerDetailsB2B";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import LeadCallDetails from "./LeadCallDetails";

interface LeadActivityPanelProps {
  leadActivityDetailsData?: any;
  viewActivityRegistrationNumber?: string;
  leadId?: string;
  agentName?: string;
  roleName?: string;
  employeeCode?: string;
  getLeadActivityDetails?: (leadId: string, registrationNumber: string) => Promise<void>;
  businessType?: 'B2B' | 'B2C';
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
  recording_link?: string;
}

const LeadActivityPanel: React.FC<LeadActivityPanelProps> = ({
  leadActivityDetailsData,
  viewActivityRegistrationNumber,
  leadId,
  agentName,
  roleName,
  employeeCode,
  getLeadActivityDetails = async () => {},
  businessType = 'B2B',
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [comment, setComment] = useState("");

  const [openModal, setOpenModal] = useState(false);
  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => setOpenModal(false);

  const { createActivityComment } = useCustomerDetailsB2B();

  const allActivitesType = [
    "Outbound Call",
    "Inbound Call",
    "Missed Call",
    "Lead Created",
    "Lead Revisited",
    "Payment Done",
    "Lead Closed",
    "Follow Up Scheduled",
    "Step Changed",
    "Advisor Comments",
    "Lead Assigned",
    "Lead Reassigned",
    "Lead Reopened",
    "Missed Call",
    "SMS Sent",
    "WhatsApp Message Sent",
    "Mail Sent",
    "Lead Closed by System",
    "Pushed to Dialer",
    "Voicebot",
    "Voicebot Comments"
  ];
  const allActivitesCallType = ["Outbound Call", "Inbound Call", "Missed Call", "Voicebot"];

  // Helper function to transform Customer Bitly Mail Sent to Customer Payment Link Sent for B2C
  const transformText = (text: string | undefined): string => {
    if (!text) return '';
    if (businessType === 'B2C') {
      // Replace "Customer Bitly Mail Sent" with "Customer Payment Link Sent"
      return text.replace(/Customer Bitly Mail Sent/gi, 'Customer Payment Link Sent');
    }
    return text;
  };

  // leadActivityDetailsData is already the processed data structure from the hook
  const processedData = leadActivityDetailsData;

  const allActivities: ActivityData[] = [];
  if (processedData) {
    for (const dateKey in processedData) {
      if (processedData.hasOwnProperty(dateKey)) {
        allActivities.push(...processedData[dateKey]);
      }
    }
  }

  let activityData = allActivities.filter((ele) => {
    return allActivitesType.includes(ele.activity);
  });

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => setTabValue(newValue);

  const handleCommentSubmit = async () => {
    try {
      const reqBody = {
        lead_id: parseInt(leadId || '0'),
        comment: comment,
        created_by_id: parseInt(employeeCode || '0'),
        created_by_name: agentName,
        created_by_role: roleName?.toLowerCase() || 'advisor',
      };
      setComment("");

      await createActivityComment(reqBody);

      getLeadActivityDetails(leadId || '', viewActivityRegistrationNumber || '');
    } catch (err) {
      console.error("Failed to add comment", err);
      getLeadActivityDetails(leadId || '', viewActivityRegistrationNumber || '');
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
            style: { paddingBottom: "24px",fontFamily:"Poppins" }, // space for char count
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
    <div
      key={index}
      style={{ display: "flex", gap: "8px", position: "relative", marginTop: "16px" }}
    >
      <SentimentSatisfiedOutlinedIcon sx={{ color: "#296F3E" }} />
      <div className="vertical-separator"></div>
      <div
        className="comm-log-card"
        style={{
          padding: "12px",
          marginBottom: "12px",
          border: "1px solid var(--Stroke-Dark, rgba(51, 56, 70, 0.20))",
          background: "var(--Background-White, #FFF)",
          boxShadow: "0 6px 10px 0 rgba(0, 0, 0, 0.05)",
          width: "100%",
        }}
      >
        <div className="comm-log-header">
          <p className="comm-log-title">{activity?.header}</p>
        </div>
        {activity?.activity === "Step Changed" && (
          <>
            <hr className="comm-divider" style={{ margin: "8px -12px" }} />
            <div
              className="comm-log-footer"
              style={{ display: "flex", justifyContent: "space-between" }}
            >
              <p className="comm-log-user">{activity?.description}</p>
            </div>
          </>
        )}
        <hr className="comm-divider" style={{ margin: "8px -12px" }} />
        <div
          className="comm-log-footer"
          style={{ display: "flex", justifyContent: "space-between" }}
        >
          <p className="comm-log-user">By {activity?.byName || activity?.byRole}</p>
          <span className="comm-log-date">{activity?.addedDateTime}</span>
        </div>
      </div>
    </div>
  );

  const renderComment = (activity: ActivityData, index: number) => (
    <div key={`comment-${index}`} className="activity-entry">
      <PermIdentityOutlinedIcon />
      <div className="vertical-separator"></div>
      <div className="activity-content">
        <div className="activity-comment-agent">{activity?.byName}</div>
        <div className="activity-comment-box">
          <div className="activity-comment-text">{activity?.description}</div>
          <div className="activity-comment-date">{activity?.addedDateTime}</div>
        </div>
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
        <Tab label="All Activities" sx={{ textTransform: "none",fontFamily:"Poppins",fontSize:"13px" }} />
        <Tab label="Comments" sx={{ textTransform: "none",fontFamily:"Poppins",fontSize:"13px" }} />
        <Tab label="Communication" sx={{ textTransform: "none",fontFamily:"Poppins",fontSize:"13px" }} />
      </Tabs>

      <div className="activity-content">
        <div className="comm-logs-scroll">
          <div className="comm-logs-wrapper">
            <Box hidden={tabValue !== 0}>
              {activityData.map((activity, index) => {
                if (allActivitesCallType.includes(activity.activity)) {
                  return (
                    <LeadCallDetails activity={activity} index={index} key={index} />
                  );
                } else if (activity.activity !== "Advisor Comments" && activity.activity !== "Voicebot Comments")
                  return renderCallDetails(activity, index);
                else if (activity.activity === "Advisor Comments")
                  return renderComment(activity, index);
                return null;
              })}
            </Box>
          </div>
        </div>

        <Box hidden={tabValue !== 1}>{renderCommentInput()}</Box>

        <Box hidden={tabValue !== 2} sx={{maxHeight:'300px'}}>
          {allActivities
            .filter((a) => a.activity.includes("Mail"))
            .map((act, i) => (
              <div key={i} className="activity-card">
                <DescriptionOutlinedIcon sx={{ color: "#F39930" }} />
                <div>
                  <p>{transformText(act.activity)}</p>
                  <small>{act.addedDateTime}</small>
                </div>
              </div>
            ))}
        </Box>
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
          <div className="activity-header" style={{paddingTop:'unset',paddingInline:'unset'}}>
            <h3 style={{marginBlock:'unset'}}>Activity</h3>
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

export default LeadActivityPanel;
