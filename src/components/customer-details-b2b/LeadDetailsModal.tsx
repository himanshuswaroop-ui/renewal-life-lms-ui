import React, { useState } from "react";
import {
    Paper,
    Typography,
    Divider,
    Box,
    Button
} from "@mui/material";
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import callIcon from '../../images/Phone-Outgoing.svg';
import botIcon from '../../images/bot.svg';
import botOwnedIcon from '../../images/bot-owned.svg';
import botQualifiedIcon from '../../images/bot-qualified.svg';
import urgentIcon from '../../images/urgent.svg';
import highIcon from '../../images/high.svg';
import mediumIcon from '../../images/medium.svg';
import lowIcon from '../../images/low.svg';
import '../../css/components/rnLeadDetails.css';
import { useCustomerDetailsB2B } from "../../hooks/useCustomerDetailsB2B";
import { useCustomerDetailsB2C } from "../../hooks/useCustomerDetailsB2C";
import { 
    BUSINESS_MAPPING,
    LEAD_STATUS, 
    RENEWAL_LEAD_STATUS_TYPE, 
    USER_ROLE_NAME_MAPPING 
} from "../../constants/appConfig";
import { differenceInDays, format, startOfDay } from "date-fns";
import DescriptionIcon from '@mui/icons-material/Description';
import BotCapturedDetailsModal from './BotCapturedDetailsModal';
import { PartnerPill } from '../customer-call/CustomerCallControls';

interface LeadDetailsProps {
    header?: {
        name?: string;
        policyNumber?: string;
        policyStatus?: string;
    };
    leadStatus?: {
        disposition?: string;
        sub_disposition?: string;
        lead_step?: string;
        lead_step_url?: string;
        latest_click_at?: string;
        total_clicks?: number;
        pyp_end_date?: string;
        is_closed_lead?: number;
        dealer_name?: string;
        dealer_gcd_code?: string;
        voicebot_status?: number; // 1: "Bot Owned", 2: "Bot Qualified"
        voicebot_priority_status?: number; // 1: "Medium", 2: "High", 3: "Urgent"
        bot_lead_callable_by?: number; // bot-owned lead assigned to the partner's advisor: that advisor's user_id, else 0
    };
    callHistory?: {
        total_attempts?: number;
        connection_rate?: number;
        latest_call_details?: {
            last_call_datetime?: string;
            last_call_duration?: number;
            last_call_status?: string;
        };
    };
    employeeCode?: string;
    leadId?: string;
    roleName?: string;
    loggedInUserId?: number;
    onShowSnackbar?: (message: string, value: 'success' | 'error') => void;
    businessType?: 'B2B' | 'B2C';
    /** Bot captured details (only passed and used for B2C customer details page) */
    botDetails?: {
        callAttempts?: number;
        connectionRate?: number;
        firstCallDateTime?: string;
        lastCallDateTime?: string;
        totalCallDuration?: number;
        comprehensiveSummary?: string;
    } | null;
    /** Opened from the partner page "Call customer" button: show the clickable partner pill */
    fromPartner?: boolean;
    onPartnerClick?: () => void;
}


const LeadDetails: React.FC<LeadDetailsProps> = ({
    header = {},
    leadStatus = {},
    callHistory = {},
    loggedInUserId,
    leadId,
    roleName,
    onShowSnackbar,
    businessType = 'B2B',
    botDetails = null,
    fromPartner = false,
    onPartnerClick,
}) => {
    // Use appropriate hook based on business type
    const b2bHook = useCustomerDetailsB2B();
    const b2cHook = useCustomerDetailsB2C();
    
    // Select the appropriate hook based on business type
    const { agentManualDialAction, fetchWhatsAppUrl } = businessType === 'B2C' ? b2cHook : b2bHook;

    const isLeadClosedCurrently = leadStatus?.is_closed_lead === LEAD_STATUS.CLOSED;
    const [botCapturedDetailsOpen, setBotCapturedDetailsOpen] = useState(false);
    const isCustomerAdvisor = roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR.toLowerCase() || roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER.toLowerCase() || roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER_B2B.toLowerCase() || roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER_B2C.toLowerCase() || roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_PARTNER.toLowerCase();

    // voicebot_status = 1 (Bot Owned): disable call, WhatsApp, and quotes (B2B and B2C)
    const isBotOwned = leadStatus?.voicebot_status === 1;
    const shouldDisableActions = isLeadClosedCurrently || isBotOwned;
    // Opened from the partner page by the partner's advisor and the bot-owned lead is assigned to them:
    // only the call is allowed (WhatsApp / quotes stay disabled). Every other case is unchanged.
    const isPartnerAdvisorBotCall =
        fromPartner &&
        isBotOwned &&
        !!leadStatus?.bot_lead_callable_by &&
        Number(leadStatus.bot_lead_callable_by) === Number(loggedInUserId);
    const isCallDisabled = shouldDisableActions && !isPartnerAdvisorBotCall;

    const nv = (v: any) => (v || v === 0 ? v : "N/A");

    // Get voicebot status icon
    const getVoicebotStatusIcon = (status: number | undefined): string | null => {
        if (status === 1) return botOwnedIcon;
        if (status === 2) return botQualifiedIcon;
        return null;
    };

    // Get priority status icon
    const getPriorityStatusIcon = (priority: number | undefined): string | null => {
        if (priority === 0) return lowIcon;
        if (priority === 1) return mediumIcon;
        if (priority === 2) return highIcon;
        if (priority === 3) return urgentIcon;
        return null;
    };

    const handleAgentManualDial = async () => {
        // Check if another call is in progress
        const callInProgress = localStorage.getItem('clickToCallInProgress');
        if (callInProgress === 'true' ) {
            if (onShowSnackbar) {
                onShowSnackbar('Another call is in progress', 'error');
            }
            return;
        }

        try {
            // For both B2B and B2C, set isC2C to true for click to call
            // Setting isC2C to false would enable autodialing (handled elsewhere)
            // Since this is a manual click action, always set to true
            localStorage.setItem('isC2C', 'true');
            localStorage.setItem('clickToCallInProgress', 'true');
            const agentManualDialData = {
                lead_id: parseInt(leadId || '0'),
                user_id: parseInt(loggedInUserId?.toString() || '0'),
                business_type: businessType === 'B2C' ? BUSINESS_MAPPING.name.B2C : BUSINESS_MAPPING.name.B2B
            };

            await agentManualDialAction(agentManualDialData);
            
            // Show success message
            if (onShowSnackbar) {
                onShowSnackbar('Dialing in progress', 'success');
            }
        } catch (err: any) {
            localStorage.setItem('isC2C', 'false');
            localStorage.setItem('clickToCallInProgress', 'false');
            console.error('Failed to click to call', err);
            const errorMessage = err?.message || 'Failed to initiate call';
            if (onShowSnackbar) {
                onShowSnackbar(errorMessage, 'error');
            }
        }
    };

    const redirectWhatsapp = async () => {
        const fetchParams = {
            lead_id: Number(leadId),
            user_id: Number(loggedInUserId),
            page_type: "customer",
            business_type: businessType === 'B2C' ? BUSINESS_MAPPING.name.B2C : BUSINESS_MAPPING.name.B2B
        };
        try {
            const redirectUrl = await fetchWhatsAppUrl(fetchParams);
            if (redirectUrl) {
                window.open(redirectUrl, "_blank", "noreferrer");
                if (onShowSnackbar) {
                    onShowSnackbar('WhatsApp redirect initiated', 'success');
                }
            }
        }
        catch (err: any) {
            console.error('Failed to redirect to WhatsApp:', err);
            const errorMessage = err?.message?.error?.message || 'Failed to redirect to WhatsApp';
            if (onShowSnackbar) {
                onShowSnackbar(errorMessage, 'error');
            }
        }
    };

    return (
        <div className="lead-details-section">
            <Paper className="lead-card">
                {/* Title */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
                    <Typography className="section-title">Lead Details</Typography>
                    {leadStatus?.dealer_name && fromPartner && onPartnerClick ? (
                        <PartnerPill
                            name={leadStatus.dealer_name}
                            gcdCode={leadStatus.dealer_gcd_code}
                            onClick={onPartnerClick}
                        />
                    ) : leadStatus?.dealer_name && (
                        <div className="partner-badge">
                            Partner - {leadStatus.dealer_name}{leadStatus.dealer_gcd_code ? ` (${leadStatus.dealer_gcd_code})` : ''}
                        </div>
                    )}
                </div>
                <Divider className="section-divider" sx={{ my: "12px" }} />

                {/* Header row (name + meta + actions) */}
                <div className="lead-header-row">
                    <div className="lead-header-meta">
                        <div style={{ display: "flex", alignItems: "center", gap: "30px", flexWrap: "wrap" }}>
                            <div className="lead-name">{nv(header?.name)}</div>
                            <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "10px" }}>
                                {leadStatus?.voicebot_status !== undefined && leadStatus.voicebot_status !== 0 && (() => {
                                    const voicebotIcon = getVoicebotStatusIcon(leadStatus.voicebot_status);
                                    if (!voicebotIcon) return null;
                                    return (
                                        <img
                                            src={voicebotIcon}
                                            alt=""
                                            style={{
                                                height: "20px",
                                                width: "auto",
                                                display: "inline-block",
                                                flexShrink: 0,
                                            }}
                                        />
                                    );
                                })()}
                                {leadStatus?.voicebot_priority_status !== undefined && (() => {
                                    const priorityIcon = getPriorityStatusIcon(leadStatus.voicebot_priority_status);
                                    if (!priorityIcon) return null;
                                    return (
                                        <img
                                            src={priorityIcon}
                                            alt=""
                                            style={{
                                                height: "20px",
                                                width: "auto",
                                                display: "inline-block",
                                                flexShrink: 0,
                                            }}
                                        />
                                    );
                                })()}
                            </div>
                        </div>
                        <div className="lead-sub">
                            Policy No': {nv(header?.policyNumber)} 
                        </div>
                        <div className="lead-sub">Policy Status: {
                                (() => {
                                    const status = header?.policyStatus?.toLowerCase();
                                    const endDate = leadStatus?.pyp_end_date
                                        ? startOfDay(new Date(leadStatus?.pyp_end_date))
                                        : null;
                                    const today = startOfDay(new Date());

                                    if (status === RENEWAL_LEAD_STATUS_TYPE.RENEWED) {
                                        return nv(header?.policyStatus);
                                    }

                                    if (status === RENEWAL_LEAD_STATUS_TYPE.MISSED && endDate) {
                                        const daysAgo = differenceInDays(today, endDate);
                                        if (daysAgo === 0) {
                                            return `Expired today (${format(endDate, "do MMM yyyy")})`;
                                        }
                                        return `Expired ${daysAgo} days ago on ${format(endDate, "do MMM yyyy")}`;
                                    }

                                    if (status === RENEWAL_LEAD_STATUS_TYPE.UPCOMING && endDate) {
                                        const daysLeft = differenceInDays(endDate, today);
                                        if (daysLeft === 0) {
                                            return `Expiring today (${format(endDate, "do MMM yyyy")})`;
                                        }
                                        return `Expiring in ${daysLeft} days on ${format(endDate, "do MMM yyyy")}`;
                                    }

                                    return nv(header?.policyStatus);
                                })()
                            }
                        </div>
                    </div>
                    <div className="lead-actions">
                        <Button
                            component="a"
                            href="javascript:void(0)"
                            onClick={handleAgentManualDial}
                            disabled={isCallDisabled}
                            sx={{
                                opacity: isCallDisabled ? 0.5 : 1,
                                cursor: isCallDisabled ? "not-allowed" : "pointer",
                            }}
                        >
                            <img
                                src={callIcon}
                                alt="Call"
                                style={{
                                    width: "24px",
                                    height: "24px",
                                    opacity: isCallDisabled ? 0.5 : 1,
                                }}
                            />
                        </Button>

                        {isCustomerAdvisor && (
                            <Button
                                component="a"
                                href="javascript:void(0)"
                                onClick={() => redirectWhatsapp()}
                                disabled={shouldDisableActions}
                                sx={{
                                    opacity: shouldDisableActions ? 0.5 : 1,
                                    cursor: shouldDisableActions ? "not-allowed" : "pointer",
                                    minWidth: 0,
                                    padding: 0
                                }}
                            >
                            <WhatsAppIcon style={{ color: "#333846", opacity: shouldDisableActions ? 0.5 : 1, width: 24, height: 24 }} />
                            </Button>
                        )}
                        <Button
                            component="a"
                            href="javascript:void(0)"
                            onClick={() => {
                                if (leadStatus?.lead_step_url) {
                                    window.open(leadStatus.lead_step_url, "_blank");
                                }
                            }}
                            disabled={shouldDisableActions || !leadStatus?.lead_step_url}
                            sx={{
                                opacity: (shouldDisableActions || !leadStatus?.lead_step_url) ? 0.5 : 1,
                                cursor: (shouldDisableActions || !leadStatus?.lead_step_url) ? "not-allowed" : "pointer",
                            }}
                        >
                            <DescriptionIcon 
                                sx={{ 
                                    width: "24px", 
                                    height: "24px",
                                    opacity: (shouldDisableActions || !leadStatus?.lead_step_url) ? 0.5 : 1
                                }} 
                            />
                        </Button>
                        <Button
                            component="a"
                            href="javascript:void(0)"
                            onClick={() => botDetails && setBotCapturedDetailsOpen(true)}
                            disabled={!botDetails}
                            sx={{
                                minWidth: 0,
                                padding: 0,
                                opacity: botDetails ? 1 : 0.5,
                                cursor: botDetails ? "pointer" : "not-allowed",
                            }}
                        >
                            <img
                                src={botIcon}
                                alt="Bot captured details"
                                style={{
                                    width: "30px",
                                    height: "36px",
                                    opacity: botDetails ? 1 : 0.5,
                                }}
                            />
                        </Button>
                        
                    </div>
                </div>

                {/* Body (2 columns with a vertical divider) */}
                <Box sx={{ display: 'flex', gap: 2,}}>
                    <Box sx={{ flex: 1, paddingRight:"16px" }}>
                        <Typography className="group-title">LEAD CURRENT STATUS</Typography>

                        <div className="kv">
                            <span className="k">Disposition</span>
                            <span className="v">{`${leadStatus?.disposition} - ${leadStatus?.sub_disposition}` || '--'}</span>
                        </div>

                        <div className="kv">
                            <span className="k">Lead Step</span>
                            <span className="v">{nv(leadStatus?.lead_step)}</span>
                        </div>

                        <div className="kv">
                            <span className="k">{businessType === 'B2C' ? 'Payment Link Status' : 'Bitly Link Status'}</span>
                            <span className="v">
                                {leadStatus?.latest_click_at ? `Clicked on ${leadStatus.latest_click_at}` : "Not Clicked"}
                            </span>
                        </div>

                        <div className="kv">
                            <span className="k">Total Link Clicks</span>
                            <span className="v">{nv(leadStatus?.total_clicks)}</span>
                        </div>
                    </Box>

                    <Divider orientation="vertical" flexItem className="v-divider" />

                    <Box sx={{ flex: 1 }}>
                        <Typography className="group-title">ADVISOR CALL HISTORY</Typography>

                        <div className="kv">
                            <span className="k">Total Attempts</span>
                            <span className="v">{nv(callHistory?.total_attempts)}</span>
                        </div>

                        <div className="kv">
                            <span className="k">Connection Rate</span>
                            <span className="v">{nv(callHistory?.connection_rate)}{callHistory?.connection_rate ? "%" : ""}</span>
                        </div>

                        <div className="kv">
                            <span className="k">Last Call Date/Time</span>
                            <span className="v">{nv(callHistory?.latest_call_details?.last_call_datetime)}</span>
                        </div>

                        <div className="kv">
                            <span className="k">Last Call Duration</span>
                            <span className="v">{`${nv(callHistory?.latest_call_details?.last_call_duration)} sec`}</span>
                        </div>

                        <div className="kv">
                            <span className="k">Last Call Status</span>
                            <span className="v">{nv(callHistory?.latest_call_details?.last_call_status)}</span>
                        </div>
                    </Box>
                </Box>
            </Paper>
            <BotCapturedDetailsModal
                open={botCapturedDetailsOpen}
                onClose={() => setBotCapturedDetailsOpen(false)}
                data={botDetails ?? undefined}
            />
        </div>
    );
};

export default LeadDetails;
