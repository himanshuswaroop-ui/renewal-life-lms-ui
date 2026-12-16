import React, { useState, useEffect, useRef } from 'react';
import {
    Typography,
    Paper,
    IconButton
} from '@mui/material';
import LeadDetails from "../components/customer-details-b2b/LeadDetailsModal";
import PolicyDetails from "../components/customer-details-b2b/PolicyDetailsModal";
import ToolsPanel from '../components/customer-details-b2b/ToolsPanel';
import LeadActivityPanel from '../components/customer-details-b2b/LeadActivityPanel';
import MarkDispositionModal from '../components/customer-details-b2b/MarkDispositionModal';
import { ChevronRight } from '@mui/icons-material';
import { useCustomerDetailsB2B } from '../hooks/useCustomerDetailsB2B';
import { fetchLocalStorage, setNavigatingToCustomerDetails } from '../utils';
import type { CustomerDetailsHeader, SnackBarData } from '../types/customerDetails';
import { USER_ROLE_NAME_MAPPING } from '../constants/appConfig';
import FollowUpSection from '../components/customer-listing/FollowUpSection';
import { useAppSelector } from '../app/hooks';
import { setSelectedLeadData, setCaseStage } from '../features/customer/customerB2BSlice';
import { useDispatch } from 'react-redux';
import refreshIcon from '../images/refresh.png';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PartnerBreadcrumb } from '../components/customer-call/CustomerCallControls';

const CustomerDetailsB2B: React.FC = () => {
    // Set localStorage flags for persistence across page refreshes
    localStorage.setItem("isCustomerB2BPage", "true");
    localStorage.setItem("isCustomerB2CPage", "false");
    localStorage.setItem("isPartnerPage", "false");
    // Only set isC2C once on mount to avoid flipping during rerenders
    useEffect(() => {
        localStorage.setItem("isC2C", "false");
        localStorage.setItem('clickToCallInProgress', 'false');
    }, []);

    // Get logged in user data
    const [loggedInUserData] = useState<any>(fetchLocalStorage("user", {}));

    // Redux state - get selected lead data like PartnerDetails does
    const { selectedLeadData } = useAppSelector((state) => state.customerB2B);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    // Opened from the partner page "Call customer" button (/customer-details-b2b?from=partner):
    // show "Partner: <GCD> > <lead id>" breadcrumb and the clickable partner pill. Otherwise unchanged.
    const [searchParams] = useSearchParams();
    const isFromPartner = searchParams.get('from') === 'partner';
    const { selectedPartner } = useAppSelector((state) => state.partner);
    const goToPartnerPage = () => navigate('/partner-details');

    // Use the custom hook for API calls
    const {
        caseDetails,
        callDetails,
        policyDetails,
        leadActivityDetailsData,
        // customerEmail,
        bitlyUrl,
        pypDocUrl,
        renewalDocUrl,
        renewalDocUrlLink,
        fetchCaseDetails,
        fetchCallDetails,
        fetchPolicyDetails,
        getLeadActivityDetails,
        getBitlyPypDocUrl,
        sendCustomerDirectCommunication,
        fetchBotDetails,
        botDetails,
    } = useCustomerDetailsB2B();

    // Local state - only for UI state, not data
    const [viewActivityRegistrationNumber, setViewActivityRegistrationNumber] = useState<string>("");
    const [activityLead, setActivityLead] = useState<string>("");
    const [openPartnerDisposition, setOpenPartnerDisposition] = useState<boolean>(false);
    const [snackBarData, setSnackBarData] = useState<SnackBarData>({
        showSnackbar: false,
        message: '',
        value: '',
    });
    const snackbarTimeoutRef = useRef<number | null>(null);
    const [followUpRefreshTrigger, setFollowUpRefreshTrigger] = useState<number>(0);

    // Get data from selectedLeadData (Redux state) instead of localStorage
    const leadId = selectedLeadData?.lead_id || "";
    // const policyNumber = selectedLeadData?.policy_number || ""; // Using policy_number as registration number
    // const customerName = selectedLeadData?.proposer_name || "";
    // const leadStatus = selectedLeadData?.status_name || "";
    // const lmwMongoId = selectedLeadData?.request_id || ""; // This field is not available in LeadData interface, need to add lmw mongo id here
    // const prevRequestId = selectedLeadData?.request_id || "";

    // Derived values
    const employeeCode = loggedInUserData?.empCode || "";
    const agentName = `${loggedInUserData?.firstName || ""} ${loggedInUserData?.lastName || ""}`.trim();
    const roleName = loggedInUserData?.roleName || "";
    const isCurrRenewalAdvisor = roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR.toLowerCase() || roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER.toLowerCase() || roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER_B2B.toLowerCase();
    const loggedInUserId = loggedInUserData?.userId || "";

    // Helper function to show snackbar with auto-dismiss
    const showSnackbar = (message: string, value: 'success' | 'error') => {
        // Clear any existing timeout
        if (snackbarTimeoutRef.current) {
            clearTimeout(snackbarTimeoutRef.current);
        }

        setSnackBarData({
            showSnackbar: true,
            message,
            value
        });

        // Auto-dismiss after 3 seconds
        snackbarTimeoutRef.current = setTimeout(() => {
            setSnackBarData(prev => ({ ...prev, showSnackbar: false }));
        }, 3000);
    };

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (snackbarTimeoutRef.current) {
                clearTimeout(snackbarTimeoutRef.current);
            }
        };
    }, []);

    // Effects
    useEffect(() => {
        if (leadId) {
            handleFetchCaseDetails();
        }
    }, [leadId]);

    // Fetch bot captured details for B2B customer details page.
    useEffect(() => {
        if (leadId) {
            fetchBotDetails(leadId.toString());
        }
    }, [leadId, fetchBotDetails]);

    // Store lead stage in Redux for disposition modal (used when modal opens from Dialer)
    useEffect(() => {
        dispatch(setCaseStage(caseDetails?.stage ?? 0));
    }, [caseDetails?.stage, dispatch]);

    // Fetch related data when case details change
    useEffect(() => {
        if (caseDetails) {

            fetchCallDetails(leadId.toString());
            handleGetLeadActivityDetails(leadId.toString(), caseDetails?.policy_no.toString());
            // Only fetch policy details if prev_request_id exists and is valid
            if (caseDetails.prev_request_id) {
                fetchPolicyDetails(caseDetails.prev_request_id);
            }
            if (caseDetails.visit_id) {
                handleGetBitlyPypDocUrl(caseDetails.visit_id.toString());
            }

        }
    }, [caseDetails]);

    // Call getBitlyPypDocUrl on page load
    // useEffect(() => {
    //     if (leadId) {
    //         handleGetBitlyPypDocUrl();
    //     }
    // }, [leadId]);

    // Handler functions
    const handleFetchCaseDetails = async (): Promise<void> => {
        try {
            await fetchCaseDetails(leadId.toString());
        } catch (err) {
            console.error('Failed to fetch case details:', err);
        }
    };

    // Refresh all page data without reloading the page
    const handleRefreshAll = async (): Promise<void> => {
        try {
            // Always re-fetch case details first
            await fetchCaseDetails(leadId.toString());

            // Use currently available identifiers to re-trigger dependent data
            if (leadId) {
                fetchCallDetails(leadId.toString());
            }

            if (caseDetails?.policy_no) {
                handleGetLeadActivityDetails(leadId.toString(), caseDetails.policy_no.toString());
            }

            if (caseDetails?.prev_request_id) {
                fetchPolicyDetails(caseDetails.prev_request_id);
            }

            if (caseDetails?.visit_id) {
                handleGetBitlyPypDocUrl(caseDetails.visit_id.toString());
            }

            // If current user is Advisor, refresh Follow Ups
            if (isCurrRenewalAdvisor && loggedInUserId) {
                // Trigger FollowUpSection to refresh by incrementing the trigger
                // FollowUpSection will handle the API call with its own hook instance
                setFollowUpRefreshTrigger(prev => prev + 1);
            }
        } catch (err) {
            console.error('Failed to refresh data:', err);
        }
    };

    const handleGetLeadActivityDetails = async (updatedLeadId: string, updatedRegistrationNumber: string): Promise<void> => {
        try {
            await getLeadActivityDetails(updatedLeadId, updatedRegistrationNumber);
            setViewActivityRegistrationNumber(updatedRegistrationNumber);
            setActivityLead(updatedLeadId);
        } catch (err) {
            console.error('Failed to get lead activity details', err);
        }
    };

    const handleMarkDisposition = (): void => {
        setOpenPartnerDisposition(true);
    };

    const handleGetBitlyPypDocUrl = async (lmwMongoId: string): Promise<void> => {
        try {
            await getBitlyPypDocUrl(lmwMongoId.toString());
        } catch (err) {
            console.error('Failed to get Bitly PYP Doc URL:', err);
        }
    };

    const selectLead = (lead: any) => {
        dispatch(setSelectedLeadData(lead));
    };

    // Create header object
    const header: CustomerDetailsHeader = { 
        name: caseDetails?.customer_name?.toString() || "", 
        policyNumber: caseDetails?.policy_no?.toString() || "", 
        policyStatus: caseDetails?.status?.toString() || ""
    };

    const leftSectionRef = useRef<HTMLDivElement>(null);
    const rightSectionRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
    const updateRightSectionHeight = () => {
        if (leftSectionRef.current && rightSectionRef.current) {
        rightSectionRef.current.style.height = `${leftSectionRef.current.offsetHeight}px`;
        }
    };

    updateRightSectionHeight();

    const observer = new ResizeObserver(updateRightSectionHeight);
    if (leftSectionRef.current) observer.observe(leftSectionRef.current);
    window.addEventListener("resize", updateRightSectionHeight);

    return () => {
        if (leftSectionRef.current) observer.unobserve(leftSectionRef.current);
        window.removeEventListener("resize", updateRightSectionHeight);
    };
    }, [caseDetails, policyDetails, leadActivityDetailsData]);


    return (
        <>
            {/* Fixed Follow Up Section */}
            {isCurrRenewalAdvisor && (
                <FollowUpSection
                    onLeadSelect={selectLead}
                    refreshTrigger={followUpRefreshTrigger}
                />
            )}
            
            {/* Listing Section */}
            <div className={`listing-header ${isCurrRenewalAdvisor ? "mrg-145" : ""}`}>
                <Paper sx={{ p: 2, boxShadow: 'unset' }}>
                    <Typography sx={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#333846', fontSize: '11px', fontWeight: '500' }}>
                        {isFromPartner ? (
                            <PartnerBreadcrumb
                                partnerLabel={caseDetails?.dealer_gcd_code || selectedPartner?.gcd_code || 'Partner'}
                                onPartnerClick={goToPartnerPage}
                                current={`${leadId}`}
                            />
                        ) : (<>
                        <Typography 
                            component="span" 
                            onClick={() => {
                                setNavigatingToCustomerDetails();
                                // Keep the partner filter if the listing was opened from partner details
                                const partnerDealerId = sessionStorage.getItem('customerListingB2BDealerId');
                                const partnerQuery = sessionStorage.getItem('customerListingB2BPartnerQuery') || `dealer_id=${partnerDealerId}`;
                                navigate(partnerDealerId ? `/customer-listing-b2b?${partnerQuery}` : '/customer-listing-b2b');
                            }}
                            sx={{ 
                                color: '#333846', 
                                fontSize: '13px', 
                                fontWeight: '500',
                                cursor: 'pointer',
                                textDecoration: 'underline'
                            }}
                        >
                            Listing
                        </Typography>
                        <ChevronRight fontSize='small' />
                        </>)}
                        <Typography component="span" sx={{ color: '#333846', fontSize: '11px', fontWeight: '500', display: 'inline-flex', alignItems: 'center', gap: '6px' }}> {isFromPartner ? '' : `${leadId}`}
                            {/* Refresh button shown on Policy Details page breadcrumb after Lead ID */}
                            <IconButton
                                size="small"
                                aria-label="Refresh data"
                                onClick={handleRefreshAll}
                                sx={{ 
                                    p: 0.5, 
                                    m: 0, 
                                    ml: '2px', 
                                    lineHeight: 1, 
                                    verticalAlign: 'baseline',
                                    backgroundColor: "#E3F2FD",
                                    "&:hover": {
                                        backgroundColor: "#BBDEFB",
                                    },
                                    "&:disabled": {
                                        backgroundColor: "#E3F2FD",
                                        opacity: 0.6,
                                    },
                                }}
                            >
                                <img 
                                    src={refreshIcon} 
                                    alt="Refresh" 
                                    style={{ 
                                        width: 24, 
                                        height: 24, 
                                        display: 'block',
                                        filter: "brightness(0) saturate(100%) invert(39%) sepia(96%) saturate(2476%) hue-rotate(199deg) brightness(93%) contrast(96%)",
                                    }} 
                                />
                            </IconButton>
                        </Typography>
                    </Typography>
                </Paper>
            </div>

            {/* Main Content */}
            <div className="customer-details-container">
                {/* Left side: Lead & Policy details */}
                <div className="left-section"  ref={leftSectionRef}>
                    <LeadDetails
                        header={header}
                        leadStatus={{
                            disposition: caseDetails?.disposition?.toString(),
                            sub_disposition: caseDetails?.sub_disposition?.toString(),
                            lead_step: caseDetails?.lead_step?.toString(),
                            lead_step_url: caseDetails?.lead_step_url,
                            latest_click_at: caseDetails?.latest_click_at,
                            total_clicks: caseDetails?.total_clicks,
                            pyp_end_date: caseDetails?.pyp_end_date,
                            is_closed_lead: caseDetails?.is_closed_lead || 0,
                            dealer_name: caseDetails?.dealer_name,
                            dealer_gcd_code: caseDetails?.dealer_gcd_code,
                            voicebot_status: caseDetails?.voicebot_status,
                            voicebot_priority_status: caseDetails?.voicebot_priority_status,
                            bot_lead_callable_by: caseDetails?.bot_lead_callable_by
                        }}
                        callHistory={{
                            total_attempts: callDetails?.total_attempts,
                            connection_rate: callDetails?.connection_rate,
                            latest_call_details: callDetails?.latest_call_details
                        }}
                        employeeCode={employeeCode}
                        leadId={leadId.toString()}
                        roleName={roleName}
                        loggedInUserId={loggedInUserId}
                        onShowSnackbar={showSnackbar}
                        businessType="B2B"
                        botDetails={botDetails}
                        fromPartner={isFromPartner}
                        onPartnerClick={goToPartnerPage}
                    />
                    <PolicyDetails
                        policies={policyDetails as any}
                        leadId={leadId.toString()}
                    />
                </div>

                {/* Right side: Activity + Tools */}
                <div className="right-section"  ref={rightSectionRef}>
                    <LeadActivityPanel
                        leadActivityDetailsData={leadActivityDetailsData}
                        viewActivityRegistrationNumber={viewActivityRegistrationNumber}
                        leadId={activityLead}
                        agentName={agentName}
                        roleName={roleName}
                        employeeCode={employeeCode}
                        getLeadActivityDetails={() => handleGetLeadActivityDetails(leadId.toString(), caseDetails?.policy_no?.toString() || '')}
                    />

                    <ToolsPanel
                        openDisposition={handleMarkDisposition}
                        customerEmail={caseDetails?.customer_email?.toString() || ""}
                        lmwMongoId={(caseDetails?.visit_id?.toString() || "")}
                        prevRequestId={(caseDetails?.prev_request_id?.toString() || "")}
                        advisorUserId={parseInt(loggedInUserId || "0")}
                        leadId={leadId.toString()}
                        bitlyUrl={bitlyUrl}
                        pypDocUrl={pypDocUrl}
                        renewalDocUrl={renewalDocUrl}
                        renewalDocUrlLink={renewalDocUrlLink}
                        businessType="B2B"
                        isEmiOpted={caseDetails?.is_emi_opted}
                        portability={caseDetails?.portability}
                        userId={parseInt(loggedInUserId || "0")}
                        sendCustomerDirectCommunication={sendCustomerDirectCommunication}
                    />
                </div>
            </div>
            
            <MarkDispositionModal
                open={openPartnerDisposition}
                onClose={() => setOpenPartnerDisposition(false)}
                leadId={leadId.toString()}
                employeeCode={employeeCode}
                businessType="B2B"
                stage={caseDetails?.stage ?? undefined}
                getLeadActivityDetails={() => handleGetLeadActivityDetails(leadId.toString(), caseDetails?.policy_no?.toString() || '')}
            />

            {/* Snackbar */}
            {snackBarData.showSnackbar && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    backgroundColor: snackBarData.value === 'success' ? '#4caf50' : '#f44336',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: '4px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    zIndex: 9999,
                    display: 'flex',
                    alignItems: 'center'
                }}>
                    {snackBarData.message}
                    <button 
                        onClick={() => setSnackBarData((prev) => ({ ...prev, showSnackbar: false }))}
                        style={{ marginLeft: '12px', background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '20px' }}
                    >
                        ×
                    </button>
                </div>
            )}
        </>
    );
};

export default CustomerDetailsB2B;