// Custom Hook for Partner Details V2 - Combined hooks for header section

import { useCallback, useState } from 'react';
import partnerService from '../services/partnerService';
import type { 
    SendPartnerBaseRequest, 
    SendPartnerBaseResponse,
    PartnerCasesRequest,
    PartnerCasesResponse,
    SendPartnerBitlyRnRequest,
    SendPartnerBitlyRnResponse,
    DispositionItem,
    SubDispositionItem,
    AlternateContactDetailsResponse,
    PartnerAlternateClickToCallRequest,
    SetUnsetDefaultMobileRequest,
    SetUnsetDefaultMobileResponse,
} from '../services/partnerService';
import type { 
    ActivityRequest, 
    ActivityResponse, 
    SubmitActivityCommentRequest,
    LeadRow
} from '../types/partnerDetails';
import type {
    SendBitlyParams,
    SalesHierarchyPerson,
    SalesHierarchyResponse,
    MarkLeadDispositionRequest,
    MarkLeadDispositionResponse,
    MarkDispositionRequest,
    MarkDispositionResponse,
    UsePartnerDeatilsV2Return
} from '../types/partnerDetailsV2';

export const usePartnerDeatilsV2 = (): UsePartnerDeatilsV2Return => {
    // Partner Communication state
    const [communicationLoading, setCommunicationLoading] = useState<boolean>(false);
    const [communicationError, setCommunicationError] = useState<string | null>(null);
    
    // Partner Activity state (copied from usePartnerActivity)
    const [activityData, setActivityData] = useState<Record<string, any> | null>(null);
    const [partnerActivityData, setPartnerActivityData] = useState<Record<string, any> | null>(null);
    const [activityLoading, setActivityLoading] = useState<boolean>(false);
    const [activityError, setActivityError] = useState<string | null>(null);
    
    // Sales Hierarchy state (copied from useSalesHierarchy)
    const [salesHierarchyData, setSalesHierarchyData] = useState<SalesHierarchyPerson[]>([]);
    const [salesHierarchyLoading, setSalesHierarchyLoading] = useState<boolean>(false);
    const [salesHierarchyError, setSalesHierarchyError] = useState<string | null>(null);
    
    // Partner Cases state (copied from usePartnerCases)
    const [leadRows, setLeadRows] = useState<LeadRow[]>([]);
    const [leadTotal, setLeadTotal] = useState<number>(0);
    // "My callbacks due (N)" on the partner page (null for admin/sales)
    const [callbackDueCount, setCallbackDueCount] = useState<number | null>(null);
    const [casesLoading, setCasesLoading] = useState<boolean>(false);
    const [casesError, setCasesError] = useState<string | null>(null);

    // Partner Bitly state (copied from usePartnerBitly)
    const [bitlyLoading, setBitlyLoading] = useState<boolean>(false);
    const [bitlyError, setBitlyError] = useState<string | null>(null);

    // Disposition state (copied from usePartner)
    const [dispositions, setDispositions] = useState<DispositionItem[]>([]);
    const [dispositionsLoading, setDispositionsLoading] = useState<boolean>(false);
    const [dispositionsError, setDispositionsError] = useState<string | null>(null);
    const [subDispositions, setSubDispositions] = useState<SubDispositionItem[]>([]);
    const [subDispositionsLoading, setSubDispositionsLoading] = useState<boolean>(false);
    const [subDispositionsError, setSubDispositionsError] = useState<string | null>(null);

    // Disposition marking state (copied from usePartnerDispositions)
    const [dispositionMarkingLoading, setDispositionMarkingLoading] = useState<boolean>(false);
    const [dispositionMarkingError, setDispositionMarkingError] = useState<string | null>(null);

    /**
     * Get Whatsapp redirect URL
     */
    const getWhatsappRedirectUrl = useCallback(async (dealerId: number, userId: number) => {
        try {
            const response = await partnerService.getWhatsappRedirectUrl(dealerId, userId);
            return response;
        } catch (err) {
            console.error('WhatsApp redirect URL error:', err);
        }
    }, []);

    /**
     * Initiate Click To Call
     */
    const partnerClickToCall = useCallback(async (gcdCode: string, userId: number) => {
        try {
            const response = await partnerService.partnerClickToCall(gcdCode, userId);
            return response;
        } catch (err) {
            console.error('Partner click-to-call error:', err);
            throw err;
        }
    }, []);

    /**
     * Get Partner Case Details
     */
    const getPartnerCaseDetails = useCallback(async (dealerId: number) => {
        try {
            const response = await partnerService.getPartnerCaseDetails(dealerId);
            return response;
        } catch (err) {
            console.error('Partner Case Details error:', err);
        }
    }, []);

    /**
     * Get Partner Call Details
     */
    const getPartnerCallDetails = useCallback(async (dealerId: number) => {
        try {
            const response = await partnerService.getPartnerCallDetails(dealerId);
            return response;
        } catch (err) {
            console.error('Partner Call Details error:', err);
        }
    }, []);

    /**
     * Send Partner Base
     */
    const sendPartnerBase = useCallback(async (request: SendPartnerBaseRequest): Promise<boolean> => {
        setCommunicationLoading(true);
        setCommunicationError(null);
        try {
            const response: SendPartnerBaseResponse = await partnerService.sendPartnerBase(request);
            
            if (response.statusCode === 200) {
                return true;
            } else {
                throw new Error('Failed to send partner base');
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to send partner base';
            setCommunicationError(msg);
            console.error('Send partner base error:', err);
            return false;
        } finally {
            setCommunicationLoading(false);
        }
    }, []);

    /**
     * Send Partner RN/Bitly (copied from usePartnerBitly)
     */
    const sendBitlyForLeads = useCallback(
        async ({ dealerId, advisorEmpCode, leadIds, partnerEmail }: SendBitlyParams): Promise<SendPartnerBitlyRnResponse | null> => {
            if (!dealerId || !advisorEmpCode || !leadIds.length) {
                return null;
            }

            setBitlyLoading(true);
            setBitlyError(null);

            try {
                const request: SendPartnerBitlyRnRequest = {
                    dealer_id: dealerId,
                    advisor_emp_code: advisorEmpCode,
                    lead_id: leadIds,
                    partner_email: partnerEmail,
                };

                const response: SendPartnerBitlyRnResponse = await partnerService.sendPartnerBitlyRn(request);
                return response;
            } catch (err) {
                const msg = err instanceof Error ? err.message : 'Failed to send Bitly link(s)';
                setBitlyError(msg);
                console.error('Send Bitly error:', err);
                return null;
            } finally {
                setBitlyLoading(false);
            }
        },
        [],
    );

    /**
     * Clear Bitly error state
     */
    const clearBitlyError = useCallback(() => {
        setBitlyError(null);
    }, []);

    /**
     * Click-to-call for partner alternate number
     */
    const partnerAlternateClickToCall = useCallback(async (requestBody: PartnerAlternateClickToCallRequest): Promise<{ statusCode?: number; data?: any }> => {
        try {
            const response = await partnerService.partnerAlternateClickToCall(requestBody);
            return response;
        } catch (err) {
            console.error('Partner alternate click-to-call error:', err);
            throw err;
        }
    }, []);

    /**
     * Fetch alternate contact details
     */
    const getAlternateContactDetails = useCallback(async (dealerId: number): Promise<AlternateContactDetailsResponse | undefined> => {
        try {
            const response = await partnerService.getAlternateContactDetails(dealerId);
            return response;
        } catch (err) {
            console.error('Alternate contact details error:', err);
        }
    }, []);

    /**
     * Set/unset default alternate mobile
     */
    const setUnsetDefaultMobile = useCallback(async (request: SetUnsetDefaultMobileRequest): Promise<SetUnsetDefaultMobileResponse> => {
        try {
            const response = await partnerService.setUnsetDefaultMobile(request);
            return response;
        } catch (err) {
            console.error('Set/unset default mobile error:', err);
            throw err;
        }
    }, []);

    /**
     * Clear communication error state
     */
    const clearCommunicationError = useCallback(() => {
        setCommunicationError(null);
    }, []);

    /**
     * Fetch Activity Data (copied from usePartnerActivity)
     */
    const fetchActivityData = useCallback(async (request: ActivityRequest) => {
        setActivityLoading(true);
        setActivityError(null);
        try {
            const response: ActivityResponse = await partnerService.getActivity(request);
            if (!request.lead_id) {
                setPartnerActivityData(response.data.data);
            } else {
                setActivityData(response.data.data);
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to fetch activity data';
            setActivityError(msg);
            console.error('Partner activity error:', err);
        } finally {
            setActivityLoading(false);
        }
    }, []);

    /**
     * Clear Activity Data (copied from usePartnerActivity)
     */
    const clearActivity = useCallback(() => {
        setActivityData(null);
        setPartnerActivityData(null);
        setActivityError(null);
    }, []);

    /**
     * Submit Activity Comment (copied from usePartnerActivity)
     */
    const submitActivityComment = useCallback(async (requestBody: SubmitActivityCommentRequest) => {
        try {
            const response = await partnerService.submitActivityComment(requestBody);
            return response;
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to submit activity comment';
            setActivityError(msg);
            console.error('Submit activity comment error:', err);
            throw err;
        }
    }, []);

    /**
     * Fetch Sales Hierarchy Data (copied from useSalesHierarchy)
     */
    const fetchSalesHierarchyData = useCallback(async (gcdCode: string): Promise<SalesHierarchyResponse> => {
        setSalesHierarchyLoading(true);
        setSalesHierarchyError(null);

        try {
            const response = await partnerService.getSalesHierarchy(gcdCode);
            
            // Update local state with the fetched data
            if (response?.statusCode === 200 && response?.data?.data) {
                setSalesHierarchyData(response.data.data);
            }
            
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch sales hierarchy';
            setSalesHierarchyError(errorMessage);
            console.error('Get sales hierarchy error:', err);
            throw err;
        } finally {
            setSalesHierarchyLoading(false);
        }
    }, []);

    /**
     * Fetch Partner Cases (copied from usePartnerCases)
     */
    const fetchPartnerCases = useCallback(async (request: PartnerCasesRequest, options?: { append?: boolean }) => {
        setCasesLoading(true);
        setCasesError(null);
        try {
            const resp: PartnerCasesResponse = await partnerService.getPartnerCases(request);
            const mapped: LeadRow[] = (resp?.data?.data || []).map((item: any) => ({
                request_id: item.request_id,
                lead_id: item.lead_id,
                customer_name: item.customer_name,
                policy_no: item.policy_no,
                expiry_date: item.expiry_date,
                insurer_name: item.insurer_name,
                insurer_logo: item.insurer_logo,
                policy_type: item.policy_type,
                plan_name: item.plan_name,
                lead_step_url: item.lead_step_url,
                sum_assured: item.sum_assured,
                tenure: item.tenure,
                pre_premium: item.pre_premium,
                previous_premium: item.pre_premium,
                lead_step_name: item.lead_step_name,
                dialer_status: item.dialer_status,
                dialer_sub_status: item.dialer_sub_status,
                disposition: item.disposition,
                visit_id: item.visit_id,
                policy_status: item.policy_status,
                grace_text: item.grace_text,
                assign_to: item.assign_to,
                assigned_to_name: item.assigned_to_name,
                voicebot_status: item.voicebot_status,
                push_to_dialer: item.push_to_dialer,
                customer_call: item.customer_call,
            }));
            if (options?.append) {
                setLeadRows((prev) => [...prev, ...mapped]);
            } else {
                setLeadRows(mapped);
            }
            setLeadTotal(resp?.data?.total || 0);
            setCallbackDueCount(resp?.data?.callback_due_count ?? null);
            return true;
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to fetch partner cases';
            setCasesError(msg);
            console.error('Partner cases error:', err);
            if (!options?.append) {
                setLeadRows([]);
                setLeadTotal(0);
            }
            return false;
        } finally {
            setCasesLoading(false);
        }
    }, []);

    /**
     * Clear Partner Cases
     */
    const clearPartnerCases = useCallback(() => {
        setLeadRows([]);
        setLeadTotal(0);
        setCasesError(null);
    }, []);

    /**
     * Get disposition list (copied from usePartner)
     */
    const getDispositionList = useCallback(async (dispositionType: string) => {
        setDispositionsLoading(true);
        setDispositionsError(null);

        try {
            const dispositionData = await partnerService.getDispositionList(dispositionType);
            setDispositions(dispositionData);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch disposition list';
            setDispositionsError(errorMessage);
            console.error('Disposition list error:', err);
        } finally {
            setDispositionsLoading(false);
        }
    }, []);

    /**
     * Get sub-disposition list based on selected disposition (copied from usePartner)
     */
    const getSubDispositionList = useCallback(async (dialerId: number, dialerStatusId: number) => {
        setSubDispositionsLoading(true);
        setSubDispositionsError(null);

        try {
            const subDispositionData = await partnerService.getSubDispositionList(dialerId, dialerStatusId);
            setSubDispositions(subDispositionData);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch sub-disposition list';
            setSubDispositionsError(errorMessage);
            console.error('Sub-disposition list error:', err);
        } finally {
            setSubDispositionsLoading(false);
        }
    }, []);

    /**
     * Mark lead disposition (copied from usePartnerDispositions)
     */
    const markLeadDisposition = useCallback(async (request: MarkLeadDispositionRequest): Promise<MarkLeadDispositionResponse> => {
        setDispositionMarkingLoading(true);
        setDispositionMarkingError(null);

        try {
            const response = await partnerService.markLeadDisposition(request);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to mark lead disposition';
            setDispositionMarkingError(errorMessage);
            console.error('Mark lead disposition error:', err);
            throw err;
        } finally {
            setDispositionMarkingLoading(false);
        }
    }, []);

    /**
     * Mark disposition (copied from usePartnerDispositions)
     */
    const markDisposition = useCallback(async (request: MarkDispositionRequest): Promise<MarkDispositionResponse> => {
        setDispositionMarkingLoading(true);
        setDispositionMarkingError(null);
        
        try {
            const response = await partnerService.markDisposition(request);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to mark disposition';
            setDispositionMarkingError(errorMessage);
            throw err;
        } finally {
            setDispositionMarkingLoading(false);
        }
    }, []);

    /**
     * Clear disposition marking error state
     */
    const clearDispositionMarkingError = useCallback(() => {
        setDispositionMarkingError(null);
    }, []);

    return {
        // Partner Contact
        getWhatsappRedirectUrl,
        partnerClickToCall,
        
        // Partner Performance
        getPartnerCaseDetails,
        getPartnerCallDetails,
        
        // Partner Communication
        sendPartnerBase,
        communicationLoading,
        communicationError,
        clearCommunicationError,
        bitlyLoading,
        bitlyError,
        sendBitlyForLeads,
        clearBitlyError,
        partnerAlternateClickToCall,
        getAlternateContactDetails,
        setUnsetDefaultMobile,
        
        // Partner Activity
        activityData,
        partnerActivityData,
        activityLoading,
        activityError,
        fetchActivityData,
        clearActivity,
        submitActivityComment,
        
        // Sales Hierarchy
        salesHierarchyData,
        salesHierarchyLoading,
        salesHierarchyError,
        fetchSalesHierarchyData,
        
        // Partner Cases
        leadRows,
        leadTotal,
        callbackDueCount,
        casesLoading,
        casesError,
        fetchPartnerCases,
        clearPartnerCases,
        
        // Dispositions
        dispositions,
        dispositionsLoading,
        dispositionsError,
        subDispositions,
        subDispositionsLoading,
        subDispositionsError,
        getDispositionList,
        getSubDispositionList,
        markLeadDisposition,
        markDisposition,
        dispositionMarkingLoading,
        dispositionMarkingError,
        clearDispositionMarkingError,
    };
};

export default usePartnerDeatilsV2;
