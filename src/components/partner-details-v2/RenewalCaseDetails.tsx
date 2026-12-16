import React, { useState } from "react";
import { Paper, Box, Typography, Tooltip } from "@mui/material";
import PhoneIcon from "@mui/icons-material/Phone";
import type { CaseDetails, CallDetails } from "../../types/partnerDetails";
import "../../css/pages/partner-details-v2.css";

interface RenewalCaseDetailsProps {
  caseDetails: CaseDetails;
  callDetails: CallDetails;
}

const RenewalCaseDetails: React.FC<RenewalCaseDetailsProps> = ({
  caseDetails,
  callDetails,
}) => {
  const [tooltipOpen, setTooltipOpen] = useState(false);

  // Calculate values using normalized new KPIs (with safe fallbacks from normalizer)
  const totalCases = caseDetails?.total_cases_this_month ?? 0;
  const nextMonthCases = caseDetails?.next_month_cases ?? 0;
  const missedCases = caseDetails?.missed_cases ?? 0;
  const renewedCases = caseDetails?.renewed_cases ?? 0;
  const upcomingCases = caseDetails?.upcoming_cases ?? 0;

  // Calculate progress bar percentages
  const totalForProgress = missedCases + renewedCases + upcomingCases;
  const missedPercentage =
    totalForProgress > 0 ? (missedCases / totalForProgress) * 100 : 0;
  const renewedPercentage =
    totalForProgress > 0 ? (renewedCases / totalForProgress) * 100 : 0;
  const upcomingPercentage =
    totalForProgress > 0 ? (upcomingCases / totalForProgress) * 100 : 0;

  const segments = [
    {
      key: "missed",
      label: "Missed",
      count: missedCases,
      percentage: missedPercentage,
      color: "#F89098",
      gradient: undefined as string | undefined,
    },
    {
      key: "renewed",
      label: "Renewed",
      count: renewedCases,
      percentage: renewedPercentage,
      color: "#88C29A",
      gradient: undefined as string | undefined,
    },
    {
      key: "upcoming",
      label: "Upcoming",
      count: upcomingCases,
      percentage: upcomingPercentage,
      color: "#F2BF82",
      gradient:
        "repeating-linear-gradient(45deg, #FFA726, #FFA726 10px, #FFB74D 10px, #FFB74D 20px)",
    },
  ];
  const visibleSegments = segments.filter((segment) => segment.count > 0);
  const gridTemplateColumns = visibleSegments.length
    ? visibleSegments
        .map(
          (segment) =>
            `minmax(var(--renewal-label-min-width), ${Math.max(
              segment.percentage,
              1
            )}fr)`
        )
        .join(" ")
    : "1fr";

  // Format date/time to match design: "27 Oct, 2025 • 2:24 PM"
  const formatDateTime = (dateTimeString?: string): string => {
    if (!dateTimeString) return "N/A";
    try {
      const date = new Date(dateTimeString);
      const day = date.getDate();
      const month = date.toLocaleString("en-US", { month: "short" });
      const year = date.getFullYear();
      const time = date.toLocaleString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      return `${day} ${month}, ${year} • ${time}`;
    } catch {
      return "N/A";
    }
  };

  // Format call duration
  const formatCallDuration = (durationInSeconds?: number): string => {
    if (!durationInSeconds && durationInSeconds !== 0) return "N/A";
    const minutes = Math.floor(durationInSeconds / 60);
    const seconds = durationInSeconds % 60;
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  // Call details for tooltip
  const totalAttempts = callDetails?.total_attempts ?? 0;
  const lastCallDuration = formatCallDuration(
    callDetails?.latest_call_details?.last_call_duration
  );
  const lastCallDateTime = formatDateTime(
    callDetails?.latest_call_details?.last_call_datetime
  );

  // NEW: Connection Rate and Last Call Status
  const connectionRate =
    callDetails?.connection_rate != null
      ? `${callDetails.connection_rate}%`
      : "N/A";
  const lastCallStatus =
    callDetails?.latest_call_details?.last_call_status || "N/A";

  // Tooltip content
  const tooltipContent = (
    <Box
      sx={{
        p: 1.5,
        minWidth: "350px",
        background: "#fff",
        boxShadow: "0 0 48px 0 rgba(0, 0, 0, 0.12)",
        borderRadius: "8px",
      }}
    >
      {/* Header with icon and title */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <Box sx={{ display: "flex", gap: "12px" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
            <PhoneIcon sx={{ fontSize: "26px", color: "#333846" }} />
          </Box>
          <Box>
            <Typography
              variant="body2"
              sx={{
                fontFamily: "Poppins",
                fontWeight: 600,
                fontSize: "14px",
                color: "#333846",
              }}
            >
              Last Connect
            </Typography>

            {/* Date and Time */}
            <Typography
              variant="body2"
              sx={{
                fontFamily: "Poppins",
                fontSize: "12px",
                color: "#333846",
                mb: 1.5,
              }}
            >
              {lastCallDateTime}
            </Typography>
          </Box>
        </Box>

        {/* Call Duration with green dot */}
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: "4px", mb: 1.5,flexDirection:"column" }}>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Poppins",
              fontSize: "12px",
              color: "#333846",
            }}
          >
            Call Duration
          </Typography>
          <Box sx={{display:"flex",gap:"4px",alignItems:"center"}}>
          <Box
            sx={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              backgroundColor: "#4caf50",
            }}
          />
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Poppins",
              fontSize: "12px",
              color: "#333846",
              fontWeight: 500,
            }}
          >
            {lastCallDuration}
          </Typography></Box>
        </Box>
      </Box>

      {/* Separator */}
      <Box
        sx={{
          borderTop: "1px solid rgba(51, 56, 70, 0.20)",
          my: 1,
        }}
      />

      {/* Total Attempts */}
      <Typography
        variant="body2"
        sx={{
          fontFamily: "Poppins",
          fontSize: "12px",
          color: "#333846",
        }}
      >
        Total Attempt - {totalAttempts}
      </Typography>

      {/* NEW: Connection Rate */}
      <Typography
        variant="body2"
        sx={{
          fontFamily: "Poppins",
          fontSize: "12px",
          color: "#333846",
          mt: 0.5,
        }}
      >
        Connection Rate - {connectionRate}
      </Typography>

      {/* NEW: Last Call Status */}
      <Typography
        variant="body2"
        sx={{
          fontFamily: "Poppins",
          fontSize: "12px",
          color: "#333846",
          mt: 0.5,
        }}
      >
        Last Call Status - {lastCallStatus}
      </Typography>
    </Box>
  );

  return (
    <Paper
      elevation={1}
      sx={{
        p: 2,
        borderRadius: "12px",
        backgroundColor: "#FFFFFF",
        boxShadow: "0px 2px 12px rgba(36, 40, 44, 0.08)",
      }}
      className="renewal-case-details-card"
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "12px",
          paddingBottom: "12px",
          borderBottom: "1px solid rgba(51, 56, 70, 0.20)",
          marginInline: "-16px",
          paddingInline: "16px",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontFamily: "Poppins",
            fontSize: "15px",
            fontWeight: 500,
            color: "#333846",
            lineHeight: "150%",
          }}
        >
          Renewal Case Details
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {/* Phone Icon with Tooltip */}
          <Tooltip
            title={tooltipContent}
            open={tooltipOpen}
            onOpen={() => setTooltipOpen(true)}
            onClose={() => setTooltipOpen(false)}
            arrow
            placement="bottom"
            componentsProps={{
              tooltip: {
                sx: {
                  backgroundColor: "#fff",
                  color: "#FFFFFF",
                  fontFamily: "Poppins",
                  padding: "0",
                  borderRadius: "8px",
                  width: "370px",
                },
              },
              arrow: {
                sx: {
                  color: "#fff",
                },
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                "&:hover": {
                  opacity: 0.8,
                },
              }}
              onMouseEnter={() => setTooltipOpen(true)}
              onMouseLeave={() => setTooltipOpen(false)}
              className="phone-icon-container"
            >
              <PhoneIcon
                sx={{
                  color: "#007FFF",
                  fontSize: "20px",
                }}
              />
              <Typography
                sx={{
                  fontFamily: "Poppins",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "#007FFF",
                  textDecoration: "underline",
                  marginLeft: "4px",
                }}
              >
                Call Details
              </Typography>
            </Box>
          </Tooltip>
        </Box>
      </Box>

      {/* Total Cases this month */}
      <Box
        sx={{
          mb: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <Box>
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Poppins",
              fontSize: "13px",
              fontWeight: "400",
              color: "#6F727C",
              lineHeight: "150%",
            }}
          >
            Total Cases this month
          </Typography>
          <Typography
            sx={{
              fontFamily: "Poppins",
              fontSize: "32px",
              fontWeight: "600",
              color: "#333846",
              lineHeight: "150%",
            }}
          >
            {totalCases}
          </Typography>
        </Box>

        {/* Next Month Cases Pill */}
        <Box
          sx={{
            backgroundColor: "#F5F5F6",
            borderRadius: "8px",
            padding: "6px 12px",
            minWidth: "fit-content",
          }}
          className="next-month-cases-pill"
        >
          <Typography
            variant="body2"
            sx={{
              fontFamily: "Poppins",
              fontSize: "13px",
              fontWeight: "400",
              lineHeight: "150%",
              color: "#6F727C",
              whiteSpace: "nowrap",
            }}
          >
            Next month cases -
            <span
              style={{
                fontWeight: "600",
                color: "#333846",
                paddingLeft: "4px",
              }}
            >
              {nextMonthCases}
            </span>
          </Typography>
        </Box>
      </Box>

      {/* Next Month Cases and Progress Bar Container */}
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
        {/* Progress Bar Section */}
        <Box sx={{ flex: 1 }} className="renewal-progress-wrapper">
          <Box className="renewal-progress-sync">
            {/* Progress Bar */}
            <Box
              sx={{
                display: "grid",
                height: "8px",
                borderRadius: "4px",
                overflow: "hidden",
                gridTemplateColumns,
              }}
              className="renewal-progress-grid"
            >
              {visibleSegments.map((segment) => (
                <Box
                  key={segment.key}
                  sx={{
                    background: segment.gradient || segment.color,
                    height: "100%",
                  }}
                  className={`progress-segment ${segment.key}`}
                />
              ))}
            </Box>

            {/* Case Labels with vertical connectors */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns,
                minHeight: "60px",
              }}
              className="renewal-case-labels-grid"
            >
              {visibleSegments.map((segment) => (
                <Box key={segment.key} className="case-label">
                  <Box sx={{ display: "flex" }}>
                    <Box>
                      <Box
                        sx={{
                          width: "2px",
                          height: "20px",
                          backgroundColor: segment.color,
                          marginLeft: "3px",
                        }}
                      />
                      <Box
                        sx={{
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          backgroundColor: segment.color,
                          mb: 0.5,
                        }}
                      />
                    </Box>
                    <Box sx={{ mt: 2, ml: 1 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontFamily: "Poppins",
                          fontSize: "12px",
                          color: "#666",
                          textAlign: "center",
                        }}
                      >
                        {segment.label}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontFamily: "Poppins",
                          fontSize: "14px",
                          fontWeight: 600,
                          color: "#333846",
                          mt: 0.5,
                        }}
                      >
                        {segment.count.toString().padStart(2, "0")}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};

export default RenewalCaseDetails;
