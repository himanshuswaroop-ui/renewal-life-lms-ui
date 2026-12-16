import type { ActivityRequest, ActivityResponse, SubmitActivityCommentRequest, SubmitActivityCommentResponse } from '../types/partnerDetails';
import { post, get } from "../utils/api";
import { API_URLS, USER_ROLE_NAME_MAPPING, FOLLOW_TYPE_MAPPING, BUSINESS_MAPPING } from "../constants/appConfig";

// Types for Partner API
export interface PartnerData {
dealer_id?: number;
gcd_code?: string;
name?: string;
last_call_date_time?: string | null;    
followup_datetime?: string;
sub_status_name?: string;
nop?: number;
renewed_policy?: number;
call_gap?: number | null;
call_attempts?: number;
rag_percentage?: string;
}

export interface PartnerListingRequest {
    business: string;
    filters: {
        gcd_code?: string;
        expiry_date?: string;
        expiry_date_to?: string;
        assign_to?: string;
        call_disposition?: number;
        call_sub_disposition?: number;
        rag_filter?: string;
        followup_date?: string;
        followup_date_to?: string;
        updated_date?: string;
        updated_date_to?: string;
        call_attempts?: string;
        call_gap?: string;
    };
    userId: number;
    limit: number;
    offset: number;
    roleName: string;
}

export interface PartnerListingResponse {
    statusCode?: number;
    data:{
    data: PartnerData[];
    total: number;
    }
}

// Disposition Types
export interface DispositionItem {
    dialerId?: number;
    dialerStatusId?: number;
    dialerStatusName?: string;
}

export interface DispositionResponse {
    statusCode?: number;
    data: {
        data: DispositionItem[];
    }
}

export interface DispositionRequest {
    product: string;
    business: string;
    dialer_id: number;
    status_type: string;
}

// Sub-Disposition Types
export interface SubDispositionItem {
    dialerId?: number;
    dialerSubStatusId?: number;
    dialerSubStatusName?: string;
}

export interface SubDispositionResponse {
    statusCode?: number;
    data:{
        data: SubDispositionItem[];
    }
}

export interface SubDispositionRequest {
    product: string;
    business: string;
    dialer_id: number;
    dialer_status_id: number;
}

// User Types
export interface UserItem {
    user_id?: number;
    role_id?: number;
    user_name?: string;
    first_name?: string;
    last_name?: string;
}

export interface UserResponse {
    statusCode?: number;
    data: {
        data: UserItem[];
    };
}

// Follow-up Types
export interface FollowUpItem {
    dealerName?: string;
    customerName?: string;
    gcdCode?: string;
    policyNo?: string;
    leadId?: number;
    dealerId?: number;
    statusName?: string;
    subStatusName?: string;
    afterMinutes?: string;
    followUpTime?: string;
    followUpDateTime?: string;
    followUpDayDifference?: number;
    voicebotStatus?: number; // 0: advisor-scheduled, 1: "Bot Owned", 2: "Bot Qualified"
    voicebotPriorityStatus?: number; // 1: "Medium", 2: "High", 3: "Urgent"
}

export interface FollowUpResponse {
    statusCode?: number;
    data: {
        data: FollowUpItem[];
    };
}

export interface BitlyPypDocUrlResponse {
    statusCode?: number;
    data: {
        bitlyUrl?: string;
        pypDocUrl?: string;
        renewalDocUrl?: number;
        renewalDocUrlLink?: string;
    };
}

export interface PartnerCaseDetailsResponse {
    statusCode?: number;
    data: {
        total_mtd_cases?: number;
        total_mtd_renewed?: number;
        total_cases_this_month?: number;
        missed_cases?: number;
        renewed_cases?: number;
        upcoming_cases?: number;
        upcoming_renewed_cases?: number;
        last_month_missed_cases?: number;
        mtd_missed_cases?: number;
        next_month_cases?: number;
        next_month_renewed?: number;
        three_month_total_cases?: number;
        three_month_total_renewed?: number;
        mtd_rag?: number;
        three_month_rag?: number;
        email?: string;
        masked_mobile?: string;
        current_default_alternate_contact_id?: number | null;
        default_alternate_contact_name?: string;
        default_alternate_contact_mobile_masked?: string;
        default_alternate_contact_mobile_encrypted?: string;
    };
}

export interface PartnerCallDetailsResponse {
    statusCode?: number;
    data: {
        total_attempts?: number;
        total_connected_calls?: number;
        connection_rate?: number;
        latest_call_details?: {
            last_call_status?: string;
            last_call_datetime?: string;
            last_call_duration?: number;
        }
    };
}

export interface AlternateContactDetail {
    id: number;
    userId: number;
    dealerId: number;
    mobileMasked: string;
    mobileEncrypted: string;
    isDefaultContact?: number | string | null;
    name?: string | null;
    totalCalls?: string | number | null;
    connectedCalls?: string | number | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface AlternateContactDetailsResponse {
    statusCode?: number;
    data: AlternateContactDetail[];
}

export interface PartnerAlternateClickToCallRequest {
    dealer_id: number;
    user_id: number;
    alternate_mobile: string;
    name?: string;
}

export interface PartnerAlternateClickToCallSuccessData {
    message: string;
    dealerId: string;
    userId: number;
    alternateContactId: number;
}

export interface SetUnsetDefaultMobileRequest {
    alternate_contact_id?: number;
    dealer_id: number;
    type: 1 | 2;
}

export interface SetUnsetDefaultMobileResponse {
    statusCode?: number;
    data?: {
        dealer_id: number;
        alternate_contact_id: number | null;
        type: "set" | "unset";
        message: string;
    };
}

class PartnerService {
    private baseUrl = import.meta.env.VITE_RN_HEALTH_LMS_API_URL;

    /**
     * Get partner listing with filters
     */
    async getPartnerListing(requestData: PartnerListingRequest): Promise<PartnerListingResponse> {
        try {
            const partnerListingApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.PARTNER_LISTING_API;
            const response = await post<PartnerListingResponse>(partnerListingApiUrl, requestData);
            if(response?.statusCode === 200 && response?.data) {
                return response;
            } else {
                throw new Error('Failed to fetch partner listing');
            }
        } catch (error) {
            console.error("Partner listing fetch failed:", error);
            throw error;
        }
    }

    /**
     * Get disposition list
     */
    async getDispositionList(dispositionType: string): Promise<DispositionItem[]> {
        try {
            //get the url from the environment variable
            const dispositionApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.DISPOSITION_API;

            
            const requestBody: DispositionRequest = {
                product: "health",
                business: "B2B",
                dialer_id: 3,
                status_type: dispositionType
            };

            const response = await post<DispositionResponse>(dispositionApiUrl, requestBody);
            
            if (response.statusCode === 200 && response?.data?.data) {
                return response.data.data;
            } else {
                throw new Error('Failed to fetch disposition list');
            }
        } catch (error) {
            console.error("Disposition list fetch failed:", error);
            throw error;
        }
    }

    /**
     * Get sub-disposition list based on selected disposition
     */
    async getSubDispositionList(dialerId: number, dialerStatusId: number): Promise<SubDispositionItem[]> {
        try {
            //get the url from the environment variable
            const subDispositionApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.SUB_DISPOSITION_API;
            
            const requestBody: SubDispositionRequest = {
                product: "health",
                business: "B2B",
                dialer_id: dialerId,
                dialer_status_id: dialerStatusId
            };

            const response = await post<SubDispositionResponse>(subDispositionApiUrl, requestBody);
            
            if (response.statusCode === 200 && response.data?.data) {
                return response.data.data;
            } else {
                throw new Error('Failed to fetch sub-disposition list');
            }
        } catch (error) {
            console.error("Sub-disposition list fetch failed:", error);
            throw error;
        }
    }

    /**
     * Get user list for assigned to dropdown
     */
    async getUserList(): Promise<UserItem[]> {
        try {
            const userListApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.GET_USER_LIST_API;
            
            // Add query parameters for multiple role types as array
            const roleTypes = [
                USER_ROLE_NAME_MAPPING.ADVISOR,
                USER_ROLE_NAME_MAPPING.ADVISOR_PARTNER,
                USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER,
                USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER_B2B,
                USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER_B2C
            ];
            
            const params = new URLSearchParams();
            roleTypes.forEach(roleType => {
                params.append('roleType[]', roleType);
            });
            
            const urlWithParams = `${userListApiUrl}?${params.toString()}`;

            const data: UserResponse = await get<UserResponse>(urlWithParams);
            
            if (data.statusCode === 200 && data.data?.data) {
                return data.data.data;
            } else {
                throw new Error('Failed to fetch user list');
            }
        } catch (error) {
            console.error("User list fetch failed:", error);
            throw error;
        }
    }

    /**
     * Get follow-up list for FollowUpSection
     */
    async getFollowUpList(userId: number, followupType: string = FOLLOW_TYPE_MAPPING.PARTNER, businessType: string = BUSINESS_MAPPING.name.B2B, dealerId?: number): Promise<FollowUpItem[]> {
        try {
            //get the url from the environment variable
            const followUpApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.PARTNER_FOLLOWUP_API;
            
            // Add query parameters
            // dealer_id restricts customer followups to one partner's leads (opened from partner details page)
            const dealerParam = dealerId ? `&dealer_id=${dealerId}` : '';
            const urlWithParams = `${followUpApiUrl}?user_id=${userId}&followup_type=${followupType}&business_type=${businessType}${dealerParam}`;

            const data: FollowUpResponse = await get<FollowUpResponse>(urlWithParams);
            
            if (data?.data?.data) {
                return data.data.data;
            } else {
                throw new Error('Failed to fetch follow-up list');
            }
        } catch (error) {
            console.error("Follow-up list fetch failed:", error);
            throw error;
        }
    }

    /**
     * Fetch booked slots for the given start_time (IST) and agent_id (empCode).
     * Used when user selects a time slot in Mark Disposition Pick Hour.
     */
    async fetchBookedSlots(startTime: string, agentId: string): Promise<any> {
        try {
            const url = this.baseUrl+ API_URLS.RN_HEALTH_LMS_API.FETCH_BOOKED_SLOTS_API;
            const response = await post<any>(url, { start_time: startTime, agent_id: agentId });
            return response;
        } catch (error) {
            console.error("Fetch booked slots failed:", error);
            throw error;
        }
    }

    /**
     * Fetch bot captured details for a lead (B2C customer details page only).
     * GET /api/v1/voicebot/bot-details?lead_id=&business_type=B2C&page_type=customer
     */
    async getBotDetails(leadId: string, businessType: string, pageType: string): Promise<any> {
        try {
            const params = new URLSearchParams({
                lead_id: leadId,
                business_type: businessType,
                page_type: pageType,
            });
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.BOT_DETAILS_API + `?${params.toString()}`;
            const response = await get<any>(url);
            return response;
        } catch (error) {
            console.error("Fetch bot details failed:", error);
            throw error;
        }
    }

    /**
     * Get partner cases (leads) for Partner Details table
     */
    async getPartnerCases(request: PartnerCasesRequest): Promise<PartnerCasesResponse> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.PARTNER_CASES_API;
            const response = await post<PartnerCasesResponse>(url, request);
            if (response?.data?.data) return response;
            throw new Error("Failed to fetch partner cases");
        } catch (error) {
            console.error("Partner cases fetch failed:", error);
            throw error;
        }
    }

    /**
     * Customer call details of a lead (partner page call-status popover - fetched on click)
     */
    async getCustomerCallSummary(leadId: number, userId?: number): Promise<CustomerCallSummary> {
        try {
            const params = new URLSearchParams({ lead_id: String(leadId) });
            if (userId) params.append("user_id", String(userId));
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.CUSTOMER_CALL_SUMMARY_API + `?${params.toString()}`;
            const response = await get<any>(url);
            const data = response?.data?.data ?? response?.data;
            if (data && data.lead_id !== undefined) return data as CustomerCallSummary;
            throw new Error("Failed to fetch customer call details");
        } catch (error) {
            console.error("Customer call summary fetch failed:", error);
            throw error;
        }
    }

    /**
     * Get activity data for partner/lead
     */
    async getActivity(request: ActivityRequest): Promise<ActivityResponse> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.ACTIVITY_API;

            // Build query parameters
            const params = new URLSearchParams();
            if (request.lead_id) {
                params.append('lead_id', request.lead_id.toString());
            }
            if (request.dealer_id) {
                params.append('dealer_id', request.dealer_id.toString());
            }
            if (request.include_customer) {
                params.append('include_customer', '1');
            }

            const urlWithParams = `${url}?${params.toString()}`;

            const data: ActivityResponse = await get<ActivityResponse>(urlWithParams);

            if (data?.statusCode === 200 && data?.data) {
                return data;
            } else {
                throw new Error('Failed to fetch activity data');
            }
        } catch (error) {
            console.error("Activity fetch failed:", error);
            throw error;
        }
    }

    /**
     * Get Bitly PYP doc URL
     */
    async getBitlyPypDocUrl(leadId: string){
        try{
            const viewBitlyPypDocUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.BITLY_PYP_DOC_URL_API;
            const urlWithParams = `${viewBitlyPypDocUrl}?lead_id=${leadId}`;
            const data: BitlyPypDocUrlResponse = await get<BitlyPypDocUrlResponse>(urlWithParams);
            return data;
        } catch (error) {
            console.error("Bitly PYP doc URL fetch failed:", error);
            throw error;
        }
    }

    /**
     * Get Partner Case Details
     */
    async getPartnerCaseDetails(dealerId: number){
        try{
            const partnerCaseDetailsApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.PARTNER_CASE_DETAILS_API;
            const urlWithParams = `${partnerCaseDetailsApiUrl}?dealer_id=${dealerId}`;
            const data: PartnerCaseDetailsResponse = await get<PartnerCaseDetailsResponse>(urlWithParams);
            return data;
        }
        catch(error){
            console.error("Partner Case Details fetch failed:", error);
            throw error;
        }
    }

    /**
     * Get Partner Call Details
     */
    async getPartnerCallDetails(dealerId: number){
        try{
            const partnerCallDetailsApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.PARTNER_CALL_DETAILS_API;
            const urlWithParams = `${partnerCallDetailsApiUrl}?dealer_id=${dealerId}`;
            const data: PartnerCallDetailsResponse = await get<PartnerCallDetailsResponse>(urlWithParams);
            return data;
        }
        catch(error){
            console.error("Partner Call Details fetch failed:", error);
            throw error;
        }
    }
    /**
     * Mark lead disposition
     */
    async markLeadDisposition(requestData: any): Promise<any> {
        try {
            const markLeadDispositionApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.MARK_LEAD_DISPOSITION_API;
            const response = await post<any>(markLeadDispositionApiUrl, requestData);
            return response;
        } catch (error) {
            console.error("Mark lead disposition failed:", error);
            throw error;
        }
    }

    /**
     * Mark dealer disposition (general)
     */
    async markDisposition(requestData: any): Promise<any> {
        try {
            const markDispositionApiUrl = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.MARK_DISPOSITION_API;
            const response = await post<any>(markDispositionApiUrl, requestData);
            return response;
        } catch (error) {
            console.error("Mark disposition failed:", error);
            throw error;
        }
    }

    /**
     * Send partner base
     */
    async sendPartnerBase(request: SendPartnerBaseRequest): Promise<SendPartnerBaseResponse> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.SEND_PARTNER_BASE_API;
            const response = await post<SendPartnerBaseResponse>(url, request);
            
            if (response?.statusCode === 200 && response?.data) {
                return response;
            } else {
                throw new Error('Failed to send partner base');
            }
        } catch (error) {
            console.error("Send partner base failed:", error);
            throw error;
        }
    }

    /**
     * Send partner RN/Bitly
     */
    async sendPartnerBitlyRn(request: SendPartnerBitlyRnRequest): Promise<SendPartnerBitlyRnResponse> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.SEND_PARTNER_BITLY_RN_API;
            const response = await post<SendPartnerBitlyRnResponse>(url, request);
            
            if (response?.statusCode === 200 && response?.data) {
                return response;
            } else {
                throw new Error('Failed to send partner RN/Bitly');
            }
        } catch (error) {
            console.error("Send partner RN/Bitly failed:", error);
            throw error;
        }
    }

    async getWhatsappRedirectUrl(dealerId: number, userId: number): Promise<string> {
        try{
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.WHATSAPP_REDIRECT_API;
            const requestBody = { dealer_id: dealerId, user_id: userId, page_type: 'partner' };
            const response = await post<{ statusCode?: number; data: { redirectUrl: string } }>(url, requestBody);
            if (response?.statusCode === 200 && response?.data?.redirectUrl) {
                return response.data.redirectUrl;
            }
            throw new Error("Failed to fetch WhatsApp redirect URL");
        } catch (error) {
            console.error("WhatsApp redirect URL fetch failed:", error);
            throw error;
        }
    }

    async partnerClickToCall(gcdCode: string, userId: number): Promise<string> {
        try{
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.PARTNER_CLICK_TO_CALL_API;
            const requestBody = { gcd_code: gcdCode, user_id: userId};
            const response = await post<{ statusCode?: number; data: { data:{message: string} } }>(url, requestBody);
            if (response?.statusCode === 200 && response?.data?.data?.message === "Dialing in progress") {
                return response.data.data.message;
            }
            throw new Error(response?.data?.data?.message || "Failed to initiate click to call");
        } catch (error) {
            console.error("Click to call initiation failed:", error);
            throw error;
        }
    }

    /**
     * Click-to-call for partner alternate number
     */
    async partnerAlternateClickToCall(requestBody: PartnerAlternateClickToCallRequest): Promise<{ statusCode?: number; data?: any }> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.PARTNER_ALTERNATE_CLICK_TO_CALL_API;
            const response = await post<{ statusCode?: number; data?: any }>(url, requestBody);
            // Backend can return nested error inside data with statusCode 400 while top-level statusCode is 200
            return response;
        } catch (error) {
            console.error("Partner alternate click-to-call initiation failed:", error);
            throw error;
        }
    }

    async checkIfDealerExists(dealerId: string): Promise<any> {
        try{
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.CHECK_DEALER_EXISTS_API;

            // Build query parameters
            const params = new URLSearchParams();
            params.append('dealer_id', dealerId);

            const urlWithParams = `${url}?${params.toString()}`;

            const data: any = await get<any>(urlWithParams);

            if (data?.statusCode === 200 && data?.data) {
                return data;
            } else {
                throw new Error('Failed to check existing dealer');
            }
        } catch (error) {
            console.error("Check dealer exists failed:", error);
            throw error;
        }
    }

    /**
     * Submit activity comment
     */
    async submitActivityComment(requestBody: SubmitActivityCommentRequest): Promise<SubmitActivityCommentResponse> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.ACTIVITY_COMMENT_API;
            const response = await post<SubmitActivityCommentResponse>(url, requestBody);
            if(response?.statusCode === 200 && response?.data) {
                return response;
            }
            throw new Error('Failed to submit activity comment');
        } catch (error) {
            console.error("Submit activity comment failed:", error);
            throw error;
        }
    }

    /**
     * Get sales hierarchy for a partner
     */
    async getSalesHierarchy(gcdCode: string): Promise<SalesHierarchyResponse> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.GET_SALES_HIERARCHY_API;
            const urlWithParams = `${url}?gcd_code=${encodeURIComponent(gcdCode)}`;
            const response = await get<SalesHierarchyResponse>(urlWithParams);
            
            if(response?.statusCode === 200 && response?.data) {
                return response;
            }
            throw new Error('Failed to fetch sales hierarchy');
        } catch (error) {
            console.error("Get sales hierarchy failed:", error);
            throw error;
        }
    }

    /**
     * Get alternate contact details for a partner (by gcd_code)
     */
    async getAlternateContactDetails(dealerId: number): Promise<AlternateContactDetailsResponse> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.PARTNER_ALTERNATE_CONTACT_DETAILS_API;
            const urlWithParams = `${url}?dealer_id=${encodeURIComponent(String(dealerId))}`;
            const response = await get<{ data: AlternateContactDetail[]; statusCode?: number }>(urlWithParams);

            if (response?.statusCode === 200) {
                return { statusCode: response.statusCode, data: response.data ?? [] };
            }
            throw new Error('Failed to fetch alternate contact details');
        } catch (error) {
            console.error("Alternate contact details fetch failed:", error);
            throw error;
        }
    }

    async setUnsetDefaultMobile(requestData: SetUnsetDefaultMobileRequest): Promise<SetUnsetDefaultMobileResponse> {
        try {
            const url = this.baseUrl + API_URLS.RN_HEALTH_LMS_API.SET_UNSET_DEFAULT_MOBILE_API;
            const response = await post<SetUnsetDefaultMobileResponse>(url, requestData);
            return response;
        } catch (error) {
            console.error("Set/unset default mobile failed:", error);
            throw error;
        }
    }
}

// Request/Response interfaces for partner cases
export interface CustomerCallSummary {
    lead_id: number;
    total_attempts: number;
    connected_calls: number;
    connection_rate: string;
    latest_disposition: string;
    current_owner: string;
}

export interface PartnerCasesRequest {
    dealer_id: number;
    bucket_name: string;
    start_date?: string;
    end_date?: string;
    customer_name?: string;
    policy_number?: string;
    request_id?: number | string;
    lead_status?: string;
    page: number;
    limit: number;
    // Customer-call segmented filter: all | not_called | callback_due | called
    customer_call_filter?: string;
    user_id?: number;
    role_name?: string;
}

export interface PartnerCasesResponse {
    data: {
        data: any[];
        total: number;
        // "My callbacks due (N)" - null for admin/sales
        callback_due_count?: number | null;
    };
    statusCode?: number;
}

// Communication API interfaces
export interface SendPartnerBaseRequest {
    dealer_id: number;
    advisor_emp_code: number;
    start_date: string;
    end_date: string;
    partner_email: string;
}

// Sales Hierarchy API interfaces
export interface SalesHierarchyPerson {
    id: number;
    designation_id: number;
    designation_name: string;
    name: string;
    email: string;
    mobile?: string;
}

export interface SalesHierarchyResponse {
    statusCode: number;
    data: {
        data: SalesHierarchyPerson[];
        total: number;
    };
}

export interface SendPartnerBaseResponse {
    data: {
        message: string;
        dealer_id: number;
        advisor_emp_code: number;
        agent_id: number;
        activity_id: string;
    };
    statusCode: number;
}

export interface SendPartnerBitlyRnRequest {
    dealer_id: number;
    advisor_emp_code: number;
    lead_id: number[];
    partner_email?: string;
}

export interface SendPartnerBitlyRnResponse {
    data: {
        message: string;
        total_processed: number;
        total_failed: number;
        dealer_id: number;
        advisor_emp_code: number;
        agent_id: number;
    };
    statusCode: number;
}

// Export singleton instance
export const partnerService = new PartnerService();
export default partnerService;
