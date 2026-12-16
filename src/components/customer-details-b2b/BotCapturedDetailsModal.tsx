 import React from "react";
import { Dialog, DialogTitle, DialogContent, IconButton, Divider } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "../../css/components/botCapturedDetailsModal.css";

export interface BotCapturedDetailsData {
    callAttempts?: number;
    connectionRate?: number;
    firstCallDateTime?: string;
    lastCallDateTime?: string;
    totalCallDuration?: number;
    comprehensiveSummary?: string;
}

interface BotCapturedDetailsModalProps {
    open: boolean;
    onClose: () => void;
    data?: BotCapturedDetailsData | null;
}

const BotCapturedDetailsModal: React.FC<BotCapturedDetailsModalProps> = ({
    open,
    onClose,
    data,
}) => {
    const d = data ?? {};
    const comprehensiveSummary = d.comprehensiveSummary?.trim();

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={false}
            className="bot-captured-details-dialog-root"
            PaperProps={{ className: "bot-captured-details-dialog" }}
        >
            <DialogTitle className="bot-captured-details-dialog-title" component="div">
                Bot Captured Details
                <IconButton
                    onClick={onClose}
                    size="small"
                    className="bot-captured-details-dialog-close"
                    aria-label="Close"
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <Divider className="bot-captured-details-dialog-divider" />
            <DialogContent className="bot-captured-details-dialog-content">
                <div className="bot-captured-details-row bot-captured-details-kv-row">
                    <span className="bot-captured-details-label">Call Attempts</span>
                    <span className="bot-captured-details-value">{d.callAttempts ?? "N/A"}</span>
                </div>
                <div className="bot-captured-details-row bot-captured-details-kv-row">
                    <span className="bot-captured-details-label">Connection Rate</span>
                    <span className="bot-captured-details-value">
                        {d.connectionRate != null ? `${d.connectionRate}%` : "N/A"}
                    </span>
                </div>
                <div className="bot-captured-details-row bot-captured-details-kv-row">
                    <span className="bot-captured-details-label">First Call Date/Time</span>
                    <span className="bot-captured-details-value">{d.firstCallDateTime ?? "N/A"}</span>
                </div>
                <div className="bot-captured-details-row bot-captured-details-kv-row">
                    <span className="bot-captured-details-label">Last Call Date/Time</span>
                    <span className="bot-captured-details-value">{d.lastCallDateTime ?? "N/A"}</span>
                </div>
                <div className="bot-captured-details-row bot-captured-details-kv-row">
                    <span className="bot-captured-details-label">Total Call Duration</span>
                    <span className="bot-captured-details-value">{d.totalCallDuration ?? "N/A"}</span>
                </div>
                {comprehensiveSummary ? (
                    <div className="bot-captured-details-summary">
                        <span className="bot-captured-details-label">Comprehensive Summary</span>
                        <div className="bot-captured-details-summary-box">
                            <span className="bot-captured-details-value bot-captured-details-summary-text">
                                {comprehensiveSummary}
                            </span>
                        </div>
                    </div>
                ) : null}
            </DialogContent>
        </Dialog>
    );
};

export default BotCapturedDetailsModal;
