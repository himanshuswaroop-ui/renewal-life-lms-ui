import React from "react";
import { Box, Button, IconButton, Paper, Tooltip, Typography } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CloseIcon from "@mui/icons-material/Close";

export type BitlyBarMode = "single" | "multi";

interface BitlyBottomBarProps {
  open: boolean;
  mode: BitlyBarMode;
  selectedCount: number;
  bitlySentCount: number;
  isSending: boolean;
  successText?: string;
  showSuccess: boolean;
  onSendBitly: () => void;
  onViewBitly?: () => void;
  onCopyBitly?: () => void;
  onClose: () => void;
}

const BitlyBottomBar: React.FC<BitlyBottomBarProps> = ({
  open,
  mode,
  selectedCount,
  bitlySentCount,
  isSending,
  successText,
  showSuccess,
  onSendBitly,
  onViewBitly,
  onCopyBitly,
  onClose,
}) => {
  if (!open) return null;

  const isSingleMode = mode === "single";
  const canSend = selectedCount > 0 && !isSending;
  // In multi-select mode, we want to show the user's current selection count
  // before sending. After a successful send, we can still rely on bitlySentCount
  // if needed, but pre-send UX should reflect how many policies are selected.
  const shouldShowSelectedCount =
    !isSingleMode && selectedCount > 0 && !showSuccess;
  const displayBitlyCount = bitlySentCount > 0 ? bitlySentCount : selectedCount;

  return (
    <Box className="bitly-bottom-bar-wrapper">
      <Paper elevation={3} className="bitly-bottom-bar">
        <Typography
          sx={{
            fontFamily: "Poppins",
            fontSize: "13px",
            fontWeight: 500,
            color: "#333846",
            width: "174px",
          }}
        >
          Share renewal payment link with the partner
        </Typography>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Button
            variant="contained"
            disabled={!canSend}
            onClick={onSendBitly}
            sx={{
              textTransform: "none",
              fontFamily: "Poppins",
              fontSize: "12px",
              fontWeight: 600,
              borderRadius: "6px",
              px: 3.5,
              py: 1.2,
              backgroundColor: "#FF0044",
              whiteSpace: "nowrap",
              "&:hover": {
                backgroundColor: "#E0003D",
              },
              "&.Mui-disabled": {
                backgroundColor: "#FFE0EB",
                color: "#FFFFFF",
                opacity: 0.8,
              },
            }}
          >
            {isSending ? "Sending…" : "Send Bitly/RN"}
          </Button>

          {isSingleMode && !showSuccess && (
            <>
              <Button
                variant="outlined"
                onClick={onViewBitly}
                disabled={!onViewBitly}
                sx={{
                  textTransform: "none",
                  fontFamily: "Poppins",
                  fontSize: "12px",
                  fontWeight: 500,
                  borderRadius: "6px",
                  px: 3,
                  py: 1.1,
                  borderColor: "#E0E0E0",
                  color: "#333846",
                  backgroundColor: "#FFFFFF",
                  whiteSpace: "nowrap",
                  "&:hover": {
                    borderColor: "#BDBDBD",
                    backgroundColor: "#FFFFFF",
                  },
                }}
              >
                View Bitly
              </Button>
              <Tooltip
                  arrow 
                  title="Click to copy link"
                  slotProps={{
                      popper: {
                          modifiers: [
                          {
                              name: 'offset',
                              options: {
                              offset: [28, -10],
                              },
                          },
                          ],
                      },
                  }}
              >
              <IconButton
                onClick={onCopyBitly}
                disabled={!onCopyBitly}
                sx={{
                  color: "#333846",
                  "&.Mui-disabled": {
                    color: "#B0B0B0",
                  },
                  "&:hover":{
                    color: "#007fff"
                  }
                }}
              >
                <ContentCopyIcon />
              </IconButton>
              </Tooltip>
            </>
          )}

          {shouldShowSelectedCount && (
            <Box
              sx={{
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                gap: 1,
                backgroundColor: "#EAF7F4",
                border: "0.5px solid #88C29A",
                whiteSpace: "nowrap",
                padding: "4px",
                boxShadow: "0 0 48px 0 rgba(0, 0, 0, 0.12)",
              }}
            >
              <Typography
                sx={{
                  fontFamily: "Poppins",
                  fontSize: "12px",
                  fontWeight: 500,
                  color: "#3A9F59",
                  lineHeight: "150%",
                  display: 'flex',
                  alignItems:'center',
                  gap: '4px'
                }}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle cx="6" cy="6" r="5" fill="#3A9F59" />
                  <path
                    d="M8.3521 4.3979C8.30562 4.35104 8.25032 4.31384 8.18939 4.28845C8.12846 4.26307 8.06311 4.25 7.9971 4.25C7.9311 4.25 7.86574 4.26307 7.80481 4.28845C7.74388 4.31384 7.68858 4.35104 7.6421 4.3979L5.50205 6.54787L4.60705 5.79C4.56043 5.74338 4.50508 5.7064 4.44417 5.68117C4.38326 5.65594 4.31798 5.64295 4.25205 5.64295C4.18612 5.64295 4.12083 5.65594 4.05992 5.68117C3.99901 5.7064 3.94366 5.74338 3.89705 5.79C3.85043 5.83662 3.81345 5.89197 3.78822 5.95288C3.76299 6.01379 3.75 6.07907 3.75 6.145C3.75 6.21093 3.76299 6.27621 3.78822 6.33712C3.81345 6.39804 3.85043 6.45338 3.89705 6.5L5.14705 7.60787C5.19353 7.65473 5.24883 7.69193 5.30976 7.71731C5.37069 7.7427 5.43604 7.75577 5.50205 7.75577C5.56805 7.75577 5.63341 7.7427 5.69434 7.71731C5.75526 7.69193 5.81056 7.65473 5.85705 7.60787L8.3521 5.1079C8.39897 5.06142 8.43616 5.00612 8.46155 4.94519C8.48693 4.88426 8.5 4.81891 8.5 4.7529C8.5 4.68689 8.48693 4.62154 8.46155 4.56061C8.43616 4.49968 8.39897 4.44438 8.3521 4.3979Z"
                    fill="white"
                  />
                </svg>
                <span>{`${displayBitlyCount} Bitly added`}</span>
              </Typography>
            </Box>
          )}

          {showSuccess && (
            <Box
              sx={{
                ml: 1,
                px: 2,
                py: 0.75,
                borderRadius: "999px",
                display: "flex",
                alignItems: "center",
                gap: 1,
                backgroundColor: "#E6F7EB",
                border: "1px solid #3FBF5A",
              }}
            >
              <Box
                sx={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  backgroundColor: "#3FBF5A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                  fontSize: "12px",
                }}
              >
                ✓
              </Box>
              <Typography
                sx={{
                  fontFamily: "Poppins",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "#1E7B3A",
                }}
              >
                {successText}
              </Typography>
            </Box>
          )}

          <IconButton
            onClick={onClose}
            sx={{
              color: "#333846",
              paddingInline: "unset",
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </Paper>
    </Box>
  );
};

export default BitlyBottomBar;
