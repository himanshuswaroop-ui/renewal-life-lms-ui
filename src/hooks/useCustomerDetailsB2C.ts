// Custom Hook for Customer Details B2C Management

import { useState, useCallback } from 'react';
import customerService from '../services/customerService';
import partnerService from '../services/partnerService';
import type {
    CaseDetails,
    CallDetails,
    LifePolicyDetails,
    UseCustomerDetailsB2BReturn,
    FetchCaseDetailsRequest,
    FetchCallDetailsRequest,
    FetchPolicyDetailsRequest,
    FetchWhatsAppUrlRequest,
    AgentManualDialActionRequest,
    AgentManualDialActionResponse
} from '../types/customerDetails';
import type { ActivityRequest, ActivityRecord, SubmitActivityCommentRequest, SubmitActivityCommentResponse } from '../types/partnerDetails';

export const useCustomerDetailsB2C = (): UseCustomerDetailsB2BReturn => {
    // State
    const [caseDetails, setCaseDetails] = useState<CaseDetails | null>(null);
    const [callDetails, setCallDetails] = useState<CallDetails | null>(null);
    const [policyDetails, setPolicyDetails] = useState<LifePolicyDetails | null>(null);
    const [leadActivityDetailsData, setLeadActivityDetailsData] = useState<Record<string, ActivityRecord[]>>({});
    const [bitlyUrl, setBitlyUrl] = useState<string>("");
    const [pypDocUrl, setPypDocUrl] = useState<string>("");
    const [renewalDocUrl, setRenewalDocUrl] = useState<number>(0);
    const [renewalDocUrlLink, setRenewalDocUrlLink] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Disposition state
    const [dispositions, setDispositions] = useState<any[]>([]);
    const [subDispositions, setSubDispositions] = useState<any[]>([]);

    // Booked slots state (for Mark Disposition Pick Hour – fetch-booked-slots API)
    const [bookedSlotsEvents, setBookedSlotsEvents] = useState<Array<{ startTime: string; endTime: string }>>([]);
    const [loadingBookedSlots, setLoadingBookedSlots] = useState(false);
    const [bookedSlotsError, setBookedSlotsError] = useState(false);

    // Bot captured details (for B2C customer details page only)
    const [botDetails, setBotDetails] = useState<{
        callAttempts?: number;
        connectionRate?: number;
        firstCallDateTime?: string;
        lastCallDateTime?: string;
        totalCallDuration?: number;
        comprehensiveSummary?: string;
    } | null>(null);

    /**
     * Fetch case details
     */
    const fetchCaseDetails = useCallback(async (leadId: string) => {
        setLoading(true);
        setError(null);
        // Reset policy details when fetching new case details to prevent showing stale data
        setPolicyDetails(null);

        try {
            const requestData: FetchCaseDetailsRequest = {
                leadId,
                business_type: "B2C"
            };

            const response = await customerService.fetchCaseDetails(requestData);
            setCaseDetails(response.data);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch case details';
            setError(errorMessage);
            console.error('Case details fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Fetch call details
     */
    const fetchCallDetails = useCallback(async (leadId: string) => {
        setLoading(true);
        setError(null);

        try {
            const requestData: FetchCallDetailsRequest = {
                leadId,
                business_type: "B2C"
            };

            const response = await customerService.fetchCallDetails(requestData);
            setCallDetails(response.data);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch call details';
            setError(errorMessage);
            console.error('Call details fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Fetch policy details
     */
    const fetchPolicyDetails = useCallback(async (itms_ticket_id: string) => {
        
        // Validate that itms_ticket_id is provided and not empty
        if (!itms_ticket_id || itms_ticket_id.trim() === '') {
            console.warn('fetchPolicyDetails called with invalid itms_ticket_id:', itms_ticket_id);
            setPolicyDetails(null);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const requestData: FetchPolicyDetailsRequest = {
                itms_ticket_id
            };

            const response = await customerService.fetchPolicyDetails(requestData);
            setPolicyDetails(response.data);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch policy details';
            setError(errorMessage);
            console.error('Policy details fetch error:', err);
            // Reset policy details on error to prevent showing stale data
            setPolicyDetails(null);
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Get lead activity details
     */
    const getLeadActivityDetails = useCallback(async (leadId: string, _registrationNumber: string) => {
        setLoading(true);
        setError(null);

        try {
            const requestData: ActivityRequest = {
                // product: "motor", // Default product type
                lead_id: Number(leadId)
            };

            // const response = await customerService.fetchActivityDetails(requestData);
            const response = await partnerService.getActivity(requestData);
            setLeadActivityDetailsData(response.data.data);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch activity details';
            setError(errorMessage);
            console.error('Activity details fetch error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Agent manual dial action
     */
    const agentManualDialAction = useCallback(async (requestData: AgentManualDialActionRequest): Promise<AgentManualDialActionResponse> => {
        setLoading(true);
        setError(null);

        try {
            const response = await customerService.agentManualDialAction(requestData);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to initiate manual dial';
            setError(errorMessage);
            console.error('Agent manual dial error:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Fetch WhatsApp URL
     */
    const fetchWhatsAppUrl = useCallback(async (requestData: FetchWhatsAppUrlRequest): Promise<string> => {
        setLoading(true);
        setError(null);

        try {
            const response = await customerService.fetchWhatsAppUrl(requestData);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch WhatsApp URL';
            setError(errorMessage);
            console.error('WhatsApp URL fetch error:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Send customer direct communication
     */
    const sendCustomerDirectCommunication = useCallback(async (requestData: {
        itms_id: number;
        lead_id: number;
        advisor_user_id: number;
        sentType: string;
        customer_email: string;
        business_type: string;
    }) => {
        setLoading(true);
        setError(null);

        try {
            const response = await customerService.sendCustomerDirectCommunication(requestData);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to send customer direct communication';
            setError(errorMessage);
            console.error('Send customer direct communication error:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Create activity comment
     */
    const createActivityComment = useCallback(async (requestData: SubmitActivityCommentRequest): Promise<SubmitActivityCommentResponse> => {
        setLoading(true);
        setError(null);

        try {
            const response = await partnerService.submitActivityComment(requestData);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to create activity comment';
            setError(errorMessage);
            console.error('Create activity comment error:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Fetch renewals disposition list
     */
    const fetchRenewalsDispositionList = useCallback(async (dispositionType: string) => {
        setLoading(true);
        setError(null);

        try {
            const response = await partnerService.getDispositionList(dispositionType);
            setDispositions(response);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch renewals disposition list';
            setError(errorMessage);
            console.error('Fetch renewals disposition list error:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Fetch renewals sub-disposition list
     */
    const fetchRenewalsSubDispositionList = useCallback(async (dialerId: number, dispositionId: number) => {
        setLoading(true);
        setError(null);

        try {
            const response = await partnerService.getSubDispositionList(dialerId, dispositionId);
            setSubDispositions(response);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch renewals sub-disposition list';
            setError(errorMessage);
            console.error('Fetch renewals sub-disposition list error:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Mark customer disposition
     */
    const markCustomerDisposition = useCallback(async (requestData: any) => {
        setLoading(true);
        setError(null);

        try {
            const response = await customerService.markCustomerDisposition(requestData);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to mark customer disposition';
            setError(errorMessage);
            console.error('Mark customer disposition error:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Get Bitly PYP Doc URL
     */
    const getBitlyPypDocUrl = useCallback(async (leadId: string) => {
        setLoading(true);
        setError(null);

        try {
            const response = await partnerService.getBitlyPypDocUrl(leadId);
            
            // Extract URLs from response
            const bitlyUrlFromResponse = response?.data?.bitlyUrl || "";
            const pypDocUrlFromResponse = response?.data?.pypDocUrl || "";
            const isRenewalDocUrlPresent = response?.data?.renewalDocUrl || 0;
            const renewalDocUrlLinkFromResponse = response?.data?.renewalDocUrlLink || "";

            setBitlyUrl(bitlyUrlFromResponse);
            setPypDocUrl(pypDocUrlFromResponse);
            setRenewalDocUrl(isRenewalDocUrlPresent);
            setRenewalDocUrlLink(renewalDocUrlLinkFromResponse);
            
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to get Bitly PYP Doc URL';
            setError(errorMessage);
            console.error('Get Bitly PYP Doc URL error:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Clear error
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    /**
     * Fetch booked slots for the given start_time (IST, 24-hour) and agent_id.
     * Used by Mark Disposition modal when user selects an hour in Pick Hour.
     */
    const fetchBookedSlots = useCallback(async (startTime: string, agentId: string) => {
        setLoadingBookedSlots(true);
        setBookedSlotsError(false);
        setBookedSlotsEvents([]);
        try {
            const response = await partnerService.fetchBookedSlots(startTime, agentId);
            const events = response?.data?.events ?? [];
            setBookedSlotsEvents(
                events.map((e: { startTime: string; endTime: string }) => ({ startTime: e.startTime, endTime: e.endTime }))
            );
        } catch (err) {
            console.error("Fetch booked slots failed:", err);
            setBookedSlotsError(true);
        } finally {
            setLoadingBookedSlots(false);
        }
    }, []);

    /**
     * Clear booked slots state (e.g. when modal closes or date/hour changes).
     */
    const clearBookedSlots = useCallback(() => {
        setBookedSlotsEvents([]);
        setBookedSlotsError(false);
    }, []);

    /**
     * Fetch bot captured details for the lead (B2C customer details page only).
     */
    const fetchBotDetails = useCallback(async (leadId: string) => {
        if (!leadId) return;
        try {
            const response = await partnerService.getBotDetails(leadId, 'B2C', 'customer');
            const raw = response?.data;
            if (raw) {
                setBotDetails({
                    callAttempts: raw.call_attempts,
                    connectionRate: raw.connection_rate,
                    firstCallDateTime: raw.first_call_date_time,
                    lastCallDateTime: raw.last_call_date_time,
                    totalCallDuration: raw.total_call_duration,
                    comprehensiveSummary: raw.comprehensive_summary,
                });
            } else {
                setBotDetails(null);
            }
        } catch (err) {
            console.error("Fetch bot details failed:", err);
            setBotDetails(null);
        }
    }, []);

    return {
        // State
        caseDetails,
        callDetails,
        policyDetails,
        leadActivityDetailsData,
        bitlyUrl,
        pypDocUrl,
        renewalDocUrl,
        renewalDocUrlLink,
        dispositions,
        subDispositions,
        loading,
        error,
        bookedSlotsEvents,
        loadingBookedSlots,
        bookedSlotsError,
        botDetails,

        // Actions
        fetchCaseDetails,
        fetchCallDetails,
        fetchPolicyDetails,
        getLeadActivityDetails,
        agentManualDialAction,
        fetchWhatsAppUrl,
        sendCustomerDirectCommunication,
        createActivityComment,
        fetchRenewalsDispositionList,
        fetchRenewalsSubDispositionList,
        markCustomerDisposition,
        getBitlyPypDocUrl,
        clearError,
        fetchBookedSlots,
        clearBookedSlots,
        fetchBotDetails
    };
};

