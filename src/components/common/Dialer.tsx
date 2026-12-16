import React, { useEffect, useState } from "react";
import { Link } from "@mui/material";
import expandIcon from '../../images/expandIconWhite.svg';
import '../../css/components/dialer.css';
import usePartnerContact from "../../hooks/usePartnerContact";
import PartnerDispositionModal from "../partner-details/PartnerDispositionModal";
import { fetchLocalStorage } from "../../utils";
// import CustomerDispositionModal from "../customer-details-b2b/CustomerDispositionModal";
import MarkDispositionModal from "../customer-details-b2b/MarkDispositionModal";
import useCustomerContact from "../../hooks/useCustomerContact";
import { useDispatch } from "react-redux";
import { setSelectedLeadData as setSelectedLeadDataB2B } from "../../features/customer/customerB2BSlice";
import { setSelectedLeadData as setSelectedLeadDataB2C } from "../../features/customer/customerB2CSlice";
import { useNavigate } from "react-router-dom";

const dialerUrl = import.meta.env.VITE_ELISION_DIALER_URL || "";
function Dialer() {
    interface DealerData {
        dealer_id: string;
        gcd_code: string;
        lead_status: number;
        message: string;
    }
      
      interface DealerResponse {
        data: {
            statusCode: number;
            data: DealerData;
        };
        statusCode: number;
    }
    const [openDialer, setOpenDialer] = useState(false);
    const [eventData, setEventData] = useState<any>({});

    const [validLeadOrDealer, setValidLeadOrDealer] = useState<DealerResponse | any | null>(null);
    const [openPartnerDisposition, setOpenPartnerDisposition] = useState(false);
    const [openCustomerDisposition, setOpenCustomerDisposition] = useState(false);
    const [renewalCallData, setRenewalCallData] = useState<any>({});
    const [leadAgentAssignmentReponse, setLeadAgentAssignmentReponse] = useState<any>(null);
    const [loggedInUserData] = useState<any>(
        fetchLocalStorage('user', {})
    );


    const {dealerExists} = usePartnerContact();

    const {
        leadExists,
        leadAssign
    } = useCustomerContact();

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleDialerToggle = () => {
        setOpenDialer((prev) => !prev);
    };

    const fetchDialerUrl = () => {
        return dialerUrl;
    };

    const handleMessage = async(event: any) => {
        const dialerEventData = (event && event.data) ? event.data : null;
        console.log('dialer event data ---------------->', dialerEventData);
        if (dialerEventData?.status && dialerEventData?.statusCode === "200") {
            if (dialerEventData && dialerEventData?.data?.lead_id) {
                setEventData(dialerEventData);
                const leadOrDealerId = typeof dialerEventData.data.lead_id === "string" ? Number(dialerEventData.data.lead_id) : dialerEventData.data.lead_id;

                const isPartnerPage = localStorage.getItem('isPartnerPage') || "false";
                const isC2C = localStorage.getItem('isC2C') || "false";
                
                if(isPartnerPage === "true" && isC2C==="true"){
                    const response = await dealerExists(leadOrDealerId);
                    setValidLeadOrDealer(response);
                } else {
                    const response = await leadExists(leadOrDealerId);
                    setValidLeadOrDealer(response);
                }
            }
        }
    };

    useEffect(() => {
        // Add event listener for receiving messages from the iframe
        window.addEventListener('message', handleMessage);

        // Clean up the event listener when the component unmounts
        return () => {
            window.removeEventListener('message', handleMessage);
        };
    }, []);

    useEffect(() => {

        console.log("------------Dialer logs: checkValidLeadReponse:",validLeadOrDealer);
        if (!validLeadOrDealer) {
            return;
        }

        const handleLeadAssignment = async (leadId: number) => {
            try {
                const leadAssigndata = {
                    leadId: leadId,
                    empCode: loggedInUserData?.empCode || "",
                };
                const leadAgentAssignmentReponse = await leadAssign(leadAssigndata);
                console.log("------------Dialer logs: checkValidLeadReponse leadAgentAssignmentReponse:", leadAgentAssignmentReponse);
                
                // Only proceed if lead assignment was successful
                if (!leadAgentAssignmentReponse || leadAgentAssignmentReponse?.data?.status === false) {
                    console.error("Lead assignment failed:", leadAgentAssignmentReponse);
                    return; // Exit early if assignment failed
                }
                
                setLeadAgentAssignmentReponse(leadAgentAssignmentReponse);
                
                // Determine if it's B2C or B2B from API response
                const businessType = leadAgentAssignmentReponse?.data?.business_type;
                console.log("businessType ---------------->", businessType);
                const isB2C = businessType === "B2C" || businessType === "b2c";
                console.log("isB2C ---------------->", isB2C);
                
                if (isB2C) {
                    dispatch(setSelectedLeadDataB2C({ lead_id: leadId }));
                } else {
                    dispatch(setSelectedLeadDataB2B({ lead_id: leadId }));
                }
            } catch (error) {
                console.error("Error in handleLeadAssignment:", error);
                // Don't set state or dispatch if assignment fails
            }
        };

        if (validLeadOrDealer?.statusCode && validLeadOrDealer?.data?.data) {
            /* Event Handler for Lead Agent Assignment and Lead Details Navigation on call Connect */
            console.log(`------------Dialer logs: checkValidLeadReponse EventData for leadId:${eventData?.data?.lead_id}:`,eventData);

            // if (eventData?.action === "CallConnected") {}

            if (eventData?.action === "CallDisConnected") {
                console.log(`------------Dialer logs: checkValidLeadReponse Dialer Disconnected for leadId:${eventData.data.lead_id}:`,eventData);
                const lead_id = typeof eventData.data.lead_id === "string" ? parseInt(eventData.data.lead_id) : eventData.data.lead_id;
                const callData = {
                    lead_id: lead_id,
                    agent_id: loggedInUserData.empCode ? loggedInUserData?.empCode : "",
                    call_type: eventData.data?.call_type ? eventData.data.call_type : "",
                    call_event_type: eventData.data?.event_type ? eventData.data.event_type : "",
                    call_connected_status: 1
                }

                const isPartnerPage = localStorage.getItem('isPartnerPage') || "false";

                if(isPartnerPage === "true"){
                    setOpenPartnerDisposition(true);
                } else {
                    setOpenCustomerDisposition(true);
                }

                setRenewalCallData(callData);
                localStorage.setItem('isC2C', 'false');
                localStorage.setItem('clickToCallInProgress', 'false');
            }

            if (eventData?.action === "CallConnected") {
                console.log("1");
                const leadId = typeof eventData.data.lead_id === "string" ? parseInt(eventData.data.lead_id) : eventData.data.lead_id;
                const isC2C = localStorage.getItem('isC2C') || "false";
                console.log("isC2C ---------------->", isC2C);
                if (isC2C === "false") {
                    console.log("2");
                    handleLeadAssignment(leadId);
                }
            }
        } else {
            console.log("------------Dialer logs: checkValidLeadReponse else condition:",validLeadOrDealer);
        }
    }, [validLeadOrDealer]);

    // handling the lead agent assignment API response
    useEffect(() => {
        const isC2C = localStorage.getItem('isC2C') || "false";
        console.log('leadAgentAssignmentReponse useEffect ---------------->', leadAgentAssignmentReponse);
        if (isC2C==="false" && leadAgentAssignmentReponse?.statusCode === 200 && leadAgentAssignmentReponse?.data?.lead_id) {
            setOpenDialer(true);
            console.log('dialer -> routing to lead_id ---------------->', leadAgentAssignmentReponse.data.lead_id);
            if(leadAgentAssignmentReponse?.data?.lead_id){
                // Determine if it's B2C or B2B from API response, fallback to localStorage
                const businessType = leadAgentAssignmentReponse?.data?.business_type;
                const isB2C = businessType === "B2C" || businessType === "b2c";
                const route = isB2C ? "/customer-details-b2c" : "/customer-details-b2b";
                navigate(route, {
                    state: { leadId: leadAgentAssignmentReponse.data.lead_id }
                });
            }
        }
    }, [leadAgentAssignmentReponse]);

    const isCustomerB2CPage = localStorage.getItem('isCustomerB2CPage') === "true";

    return (
        <>
        <React.Fragment>
            <div className="dialerSection">
                <div className="dialerHeader">
                <h4>Dialer</h4>
                <Link href="javascript:void(0)" component="a" onClick={handleDialerToggle}>
                    <img src={expandIcon}/>
                </Link>
                </div>

                <div className={openDialer ? "d-block" : "d-none"}>
                <iframe
                    id="kookoo_frame"
                    sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-modals allow-downloads"
                    allow="geolocation; microphone; display-capture"
                    src={fetchDialerUrl()}
                    width="100%"
                    height="407px"
                ></iframe>
                </div>
            </div>
        </React.Fragment>
        <PartnerDispositionModal
            open={openPartnerDisposition}
            onClose={() => setOpenPartnerDisposition(false)}
            renewalCallData={renewalCallData}
            dialerCall = {true}
        />
            {/* {isCustomerB2CPage ? ( */}
            <MarkDispositionModal
                open={openCustomerDisposition}
                onClose={() => setOpenCustomerDisposition(false)}
                leadId={renewalCallData?.lead_id?.toString() ?? ""}
                employeeCode={loggedInUserData?.empCode ?? ""}
                businessType={isCustomerB2CPage ? "B2C" : "B2B"}
                getLeadActivityDetails={() => {
                    if (renewalCallData?.lead_id != null) {
                        dispatch(setSelectedLeadDataB2C({ lead_id: renewalCallData.lead_id }));
                    }
                }}
            />
            {/* ) : (
            <CustomerDispositionModal
                open={openCustomerDisposition}
                onClose={() => setOpenCustomerDisposition(false)}
                renewalCallData={renewalCallData}
                dialerCall={true}
                getLeadActivityDetails={() => {
                    const leadId = renewalCallData?.lead_id?.toString() || "";
                    if (leadId) dispatch(setSelectedLeadDataB2B({ lead_id: leadId }));
                }}
            />
        )} */}

        </>
    );
}

export default Dialer;
