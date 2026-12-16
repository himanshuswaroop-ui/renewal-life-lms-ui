import type { 
    CustomerListingRequest, 
    CustomerListingResponse 
} from '../types/customerListing';

import type {
    CaseDetailsResponse,
    CallDetailsResponse,
    PolicyDetailsResponse,
    FetchCaseDetailsRequest,
    FetchCallDetailsRequest,
    FetchPolicyDetailsRequest,
    FetchWhatsAppUrlRequest,
    FetchWhatsAppUrlResponse,
    AgentManualDialActionRequest,
    AgentManualDialActionResponse
} from '../types/customerDetails';

import { post, get } from "../utils/api";
import { API_URLS } from "../constants/appConfig";

class CustomerService {
    private baseUrl = import.meta.env.VITE_RN_HEALTH_LMS_API_URL;

    /**
     * Get customer listing with filters (MOCKED - until API is moved to staging)
     */
    async getCustomerListing(requestData: CustomerListingRequest): Promise<CustomerListingResponse> {
        try {
        
            const customerListingApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.CUSTOMER_LISTING_API;
            const response = await post<CustomerListingResponse>(customerListingApiUrl, requestData);
            if (response?.statusCode === 200 && response?.data?.data) {
                return response;
            } else {
                throw new Error('Failed to fetch customer listing');
            }
        } catch (error) {
            console.error("Customer listing fetch failed:", error);
            throw error;
        }
    }

    /**
     * Fetch case details
     */
    async fetchCaseDetails(requestData: FetchCaseDetailsRequest): Promise<CaseDetailsResponse> {
        try {
            const caseDetailsApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.CUSTOMER_LEAD_DETAILS_API;

            // Build query parameters
            const params = new URLSearchParams();
            params.append('lead_id', requestData.leadId);
            if (requestData.business_type) {
                params.append('business_type', requestData.business_type);
            }

            const urlWithParams = `${caseDetailsApiUrl}?${params.toString()}`;
            const response = await get<CaseDetailsResponse>(urlWithParams);

            if (response?.statusCode === 200 && response?.data) {
                return response;
            } else {
                throw new Error('Failed to fetch case details');
            }
        } catch (error) {
            console.error("Case details fetch failed:", error);
            throw error;
        }
    }

    /**
     * Fetch call details
     */
    async fetchCallDetails(requestData: FetchCallDetailsRequest): Promise<CallDetailsResponse> {
        try {
            const callDetailsApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.CUSTOMER_CALL_DETAILS_API;

            // Build query parameters
            const params = new URLSearchParams();
            params.append('lead_id', requestData.leadId);
            if (requestData.business_type) {
                params.append('business_type', requestData.business_type);
            }

            const urlWithParams = `${callDetailsApiUrl}?${params.toString()}`;
            const response = await get<CallDetailsResponse>(urlWithParams);

            if (response?.statusCode === 200 && response?.data) {
                return response;
            } else {
                throw new Error('Failed to fetch call details');
            }
        } catch (error) {
            console.error("Call details fetch failed:", error);
            throw error;
        }
    }

    /**
     * Fetch policy details (REAL API CALL)
     */
    async fetchPolicyDetails(requestData: FetchPolicyDetailsRequest): Promise<PolicyDetailsResponse> {
        try {
            const policyDetailsApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.POLICY_DETAILS_API + `?itms_ticket_id=${requestData.itms_ticket_id}`;
            const response = await get<PolicyDetailsResponse>(policyDetailsApiUrl);
            if (response?.statusCode === 200 && response?.data) {
                return response;
            } else {
                throw new Error('Failed to fetch policy details');
            }
        } catch (error) {
            console.error("Policy details fetch failed:", error);
            throw error;
        }
    }



    /**
     * Agent manual dial action (Customer click-to-call)
     */
    async agentManualDialAction(requestData: AgentManualDialActionRequest): Promise<AgentManualDialActionResponse> {
        try {
            const clickToCallApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.CUSTOMER_CLICK_TO_CALL_API;
            const response = await post<AgentManualDialActionResponse>(clickToCallApiUrl, requestData);

            // Check if response contains error message
            const responseMessage = response?.data?.data?.message || '';
            if (responseMessage && !responseMessage.toLowerCase().includes('dialing in progress')) {
                // Reset C2C flag on failure so subsequent calls can proceed
                localStorage.setItem('isC2C', 'false');
                localStorage.setItem('clickToCallInProgress', 'false');
                throw new Error(responseMessage);
            }

            if (response?.statusCode === 200 && response?.data) {
                return response;
            } else {
                throw new Error('Failed to initiate customer click-to-call');
            }
        } catch (error) {
            console.error("Agent manual dial action failed:", error);
            // Ensure C2C is reset on any error (B2B/B2C/partner dialing flows share this flag)
            localStorage.setItem('isC2C', 'false');
            localStorage.setItem('clickToCallInProgress', 'false');
            throw error;
        }
    }

    /**
     * Fetch customer b2b WhatsApp redirect URL
     */
    async fetchWhatsAppUrl(requestData: FetchWhatsAppUrlRequest): Promise<string> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.WHATSAPP_REDIRECT_API;
            const requestBody = { 
                lead_id: requestData.lead_id, 
                user_id: requestData.user_id, 
                page_type: requestData.page_type,
                ...(requestData.business_type && { business_type: requestData.business_type })
            };
            const response = await post<FetchWhatsAppUrlResponse>(url, requestBody);
            if (response?.statusCode === 200 && response?.data?.redirectUrl) {
                return response.data.redirectUrl;
            }
            throw new Error("Failed to fetch customer b2b WhatsApp redirect URL");
        } catch (error: any) {
            console.error("Customer b2b WhatsApp redirect URL fetch failed:", error);
            // Extract displayMessage from error response if available
            const displayMessage = error?.response?.data?.error?.displayMessage || 
                                   error?.data?.error?.displayMessage ||
                                   error?.message ||
                                   "Failed to redirect to WhatsApp";
            throw new Error(displayMessage);
        }
    }


    /**
     * Send customer direct communication
     */
    async sendCustomerDirectCommunication(requestData: {
        itms_id: number;
        lead_id: number;
        advisor_user_id: number;
        sentType: string;
        customer_email: string;
        business_type: string;
    }): Promise<any> {
        try {
            const communicationApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.SEND_CUSTOMER_BITLY_AND_RN_API;
            const response = await post<any>(communicationApiUrl, requestData);
            return response;
        } catch (error: any) {
            console.error("Send customer direct communication failed:", error);
            // Extract displayMessage from error response if available
            const displayMessage = error?.response?.data?.error?.displayMessage || 
                                   error?.data?.error?.displayMessage ||
                                   error?.message ||
                                   "Failed to send communication";
            throw new Error(displayMessage);
        }
    }


    /**
     * Mark customer disposition (MOCKED - until API is moved to staging)
     */
    async markCustomerDisposition(requestData: any): Promise<any> {
        try {
            const markDispositionApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.MARK_CUSTOMER_DISPOSITION_API;
            const response = await post<any>(markDispositionApiUrl, requestData);

            if (response?.statusCode === 200 && response?.data) {
                return response;
            } else {
                throw new Error('Failed to mark customer disposition');
            }
        } catch (error: any) {
            console.error("Mark customer disposition failed:", error);
            // Extract displayMessage from error response if available
            const displayMessage = error?.response?.data?.error?.displayMessage || 
                                   error?.data?.error?.displayMessage ||
                                   error?.message ||
                                   "Failed to mark customer disposition";
            throw new Error(displayMessage);
        }
    }

    /**
     * Check if lead exists in our system
     */
    async checkIfLeadExists(leadId: number): Promise<any> {
        try{
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.CHECK_LEAD_EXISTS_API;

            const requestData = {
                lead_id: leadId
            };
            const response = await post<any>(url, requestData);
            if (response?.statusCode === 200 && response?.data?.data) {
                return response;
            } else {
                throw new Error('Failed to fetch customer listing');
            }
        } catch (error) {
            console.error("Check lead exists failed:", error);
            throw error;
        }
    }

    async assignLeadToAdvisor(leadId: number, empCode: string): Promise<any> {
        try{
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.LEAD_ASSIGNMENT_API;

            const requestData = {
                lead_id: leadId,
                emp_code: empCode
            };
            const response = await post<any>(url, requestData);
            if (response?.statusCode === 200 && response?.data) {
                return response;
            } else {
                throw new Error('Failed to fetch customer listing');
            }
        } catch(error) {
            console.error("Assign lead to user failed:", error);
            throw error;
        }
    }

    /**
     * Update lead LMW (EMI or Portability opted status)
     */
    async updateLeadLmw(requestData: {
        lead_id: number;
        is_emi_opted?: number;
        is_portability_opted?: number;
        user_id?: number;
    }): Promise<any> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.UPDATE_LEAD_LMW_API;
            const response = await post<any>(url, requestData);
            return response;
        } catch (error: any) {
            console.error("Update lead LMW failed:", error);
            const displayMessage = error?.response?.data?.error?.displayMessage || 
                                   error?.data?.error?.displayMessage ||
                                   error?.message ||
                                   "Failed to update lead EMI status";
            throw new Error(displayMessage);
        }
    }

    /**
     * Enable renewal porting
     */
    async enableRenewalPorting(requestData: {
        lead_id: number;
        portability: number;
        user_id?: number;
    }): Promise<any> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.ENABLE_RENEWAL_PORTING_API;
            const response = await post<any>(url, requestData);
            return response;
        } catch (error: any) {
            console.error("Enable renewal porting failed:", error);
            const displayMessage = error?.response?.data?.error?.displayMessage || 
                                   error?.data?.error?.displayMessage ||
                                   error?.message ||
                                   "Failed to enable renewal porting";
            throw new Error(displayMessage);
        }
    }
}

// Export singleton instance
export const customerService = new CustomerService();
export default customerService;
