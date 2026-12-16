import React, { useState } from "react";
import { Paper, Box, Typography, Checkbox, Chip } from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import type { LeadRow } from "../../types/partnerDetails";
import "../../css/pages/partner-details-v2.css";
import { CustomerCallLine, BotCallFlag } from "../customer-call/CustomerCallControls";

interface PolicyCardV2Props {
  policy: LeadRow;
  isSelected: boolean;
  onSelect: (checked: boolean) => void;
  onCardClick?: () => void;
  onViewActivity: () => void;
  onViewQuote: () => void;
  onViewPypDoc: () => void;
  onViewRenewalNotice: () => void;
  loggedInUserId?: number;
  onCallCustomer?: () => void;
}

const PolicyCardV2: React.FC<PolicyCardV2Props> = ({
  policy,
  isSelected,
  onSelect,
  onCardClick,
  onViewActivity,
  onViewQuote,
  onViewPypDoc,
  onViewRenewalNotice,
  loggedInUserId,
  onCallCustomer,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Helper to derive expiry text from `expiry_date`
  const getExpiryDayText = (expiry?: string): string => {
    if (!expiry) return "";

    const trimmed = expiry.trim();

    // If backend already sent formatted text like "Expires in 1 day" / "Expires in 2 days"
    if (/^expires?\s+in\s+\d+\s+day/i.test(trimmed) || /^expiring\s+in\s+\d+\s+day/i.test(trimmed)) {
      return trimmed;
    }

    // Otherwise treat as ISO date string and format it
    const expiryDate = new Date(trimmed);
    if (Number.isNaN(expiryDate.getTime())) return "";

    const formatted = expiryDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    return `Expires on ${formatted}`;
  };

  // Map backend fields - backend handles most formatting
  const policyStatus = policy?.policy_status || "";
  const policyType = policy?.policy_type || "";
  const expiryDayText = getExpiryDayText(policy?.expiry_date);

  const formatCoverAmount = (amount: number) => {
    if (!amount || Number.isNaN(amount)) return "₹0 Lakh";
    if (amount >= 10000000) {
      const crores = amount / 10000000;
      const croresText = crores % 1 === 0 ? crores.toFixed(0) : crores.toFixed(2);
      return `₹${croresText} Cr`;
    }
    const lakhs = amount / 100000;
    const lakhsText = lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(2);
    return `₹${lakhsText} Lakh`;
  };

  const coverFormatted =
    (policy as any)?.cover_formatted ||
    formatCoverAmount(policy?.sum_assured || 0); // Fallback if backend doesn't provide
  const premiumFormatted =
    (policy as any)?.premium_formatted || `₹${policy?.pre_premium || "0"}`; // Fallback if backend doesn't provide
  const customerName = policy?.customer_name || "N/A";
  const policyNo = policy?.policy_no;
  const insurerName = policy?.insurer_name || "N/A";
  const insurerLogo = (policy as any)?.insurer_logo as string | undefined;
  const planName = policy?.plan_name || "N/A";

  // Determine chip colors based on status
  const getStatusChipColor = (status: string) => {
    const statusLower = status?.toLowerCase() || "";
    if (statusLower.includes("renewed")) {
      return { bg: "#D7EBDD", color: "#3A9F59" };
    } else if (statusLower.includes("lost")) {
      // Lost state: soft pink background with strong red text
      return { bg: "#EECCD2", color: "#B00020" };
    } else if (statusLower.includes("grace")) {
      // Grace state: soft cream background with warm brown text
      return { bg: "#FBEAD5", color: "#AA6B22" };
    } else if (
      statusLower.includes("expiring") ||
      statusLower.includes("expired")
    ) {
      return { bg: "#F34653", color: "#FFFFFF" };
    }
    return { bg: "#E5F2FF", color: "#007fff" }; // Default blue for "Base" or other statuses
  };

  const statusChipStyle = getStatusChipColor(policyStatus);

  const isGraceStatus = policyStatus.toLowerCase().includes("grace");

  // Determine status chip label: use grace_text if status is grace and grace_text exists
  const statusChipLabel =
    policyStatus.toLowerCase() === "grace" && policy?.grace_text
      ? policy.grace_text
      : policyStatus;

  // Derive what to show for policy info based on status / type / expiry
  const getPolicyInfoChips = () => {
    const normalizedStatus = policyStatus.toLowerCase();

    const isUpcoming = normalizedStatus === "upcoming";
    const isLostGraceRenewed =
      normalizedStatus === "lost" ||
      normalizedStatus === "grace" ||
      normalizedStatus === "renewed";

    // Case 1: upcoming → show type + expiry date
    if (isUpcoming) {
      return {
        showStatusChip: false,
        showTypeChip: !!policyType,
        showExpiryChip: !!expiryDayText,
      };
    }

    // Case 2: lost / grace / renewed → show type + status
    if (isLostGraceRenewed) {
      return {
        showStatusChip: !!policyStatus,
        showTypeChip: !!policyType,
        showExpiryChip: false,
      };
    }

    // Fallback: preserve existing behaviour (status + type + expiry if available)
    return {
      showStatusChip: !!policyStatus,
      showTypeChip: !!policyType,
      showExpiryChip: !!expiryDayText,
    };
  };

  const { showStatusChip, showTypeChip, showExpiryChip } = getPolicyInfoChips();

  return (
    <Paper
      className="policy-card-v2"
      onClick={(e) => {
        // Prevent triggering if clicking directly on checkbox
        if ((e.target as HTMLElement).closest('.MuiCheckbox-root')) {
          return;
        }
        onCardClick?.();
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      sx={{
        position: "relative",
        padding: "26px 16px",
        border: "1px solid #E0E0E0",
        backgroundColor: "#FFFFFF",
        boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.08)",
        transition: "all 0.2s ease",
        "&:hover": {
          boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.12)",
        },
      }}
    >
      <Box sx={{ display: "flex",justifyContent:"space-between", alignItems: "flex-start" }}>
        {/* Left Section: Checkbox and Tags - Fixed width to prevent image shifting */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            alignItems: "flex-start",
            minWidth: "242px",
          }}
        >
          <Box sx={{ display: "flex", gap: "16px" }}>
            <Checkbox
              checked={isSelected}
              onChange={(e) => {
                e.stopPropagation();
                onSelect(e.target.checked);
              }}
              onClick={(e) => e.stopPropagation()}
              sx={{ padding: 0 }}
            />
            <Box>
              <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                {/* Policy type Chip */}
                {showTypeChip && policyType && (
                  <Chip
                    label={policyType}
                    size="small"
                    sx={{
                      backgroundColor: "#E5F2FF",
                      color: "#007fff",
                      fontFamily: "Poppins",
                      fontSize: "10px",
                      height: "24px",
                      fontWeight: 500,
                      borderRadius: "4px"
                    }}
                  />
                )}
               
                {/* Policy status Chip */}
                {showStatusChip && statusChipLabel && (
                  <Chip
                    label={statusChipLabel}
                    size="small"
                    sx={{
                      backgroundColor: statusChipStyle.bg,
                      color: statusChipStyle.color,
                      fontFamily: "Poppins",
                      fontSize: "10px",
                      height: "24px",
                      fontWeight: 500,
                      borderRadius: isGraceStatus ? "4px" : "4px",
                      px: isGraceStatus ? 1.5 : undefined,
                    }}
                  />
                )}

                {/* Expire Day Chip */}
                {showExpiryChip && expiryDayText && (
                  <Chip
                    icon={
                      expiryDayText
                        .toLowerCase()
                        .includes("renewed") ? undefined : (
                        <AccessTimeIcon sx={{ fontSize: "14px !important" }} />
                      )
                    }
                    label={expiryDayText}
                    size="small"
                    sx={{
                      backgroundColor: expiryDayText
                        .toLowerCase()
                        .includes("renewed")
                        ? "#4caf50"
                        : "#FFFFFF",
                      color: expiryDayText.toLowerCase().includes("renewed")
                        ? "#FFFFFF"
                        : "#B00020",
                      border: expiryDayText.toLowerCase().includes("renewed")
                        ? "none"
                        : "none",
                      fontFamily: "Poppins",
                      fontSize: "10px",
                      height: "24px",
                      fontWeight: 500,
                      "& .MuiChip-icon": {
                        color: "#B00020",
                      },
                    }}
                  />
                )}
              </Box>

              {/* Customer Name */}
              <Typography
                sx={{
                  fontFamily: "Poppins",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "#333846",
                  marginTop: 0.5,
                  wordBreak: "break-word",
                  lineHeight: "150%",
                }}
              >
                {customerName}
              </Typography>
              {/* Customer call: status chip (details on click) + call button, then bot flag */}
              <CustomerCallLine
                leadId={policy.lead_id}
                customerCall={policy.customer_call}
                userId={loggedInUserId}
                onCallCustomer={onCallCustomer}
              />
              <BotCallFlag text={policy.customer_call?.bot_flag} />
              {policyNo && (
                <Typography
                  sx={{
                    fontFamily: "Poppins",
                    fontSize: "12px",
                    fontWeight: 400,
                    color: "#6f727c",
                    marginTop: 0.25,
                    wordBreak: "break-word",
                    lineHeight: "150%",
                  }}
                >
                  Policy no - {policyNo}
                </Typography>
              )}
              {policy?.request_id && (
                <Typography
                  sx={{
                    fontFamily: "Poppins",
                    fontSize: "12px",
                    fontWeight: 400,
                    color: "#6f727c",
                    marginTop: 0.25,
                    wordBreak: "break-word",
                    lineHeight: "150%",
                  }}
                >
                  Request id - {policy.request_id}
                </Typography>
              )}
            </Box>
          </Box>
        </Box>

        <Box sx={{display:"flex",justifyContent:"space-between",width:"70%"}}>
          {" "}
          {/* Middle Section: Image, Insurer, Plan, Cover */}
          <Box
            sx={{ flex: 1, display: "flex", gap: 2, alignItems: "flex-start" }}
          >
            {/* Insurer Logo / Placeholder - Fixed position */}
            <Box
              className="insurer-logo-placeholder"
              sx={{
                width: "40px",
                height: "40px",
                borderRadius: "8px",
                backgroundColor: "#E3F2FD",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              {insurerLogo ? (
                <img
                  src={insurerLogo}
                  alt={insurerName || "Insurer logo"}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    display: "block",
                  }}
                  onError={(e) => {
                    // Fallback to initial-letter placeholder if image fails to load
                    const target = e.target as HTMLImageElement;
                    if (target) {
                      target.style.display = "none";
                    }
                  }}
                />
              ) : (
                <Typography
                  sx={{
                    fontFamily: "Poppins",
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "#1976d2",
                  }}
                >
                  {insurerName.charAt(0).toUpperCase()}
                </Typography>
              )}
            </Box>

            {/* Insurer, Plan, and Cover Info - Horizontal layout */}
            <Box
              sx={{
                flex: 1,
                display: "flex",
                gap: 2,
                alignItems: "flex-start",
              }}
            >
              {/* Insurer and Plan Info */}
              <Box sx={{ display: "flex", flexDirection: "column" }}>
                <Typography
                  sx={{
                    fontFamily: "Poppins",
                    fontSize: "13px",
                    fontWeight: 500,
                    color: "#333846",
                    marginBottom: 0.5,
                    lineHeight: "150%",
                  }}
                >
                  {insurerName}
                </Typography>
                <Box sx={{ display: "flex", gap: "8px" }}>
                  <Typography
                    sx={{
                      fontFamily: "Poppins",
                      fontSize: "13px",
                      fontWeight: 400,
                      color: "#666666",
                    }}
                  >
                    {planName}
                  </Typography>
                  <Box
                    sx={{
                      height: "14px",
                      width: "2px",
                      mt: "3px",
                      background: "rgba(51, 56, 70, 0.20)",
                    }}
                  ></Box>
                  <Typography
                    sx={{
                      fontFamily: "Poppins",
                      fontSize: "13px",
                      fontWeight: 400,
                      color: "#666666",
                    }}
                  >
                    Cover:{" "}
                    <span style={{ fontWeight: "500", color: "#000" }}>
                      {coverFormatted}
                    </span>
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
          {/* Right Section: Premium */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              minWidth: "100px",
            }}
          >
            <Typography
              sx={{
                fontFamily: "Poppins",
                fontSize: "13px",
                fontWeight: 400,
                color: "rgba(51, 56, 70, 0.40)",
                marginBottom: 0.5,
                lineHeight: "15px",
              }}
            >
              Previous Premium
            </Typography>
            <Typography
              sx={{
                fontFamily: "Poppins",
                fontSize: "17px",
                fontWeight: 600,
                color: "#333846",
                lineHeight: "150%",
              }}
            >
              {premiumFormatted}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Hover Actions - Show on hover, positioned on right side at bottom */}
      {isHovered && (
        <Box
          className="policy-card-actions"
          sx={{
            position: "absolute",
            bottom: "-4px",
            right: "0px",
            display: "flex",
            flexDirection: "row",
            gap: 2,
            alignItems: "center",
            backgroundColor: "transparent",
            boxShadow: "unset",
          }}
        >
          <Typography
            onClick={(event) => {
              event.stopPropagation();
              onViewActivity();
            }}
            sx={{
              fontFamily: "Poppins",
              fontSize: "12px",
              fontWeight: "500",
              color: "#007fff",
              cursor: "pointer",
              whiteSpace: "nowrap",
              textDecoration: "underline",
            }}
          >
            Activity Log
          </Typography>
          <Box
            sx={{
              width: "4px",
              height: "4px",
              borderRadius: "50%",
              backgroundColor: "#999999",
            }}
          />
          <Typography
            onClick={(event) => {
              event.stopPropagation();
              onViewQuote();
            }}
            sx={{
              fontFamily: "Poppins",
              fontSize: "12px",
              fontWeight: "500",
              color: "#007fff",
              cursor: "pointer",
              whiteSpace: "nowrap",
              textDecoration: "underline",
            }}
          >
            View Quote
          </Typography>
          <Box
            sx={{
              width: "4px",
              height: "4px",
              borderRadius: "50%",
              backgroundColor: "#999999",
            }}
          />
          <Typography
            onClick={(event) => {
              event.stopPropagation();
              onViewPypDoc();
            }}
            sx={{
              fontFamily: "Poppins",
              fontSize: "12px",
              fontWeight: "500",
              color: "#007fff",
              cursor: "pointer",
              whiteSpace: "nowrap",
              textDecoration: "underline",
            }}
          >
            PYP Doc
          </Typography>
          <Box
            sx={{
              width: "4px",
              height: "4px",
              borderRadius: "50%",
              backgroundColor: "#999999",
            }}
          />
          <Typography
            onClick={(event) => {
              event.stopPropagation();
              onViewRenewalNotice();
            }}
            sx={{
              fontFamily: "Poppins",
              fontSize: "12px",
              fontWeight: "500",
              color: "#007fff",
              cursor: "pointer",
              whiteSpace: "nowrap",
              textDecoration: "underline",
            }}
          >
            Renewal Notice
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default PolicyCardV2;
