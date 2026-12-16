// Customer Details Types

import type { ActivityRecord } from './partnerDetails';

export interface CaseDetails {
    disposition: string;
    sub_disposition: string;
    /** Lead stage (1–5) from get-lead-details; used to filter customer dispositions. */
    stage?: number;
    lead_step: number;
    lead_step_url: string;
    latest_click_at: string;
    total_clicks: number;
    pyp_end_date: string;
    customer_name: string;
    policy_no: string;
    is_closed_lead: number;
    prev_request_id: string;
    visit_id: string;
    customer_email: string;
    status: string;
    voicebot_status?: number; // 1: "Bot Owned", 2: "Bot Qualified"
    voicebot_priority_status?: number; // 1: "Medium", 2: "High", 3: "Urgent"
    [key: string]: any; // For additional properties
}

export interface CallDetails {
    total_attempts: number;
    total_connected_calls: number;
    connection_rate: number;
    latest_call_details: {
        last_call_status: string;
        last_call_datetime: string;
        last_call_duration: number;
    };
    [key: string]: any; // For additional properties
}

export interface PolicyDetails {
    requestId: string;
    preRequestId: string | null;
    policyStartDate: string;
    policyEndDate: string;
    sumAssured: string;
    insurerName: string;
    planName: string;
    planType: string;
    policy_tenure: number;
    policyType: string;
    new_premium: string;
    members: string;
    eldest_member_age: number;
    city: string;
    state: string;
    pincode: string;
    membersArray: string[];
    old_premium: string;
    [key: string]: any; // For additional properties
}

export interface LeadActivityDetails {
    activity_id: string;
    activity_type: string;
    activity_date: string;
    description: string;
    agent_name: string;
    activity: string;
    header: string;
    byName: string;
    byRole: string;
    addedDateTime: string;
    statusName: string;
    subStatusName: string;
    recording_link: string;
    data?: any;
    [key: string]: any; // For additional properties
}

export interface LmwLeadDetails {
    data: {
        lead: {
            bitly_url: string;
            policy_doc_link: string;
            customer_email: string;
            renewal_doc_url: string;
            [key: string]: any;
        };
        [key: string]: any;
    };
    [key: string]: any;
}

export interface CustomerDetailsHeader {
    name: string;
    policyNumber: string;
    policyStatus: string;
}

// API Request Types
export interface FetchCaseDetailsRequest {
    leadId: string;
    business_type?: string;
}

export interface FetchCallDetailsRequest {
    leadId: string;
    business_type?: string;
}

export interface FetchPolicyDetailsRequest {
    itms_ticket_id: string;
}

export interface FetchActivityDetailsRequest {
    // product: string;
    lead_id: string;
}

export interface FetchLmwLeadDetailsRequest {
    lmwMongoId: string;
}

export interface FetchWhatsAppUrlRequest {
    lead_id: number;
    user_id: number;
    page_type: string;
    business_type?: string;
}

export interface FetchWhatsAppUrlResponse {
    statusCode?: number;
    data: {
        redirectUrl: string;
    };
}

export interface AgentManualDialActionRequest {
    lead_id: number;
    user_id: number;
    business_type: string;
}

export interface AgentManualDialActionData {
    message: string;
    userId: number;
}

export interface AgentManualDialActionResponse {
    statusCode: number;
    data: {
        statusCode: number;
        data: AgentManualDialActionData;
    };
}

// API Response Types
export interface CaseDetailsResponse {
    data: CaseDetails;
    statusCode: number;
}

export interface CallDetailsResponse {
    data: CallDetails;
    statusCode: number;
}

/** Life policy details for one lead (GET /leads/get-policy-details). */
export interface LifePolicyDetails {
    request_id: string;
    policy_no: string;
    insurer_name: string;
    plan_name: string;
    product_type: string;
    sum_assured: number | null;
    policy_term: number | null;
    premium_paying_term: number | null;
    premium_frequency: string;
    installment_premium: number | null;
    installment_no: number | null;
    /** The PTD: the next premium is due on it. */
    premium_due_date: string;
    /** First day the premium shows as Due (15 days before the PTD for monthly, 60 otherwise). */
    due_from_date: string;
    paid_till_date: string;
    policy_issue_date: string;
    policy_status: string;
    auto_debit_status: string;
    fund_value: number | null;
    life_assured_name: string;
    nominee_name: string;
    nominee_relation: string;
    bucket: string;
    status_text: string;
}

export interface PolicyDetailsResponse {
    data: LifePolicyDetails;
    statusCode: number;
}

export interface ActivityDetailsResponse {
    payload: LeadActivityDetails[];
    [key: string]: any;
}

export interface LmwLeadDetailsResponse {
    data: {
        lead: {
            bitly_url: string;
            policy_doc_link: string;
            customer_email: string;
            renewal_doc_url: string;
            [key: string]: any;
        };
        [key: string]: any;
    };
    [key: string]: any;
}

// Component Props Types
export interface LeadDetailsProps {
    header: CustomerDetailsHeader;
    leadStatus: Partial<CaseDetails>;
    callHistory: Partial<CallDetails>;
    employeeCode: string;
    leadId: string;
    roleId: number;
}

export interface PolicyDetailsProps {
    policies: PolicyDetails[];
    leadId: string;
}

export interface LeadActivityPanelProps {
    leadActivityDetailsData: Record<string, ActivityRecord[]>;
    viewActivityRegistrationNumber: string;
    leadId: string;
    agentName: string;
    roleId: number;
    employeeCode: string;
    getLeadActivityDetails: (leadId: string, registrationNumber: string) => Promise<void>;
}

export interface ToolsPanelProps {
    openDisposition: () => void;
    offlineInsurerLink: string;
    pypDocPlainLink: string;
    renewalNoticeUrl: string;
    customerEmail: string;
    lmwMongoId: string;
    prevRequestId: string;
    empCode: string;
    leadId: string;
}

export interface CustomerDispositionModalProps {
    open: boolean;
    onClose: () => void;
    renewalCallData?: any;
    getLeadActivityDetails: (leadId: string, registrationNumber: string) => Promise<void>;
    dialerCall?: boolean;
}

export interface Disposition {
    dialer_sub_status_id: number;
    dialer_sub_status_name: string;
    status_name: string;
    [key: string]: any;
}

export interface SubDisposition {
    dialer_sub_sub_status_name: string;
    status_name: string;
    sub_status_name: string;
    sub_sub_status_name: string;
    status_id: number;
    sub_status_id: number;
    sub_sub_status_id: number;
    is_callback: boolean;
    is_close_status: boolean;
    is_hot: boolean;
    is_booking_status: boolean;
    dialer_status_name: string;
    dialer_sub_status_name_slug: string;
    dialer_sub_sub_status_name_slug: string;
    dialer_status_id: number;
    dialer_sub_status_id: number;
    dialer_sub_sub_status_id: number;
    priority: number;
    is_calender: boolean;
    isRedial: boolean;
    [key: string]: any;
}

// Snackbar Data Type
export interface SnackBarData {
    showSnackbar: boolean;
    message: string;
    value: string;
}

// Hook Return Types
export interface UseCustomerDetailsB2BReturn {
    // State
    caseDetails: CaseDetails | null;
    callDetails: CallDetails | null;
    policyDetails: LifePolicyDetails | null;
    leadActivityDetailsData: Record<string, ActivityRecord[]>;
    bitlyUrl: string;
    pypDocUrl: string;
    renewalDocUrl: number;
    renewalDocUrlLink: string;
    dispositions: any[];
    subDispositions: any[];
    loading: boolean;
    error: string | null;
    bookedSlotsEvents: Array<{ startTime: string; endTime: string }>;
    loadingBookedSlots: boolean;
    bookedSlotsError: boolean;
    botDetails: {
        callAttempts?: number;
        connectionRate?: number;
        firstCallDateTime?: string;
        lastCallDateTime?: string;
        totalCallDuration?: number;
    } | null;

    // Actions
    fetchCaseDetails: (leadId: string) => Promise<void>;
    fetchCallDetails: (leadId: string) => Promise<void>;
    fetchPolicyDetails: (itms_ticket_id: string) => Promise<void>;
    getLeadActivityDetails: (leadId: string, registrationNumber: string) => Promise<void>;
    agentManualDialAction: (requestData: AgentManualDialActionRequest) => Promise<AgentManualDialActionResponse>;
    fetchWhatsAppUrl: (requestData: FetchWhatsAppUrlRequest) => Promise<string>;
    sendCustomerDirectCommunication: (requestData: {
        itms_id: number;
        lead_id: number;
        advisor_user_id: number;
        sentType: string;
        customer_email: string;
        business_type: string;
    }) => Promise<any>;
    createActivityComment: (requestData: any) => Promise<any>;
    fetchRenewalsDispositionList: (dispositionType: string) => Promise<any>;
    fetchRenewalsSubDispositionList: (dialerId: number, dispositionId: number) => Promise<any>;
    markCustomerDisposition: (requestData: any) => Promise<any>;
    getBitlyPypDocUrl: (leadId: string) => Promise<any>;
    clearError: () => void;
    fetchBookedSlots: (startTime: string, agentId: string) => Promise<void>;
    clearBookedSlots: () => void;
    fetchBotDetails: (leadId: string) => Promise<void>;
}
