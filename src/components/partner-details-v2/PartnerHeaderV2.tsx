import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Box,
  Typography,
  Button,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Link,
  OutlinedInput,
  Tooltip,
} from "@mui/material";
import PhoneIcon from "@mui/icons-material/Phone";
import AddIcCallOutlinedIcon from "@mui/icons-material/AddIcCallOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import CloseIcon from "@mui/icons-material/Close";
import dayjs from "dayjs";
import refreshIcon from "../../images/refresh.png";
import chevronLeftIcon from "../../images/chevron-left.svg";
import { DateRange, type RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import "../../css/pages/partner-details-v2.css";
import { CustomerFollowupsPill } from "../customer-call/CustomerCallControls";

// SendPartnerBaseModal component (included inline, not imported)
interface SendPartnerBaseModalProps {
  open: boolean;
  onClose: () => void;
  onSend: (data: {
    start_date: string;
    end_date: string;
    partner_email: string;
  }) => void;
  partnerEmail?: string;
}

const SendPartnerBaseModal: React.FC<SendPartnerBaseModalProps> = ({
  open,
  onClose,
  onSend,
  partnerEmail,
}) => {
  const [selectedOption, setSelectedOption] = useState<
    "current" | "next" | "custom"
  >("current");
  const [isEmailEditable, setIsEmailEditable] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [defaultEmail, setDefaultEmail] = useState<string>(partnerEmail || "");
  const [customStartDate, setCustomStartDate] = useState<string | null>(null);
  const [customEndDate, setCustomEndDate] = useState<string | null>(null);
  const [showCustomCalendar, setShowCustomCalendar] = useState<boolean>(false);
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: "selection",
    },
  ]);
  const calendarRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<HTMLDivElement>(null);

  const maskEmail = (email: string): string => {
    if (!email || email.length === 0) return "";

    const atIndex = email.indexOf("@");
    if (atIndex === -1) return email;

    const localPart = email.substring(0, atIndex);
    const domainPart = email.substring(atIndex);
    const localLength = localPart.length;

    if (localLength <= 1) {
      return email;
    } else if (localLength === 2) {
      return `${localPart[0]}x${domainPart}`;
    } else if (localLength === 3) {
      return `${localPart[0]}x${localPart[2]}${domainPart}`;
    } else if (localLength <= 7) {
      const startChar = localPart[0];
      const endChar = localPart[localLength - 1];
      const maskedLength = localLength - 2;
      return `${startChar}${"x".repeat(maskedLength)}${endChar}${domainPart}`;
    } else {
      const startChars = localPart.substring(0, 4);
      const endChars = localPart.substring(localLength - 4);
      const maskedLength = localLength - 8;
      return `${startChars}${"x".repeat(maskedLength)}${endChars}${domainPart}`;
    }
  };

  const getCurrentMonthDates = () => {
    const today = dayjs();
    const start = today.startOf("month");
    const end = today.endOf("month");
    return {
      start: start.format("YYYY-MM-DD"),
      end: end.format("YYYY-MM-DD"),
      label: `${start.format("MMMM")} Base`,
    };
  };

  const getNextMonthDates = () => {
    const today = dayjs();
    const nextMonth = today.add(1, "month");
    const start = nextMonth.startOf("month");
    const end = nextMonth.endOf("month");
    return {
      start: start.format("YYYY-MM-DD"),
      end: end.format("YYYY-MM-DD"),
      label: `${start.format("MMMM")} Base`,
    };
  };

  const currentMonth = getCurrentMonthDates();
  const nextMonth = getNextMonthDates();

  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isSendDisabled = () => {
    const emailToUse = isEmailEditable ? email : defaultEmail;
    if (!emailToUse.trim() || !isValidEmail(emailToUse.trim())) {
      return true;
    }
    return false;
  };

  const handleSend = () => {
    if (isSendDisabled()) {
      return;
    }

    let startDate = "";
    let endDate = "";

    if (selectedOption === "current") {
      startDate = currentMonth.start;
      endDate = currentMonth.end;
    } else if (selectedOption === "next") {
      startDate = nextMonth.start;
      endDate = nextMonth.end;
    } else if (selectedOption === "custom") {
      if (!customStartDate || !customEndDate) {
        return;
      }
      startDate = customStartDate;
      endDate = customEndDate;
    }

    const emailToUse = isEmailEditable ? email.trim() : defaultEmail;

    onSend({
      start_date: startDate,
      end_date: endDate,
      partner_email: emailToUse,
    });
    onClose();
  };

  const handleUseDifferentEmail = () => {
    setIsEmailEditable(true);
    setEmail("");
  };

  // Format custom date range for display
  const formatCustomDateRange = (): string => {
    if (!customStartDate || !customEndDate) {
      return "Custom Date Range";
    }
    const start = dayjs(customStartDate);
    const end = dayjs(customEndDate);
    return `${start.format("MMM DD, YYYY")} - ${end.format("MMM DD, YYYY")}`;
  };

  // Handle date range change from calendar
  const handleDateRangeChange = useCallback((ranges: RangeKeyDict) => {
    try {
      const selection = ranges.selection;
      const startDate = selection.startDate;
      const endDate = selection.endDate;

      if (!startDate || !endDate) {
        return;
      }

      setDateRange([
        {
          startDate,
          endDate,
          key: selection.key || "selection",
        },
      ]);
    } catch (err) {
      console.error("Failed to handle date range change:", err);
    }
  }, []);

  // Handle Continue button click
  const handleContinue = () => {
    const selection = dateRange[0];
    if (selection.startDate && selection.endDate) {
      const fromDate = dayjs(selection.startDate).format("YYYY-MM-DD");
      const toDate = dayjs(selection.endDate).format("YYYY-MM-DD");

      if (dayjs(fromDate).isValid() && dayjs(toDate).isValid()) {
        setCustomStartDate(fromDate);
        setCustomEndDate(toDate);
        setShowCustomCalendar(false);
      }
    }
  };

  // Check if Continue button should be enabled
  const isContinueDisabled = () => {
    const selection = dateRange[0];
    return !selection.startDate || !selection.endDate;
  };

  // Handle calendar close
  const handleCloseCalendar = () => {
    setShowCustomCalendar(false);
  };

  // Handle overlay click
  const handleOverlayClick = useCallback(() => {
    setShowCustomCalendar(false);
  }, []);

  // Handle outside clicks for calendar
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (
      calendarRef.current &&
      !calendarRef.current.contains(event.target as Node)
    ) {
      setShowCustomCalendar(false);
    }
  }, []);

  useEffect(() => {
    if (showCustomCalendar) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showCustomCalendar, handleClickOutside]);

  // Handle dropdown change
  const handleOptionChange = (value: "current" | "next" | "custom") => {
    setSelectedOption(value);
    if (value === "custom") {
      // Initialize date range with previously selected dates or current date
      if (customStartDate && customEndDate) {
        setDateRange([
          {
            startDate: dayjs(customStartDate).toDate(),
            endDate: dayjs(customEndDate).toDate(),
            key: "selection",
          },
        ]);
      } else {
        const today = new Date();
        setDateRange([
          {
            startDate: today,
            endDate: today,
            key: "selection",
          },
        ]);
      }
      setShowCustomCalendar(true);
    } else {
      setShowCustomCalendar(false);
    }
  };

  useEffect(() => {
    if (open) {
      setSelectedOption("current");
      setIsEmailEditable(false);
      setEmail("");
      setDefaultEmail(partnerEmail || "");
      setCustomStartDate(null);
      setCustomEndDate(null);
      setShowCustomCalendar(false);
    }
  }, [open, partnerEmail]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          position: "relative",
          left: "-20px",
          fontFamily: "Poppins",
          width: "550px",
          borderRadius: "20px",
        },
      }}
    >
      <DialogTitle
        sx={{
          fontWeight: 600,
          fontSize: "24px",
          lineHeight: "150%",
          padding: "30px 30px 24px 30px",
          position: "relative",
          fontFamily: "Poppins",
          color: "#333846",
        }}
      >
        Send Partner Base
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            position: "absolute",
            right: "30px",
            top: "30px",
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          fontFamily: "Poppins",
          overflow: "visible",
          paddingInline: "30px",
          paddingBottom: "unset"
        }}
      >
        <div ref={selectRef}>
          <FormControl fullWidth sx={{ position: "relative" }}>
            <InputLabel
              shrink
              sx={{
                fontFamily: "Poppins",
                position: "absolute",
                top: "50%",
                left: "16px",
                transform: "translateY(-50%)",
                pointerEvents: "none",
                color: "#999",
                fontSize: "16px",
                transition: "all 0.2s ease",
                "&.Mui-focused": {
                  top: '16px',
                  transform: "translateY(-50%) scale(0.85)",
                  fontSize: '12px'
                },
                "&.MuiFormLabel-filled": {
                  top: "16px",
                  transform: "translateY(-50%) scale(0.85)",
                  fontSize: '12px'
                },
              }}
            >
              Select Date
            </InputLabel>

            <Select
              value={selectedOption}
              onChange={(e) =>
                handleOptionChange(
                  e.target.value as "current" | "next" | "custom"
                )
              }
              displayEmpty
              sx={{
                height: "56px",
                borderRadius: "8px",
                fontFamily: "Poppins",
                fontSize: '15px',
                "& .MuiSelect-select": {
                    paddingTop: "24px",
                    paddingBottom: '16px',
                    paddingLeft: "16px",
                },
              }}
              renderValue={(value) => {
                if (!value) return "Select Date";
                if (value === "current") return currentMonth.label;
                if (value === "next") return nextMonth.label;
                return formatCustomDateRange();
              }}
            >
              <MenuItem value="current">{currentMonth.label}</MenuItem>
              <MenuItem value="next">{nextMonth.label}</MenuItem>
              <MenuItem value="custom">Custom Date Range</MenuItem>
            </Select>
          </FormControl>
        </div>

        <FormControl fullWidth variant="outlined" sx={{ position: "relative" }}>
          <InputLabel
            shrink
            sx={{
              fontFamily: "Poppins",
              position: "absolute",
              top: "50%",
              left: "16px",
              transform: "translateY(-50%)",
              pointerEvents: "none",
              color: "#999",
              fontSize: "16px",
              transition: "all 0.2s ease",
              "&.Mui-focused": {
                top: '16px',
                transform: "translateY(-50%) scale(0.85)",
                fontSize: '12px'
              },
              "&.MuiFormLabel-filled": {
                top: '16px',
                transform: "translateY(-50%) scale(0.85)",
                fontSize: '12px'
              },
            }}
          >
            Email ID
          </InputLabel>

          <OutlinedInput
            notched={false}
            label=""
            value={isEmailEditable ? email : maskEmail(defaultEmail)}
            onChange={(e) => setEmail(e.target.value)}
            disabled={!isEmailEditable}
            sx={{
              fontFamily: "Poppins",
              height: "56px",
              borderRadius: "8px",
              "& input": {
                fontSize: '15px',
                paddingTop: "24px",
                paddingBottom: '16px',
                paddingLeft: "16px",
              },
            }}
          />
        </FormControl>

        {!isEmailEditable && (
          <Link
            component="button"
            type="button"
            onClick={handleUseDifferentEmail}
            sx={{
              fontFamily: "Poppins",
              color: "#1976d2",
              textDecoration: "underline",
              cursor: "pointer",
              fontSize: "14px",
              textAlign: "left",
              marginTop: "-8px",
              "&:hover": {
                textDecoration: "underline",
              },
            }}
          >
            Use Different Email ID
          </Link>
        )}
      </DialogContent>

      {/* Custom Date Range Calendar */}
      {showCustomCalendar && (
        <>
          {/* Overlay */}
          <div
            className="date-range-overlay-v2"
            onClick={handleOverlayClick}
            style={{ zIndex: 1300 }}
          />

          {/* Calendar Container */}
          <div
            ref={calendarRef}
            className="ulms-date-range-picker-v2"
            style={{
              position: "fixed",
              zIndex: 1301,
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "max-content",
            }}
          >
            {/* Close Button */}
            <IconButton
              onClick={handleCloseCalendar}
              size="small"
              sx={{
                position: "absolute",
                right: 8,
                top: 8,
                zIndex: 1302,
                backgroundColor: "rgba(255, 255, 255, 0.9)",
                "&:hover": {
                  backgroundColor: "rgba(255, 255, 255, 1)",
                },
              }}
            >
              <CloseIcon />
            </IconButton>

            {/* Calendar */}
            <DateRange
              editableDateInputs={false}
              onChange={handleDateRangeChange}
              moveRangeOnFirstSelection={false}
              ranges={dateRange}
              className="react-date-range-picker"
              months={2}
              direction="horizontal"
            />

            {/* Continue Button */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "flex-start",
                paddingTop: "16px",
                paddingLeft: "16px",
                paddingBottom: "8px",
              }}
            >
              <Button
                variant="contained"
                onClick={handleContinue}
                disabled={isContinueDisabled()}
                sx={{
                    backgroundColor: "#F34653",
                    padding: "12.5px 56px",
                    fontSize: "15px",
                    fontWeight: "600",
                    "&:hover": { backgroundColor: "#F34653" },
                    "&:disabled": { backgroundColor: "#ccc" },
                    borderRadius: "8px",
                    textTransform: "none",
                    fontFamily: "Poppins",
                    color: "#fff",
                }}
              >
                Continue
              </Button>
            </Box>
          </div>
        </>
      )}

      <DialogActions
        sx={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "flex-start",
          gap: "16px",
          paddingBlock: "24px",
          paddingInline: "30px"
        }}
      >
        <Button
          variant="contained"
          sx={{
            backgroundColor: "#F34653",
            padding: "12.5px 56px",
            fontSize: "15px",
            fontWeight: "600",
            "&:hover": { backgroundColor: "#F34653" },
            "&:disabled": { backgroundColor: "#ccc" },
            borderRadius: "8px",
            textTransform: "none",
            fontFamily: "Poppins",
            color: "#fff",
          }}
          onClick={handleSend}
          disabled={
            isSendDisabled() ||
            (selectedOption === "custom" &&
              (!customStartDate || !customEndDate))
          }
        >
          Send
        </Button>
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{
            borderRadius: "8px",
            padding: "12.5px 56px",
            fontSize: "15px",
            fontWeight: "600",
            textTransform: "none",
            fontFamily: "Poppins",
            borderColor: "#e0e0e0",
            color: "#333846",
            backgroundColor: "#fff",
            "&:hover": {
              borderColor: "#bdbdbd",
              backgroundColor: "#fff",
            },
          }}
        >
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// PartnerHeaderV2 component props interface
interface PartnerHeaderV2Props {
  dealerName: string;
  gcdCode: string;
  mtdRagColor: string;
  threeMonthColor: string;
  disableCall: boolean;
  isPartnerAdvisor: boolean;
  maskedMobile?: string;
  defaultAlternateContactName?: string;
  defaultAlternateContactMaskedMobile?: string;
  onCallClick: () => void;
  onAlternateNumbersClick: (event: React.MouseEvent<HTMLElement>) => void;
  hasDefaultAlternateCall: boolean;
  onWhatsAppClick: () => void;
  onRefreshClick: () => void;
  onSendBaseClick: () => void;
  onMarkDispositionClick: () => void;
  openSendBaseModal: boolean;
  onCloseSendBaseModal: () => void;
  onSendBase: (data: {
    start_date: string;
    end_date: string;
    partner_email: string;
  }) => void;
  partnerEmail?: string;
  onBackClick: () => void;
  /** null => count not shown (e.g. Admin / Sales) */
  customerFollowupsCount?: number | null;
  onCustomerFollowupsClick?: () => void;
}

const PartnerHeaderV2: React.FC<PartnerHeaderV2Props> = ({
  dealerName,
  gcdCode,
  mtdRagColor,
  threeMonthColor,
  disableCall,
  isPartnerAdvisor,
  maskedMobile,
  defaultAlternateContactName,
  defaultAlternateContactMaskedMobile,
  onCallClick,
  onAlternateNumbersClick,
  hasDefaultAlternateCall,
  onWhatsAppClick,
  onRefreshClick,
  onSendBaseClick,
  onMarkDispositionClick,
  openSendBaseModal,
  onCloseSendBaseModal,
  onSendBase,
  partnerEmail,
  onBackClick,
  customerFollowupsCount = null,
  onCustomerFollowupsClick,
}) => {
  const hasDefaultAlternateTooltip =
    Boolean(defaultAlternateContactName?.trim()) && Boolean(defaultAlternateContactMaskedMobile?.trim());
  const callTooltipTitle = hasDefaultAlternateTooltip
    ? `Default: ${defaultAlternateContactName?.trim()} (${defaultAlternateContactMaskedMobile?.trim()})`
    : maskedMobile
      ? `Call partner: ${maskedMobile}`
      : "Call Now";

  const getLastThreeMonths = () => {
    const now = new Date();
    const months = [];
    for (let i = 2; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(d.toLocaleString("default", { month: "short" }));
    }
    return months.join(", ");
  };

  return (
    <>
      <Paper elevation={1} className="partner-header-section">
        <Box className="partner-header-info">
          <div className="partner-details">
            <IconButton
              onClick={onBackClick}
              sx={{
                width: '24px',
                height: '40px',
                padding: '8px 0',
                minWidth: '24px',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'flex-start',
                position: 'relative',
                '&:hover': {
                  backgroundColor: 'transparent',
                },
              }}
            >
              <img
                src={chevronLeftIcon}
                alt="Back"
                style={{
                  width: '24px',
                  height: '24px',
                  display: 'block',
                }}
              />
            </IconButton>
            <Typography
              variant="h5"
              fontSize={17}
              fontWeight={600}
              fontFamily={"Poppins"}
              color="#333846"
              noWrap
            >
              {dealerName}{" "}
              <span style={{ fontSize: "13px", fontWeight: "500" }}>
                (GCD Code: {gcdCode})
              </span>
            </Typography>
            <Tooltip
              arrow
              title={callTooltipTitle}
              slotProps={{
                   tooltip: {
                     sx: {
                       fontSize: "14px",
                       padding: "8px 12px",
                     },
                   },
                   popper: {
                     modifiers: [
                       {
                         name: 'offset',
                         options: {
                           offset: [15, -10],
                         },
                       },
                     ],
                   },
               }}
            >
               <Box
                 sx={{
                   position: "relative",
                   display: "inline-flex",
                   borderRadius: "50%",
                   border: `2px dashed ${hasDefaultAlternateCall ? "#FF9800" : "transparent"}`,
                   padding: "2px",
                 }}
               >
                 {hasDefaultAlternateCall && (
                   <Box
                     sx={{
                       position: "absolute",
                       top: 1,
                       right: 0,
                       width: 8,
                       height: 8,
                       borderRadius: "50%",
                       background: "#FF9800",
                       border: "2px solid #FFFFFF",
                       zIndex: 1,
                     }}
                   />
                 )}
                 <Button
                   component="a"
                   href="javascript:void(0)"
                   disabled={disableCall}
                   onClick={onCallClick}
                   sx={{
                     minWidth: 0,
                     padding: 0,
                     border: "1px solid #0FA958",
                     background: "#0FA958",
                     borderRadius: "50%",
                     height: "40px",
                     width: "40px",
                     "&:hover": {
                       background: "#0D944F",
                       borderColor: "#0D944F",
                     },
                   }}
                 >
                   <PhoneIcon
                     style={{
                       color: "#FFFFFF",
                       opacity: disableCall ? 0.4 : 1,
                       width: 20,
                       height: 20,
                     }}
                   />
                 </Button>
               </Box>
            </Tooltip>
            <Tooltip
              arrow
              title="Alternate Numbers"
              slotProps={{
                tooltip: {
                  sx: {
                    fontSize: "14px",
                    padding: "8px 12px",
                  },
                },
              }}
            >
              <Button
                component="a"
                href="javascript:void(0)"
                onClick={onAlternateNumbersClick}
                sx={{
                  minWidth: 0,
                  padding: 0,
                  border: "1px solid #0D6EFD",
                  borderRadius: "50%",
                  height: "40px",
                  width: "40px",
                  background: "#FFFFFF",
                }}
              >
                <AddIcCallOutlinedIcon
                  style={{ color: "#0D6EFD", width: 21, height: 21 }}
                />
              </Button>
            </Tooltip>
            {isPartnerAdvisor && (
              <Button
                component="a"
                href="javascript:void(0)"
                onClick={onWhatsAppClick}
                sx={{ minWidth: 0, padding: 0,border: "1px solid #CCCDD1" ,borderRadius: "50%", height: "40px", width:"40px" }}
              >
                <WhatsAppIcon
                  style={{ color: "#3A9F59", width: 24, height: 24 }}
                />
              </Button>
            )}
            <IconButton
              size="small"
              aria-label="Refresh data"
              onClick={onRefreshClick}
              sx={{
                p: 0.5,
                width: "40px",
                height: "40px",
                backgroundColor: "#F5F5F6",
                "&:hover": {
                  backgroundColor: "#F5F5F6",
                },
                "&:disabled": {
                  backgroundColor: "#F5F5F6",
                  opacity: 0.6,
                },
              }}
            >
              <img
                src={refreshIcon}
                alt="Refresh"
                style={{
                  width: 20,
                  height: 20,
                  display: "block",
                  transition: "opacity 0.2s ease",
                }}
              />
            </IconButton>
          </div>
          <Box className="partner-header-chips">
            <Typography
              fontFamily={"Poppins"}
              variant="body2"
              color="text.secondary"
              display="flex"
              alignItems="center"
            >
              MTD RAG
              <Chip
                size="small"
                sx={{
                  background: mtdRagColor,
                  aspectRatio: "1",
                  marginLeft: "8px",
                  borderRadius: "4px",
                }}
              />
            </Typography>
            <Typography
              fontFamily={"Poppins"}
              variant="body2"
              color="text.secondary"
              display="flex"
              alignItems="center"
            >
              {getLastThreeMonths()} RAG
              <Chip
                size="small"
                sx={{
                  background: threeMonthColor,
                  aspectRatio: "1",
                  marginLeft: "8px",
                  borderRadius: "4px",
                }}
              />
            </Typography>
          </Box>
        </Box>
        <Box className="partner-header-actions-wrapper">
        <Box className="partner-header-actions">
          <Button
            variant="outlined"
            size="large"
            className="send-base-btn"
            onClick={onSendBaseClick}
            sx={{
              padding: "11px 24px",
              borderRadius: "8px",
              border: "1px solid #e0e0e0",
              background: "#FFFFFF",
              color: "#E31E24",
              textAlign: "center",
              fontFamily: "Poppins",
              fontSize: "13px",
              fontWeight: 600,
              lineHeight: "13px",
              textTransform: "capitalize",
              boxShadow: "0px 2px 12px rgba(36, 40, 44, 0.08)",
              "&:hover": {
                background: "#FFFFFF",
                boxShadow: "0px 4px 16px rgba(36, 40, 44, 0.12)",
              },
            }}
          >
            Send Base
          </Button>

          <Button
            variant="contained"
            size="large"
            className="mark-disposition-btn"
            onClick={onMarkDispositionClick}
          >
            Mark Disposition
          </Button>
        </Box>

          {/* Partner's B2B customer followups assigned to the logged-in advisor (count hidden for Admin / Sales) */}
          <CustomerFollowupsPill count={customerFollowupsCount} onClick={onCustomerFollowupsClick} />
        </Box>
      </Paper>

      {/* SendPartnerBaseModal - included inline */}
      <SendPartnerBaseModal
        open={openSendBaseModal}
        onClose={onCloseSendBaseModal}
        onSend={onSendBase}
        partnerEmail={partnerEmail}
      />
    </>
  );
};

export default PartnerHeaderV2;
