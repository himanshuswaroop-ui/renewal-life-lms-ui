// Partner Details Types
// This file contains all TypeScript interfaces and types used in PartnerDetails components

// Lead Disposition Modal Types
export interface DispositionItem {
    dialer_sub_status_id: number;
    dialer_sub_status_name: string;
}

export interface SubDispositionItem {
    //dialer_sub_sub_status_id: number;
    //dialer_sub_sub_status_name: string;
    status_name: string;
    sub_status_name: string;
    //sub_sub_status_name: string;
    status_id: number;
    sub_status_id: number;
    //sub_sub_status_id: number;
    is_callback: number;
    is_close_status: number;
    is_hot: number;
    is_booking_status: number;
    dialer_status_name: string;
    dialer_sub_status_name: string;
    dialer_status_id: number;
    dialer_sub_status_id: number;
    priority: number;
    is_calender: number;
    isRedial: number;
}

export interface LeadDispositionModalProps {
    open: boolean;
    onClose: () => void;
    selectedLeads: number[];
    fetchLeads?: () => void;
    fetchActivityData?: (request: ActivityRequest) => Promise<void>;
}

// Lead Activity Modal Types
export interface ActivityData {
    header: string;
    description: string;
    byName: string;
    addedDateTime: string;
    activity: string;
}

export interface LeadActivityModalProps {
    open: boolean;
    onClose: () => void;
    leadActivityDetailsData: any;
    viewActivityRegistrationNumber: string;
    leadId: number;
    dealerId: number;
    agentName: string;
    roleId: number;
    roleName: string;
    employeeCode: string;
    getLeadActivityDetails: (leadId: number, registrationNumber: string) => Promise<void>;
    loading?: boolean;
    error?: string | null;
}

// Common Types
export interface LoggedInData {
    loginData: {
        empCode: string;
    };
}

// Partner Activity Modal Types
export interface PartnerActivityModalProps {
    open: boolean;
    onClose: () => void;
    partnerActivityDetailsData: any;
    dealerId: number;
    agentName: string;
    roleId?: number;
    roleName: string;
    employeeCode: string;
    getPartnerActivityDetails?: () => void;
}

// Partner Disposition Modal Types
export interface PartnerDispositionModalProps {
    open: boolean;
    onClose: () => void;
    renewalCallData?: any;
    fetchLeads?: () => void;
    dialerCall?: boolean;
    fetchActivityData?: (request: ActivityRequest) => Promise<void>;
}

// Sales Hierarchy Modal Types
export interface SalesHierarchyModalProps {
    open: boolean;
    onClose: () => void;
    salesHierarchyData: SalesHierarchyData;
    loading: boolean;
}

// View Bitly Modal Types
export interface ViewBitlyModalProps {
    open: boolean;
    onClose: () => void;
    offlineInsurerLink?: string;
    loading?: boolean;
}

// Lead Actions Popup Types (formerly ViewPypBitlyModal)
export interface ViewPypBitlyModalProps {
    anchorEl: HTMLElement | null;
    onClose: () => void;
    offlineInsurerLink?: string;
    loadingBitly?: boolean;
    pypDocPlainLink?: string;
}

// Partner Details Page Types
export interface CaseDetails {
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
}

export interface CallDetails {
    total_attempts?: number;
    total_connected_calls?: number;
    connection_rate?: number;
    latest_call_details?: {
        last_call_duration?: number;
        last_call_datetime?: string;
        last_call_status?: string;
    };
}

export interface LeadRow {
    request_id?: number | string;
    lead_id: number;
    customer_name?: string;
    policy_no?: string;
    expiry_date?: string; // ISO date string
    insurer_name?: string;
    insurer_logo?: string;
    policy_type?: string;
    plan_name?: string;
    lead_step_url?: string;
    sum_assured?: number;
    tenure?: number;
    pre_premium?: string;
    previous_premium?: string; // keep for compatibility
    lead_step_name?: string;
    dialer_status?: string;
    dialer_sub_status?: string;
    disposition?: string;
    visit_id?: number | string;
    policy_status?: string;
    grace_text?: string;
    // Customer-call data (computed by partner-cases API)
    assign_to?: number;
    assigned_to_name?: string | null;
    voicebot_status?: number;
    push_to_dialer?: number;
    customer_call?: CustomerCallInfo;
}

export type CustomerCallState = "open" | "called" | "locked" | "blocked";

export interface CustomerCallInfo {
    state: CustomerCallState;
    is_callable: boolean;
    tooltip: string;
    chip_text: string;
    chip_color: "amber" | "blue" | "grey" | "red";
    call_attempts: number;
    bot_flag: string | null;
}

export interface SnackBarData {
    showSnackbar: boolean;
    message: string;
    value: string;
}

export interface SalesHierarchyData {
    data?: any[];
    [key: string]: any;
}

// Activity API interfaces
export interface ActivityRequest {
    lead_id?: number;
    dealer_id?: number;
    // With lead_id + dealer_id: also include the lead's customer activities (calls, dispositions, ...)
    include_customer?: boolean;
}

export interface ActivityRecord {
    activity: string;
    header: string;
    category: string;
    section: string;
    by: string;
    byId: string;
    byName: string;
    byRole: string;
    addedDate: string;
    addedTime: string;
    addedDateTime: string;
    statusStage: string;
    statusName: string;
    subStatusName: string;
    description: string;
    followupDatetime: string;
    advisorComments: string;
}

export interface ActivityResponse {
    data: {
        message: string;
        lead_id?: string;
        dealer_id: string;
        total_records: number;
        data: Record<string, ActivityRecord[]>;
    };
    statusCode: number;
}

// Selected Filters Component Types
export interface SelectedFiltersProps {
    filters: Record<string, any>;
    onRemoveFilter: (key: string) => void;
    onClearAll: () => void;
}

// Submit Activity Comment API interfaces
export interface SubmitActivityCommentRequest {
    dealer_id?: number;
    lead_id?: number;
    comment: string;
    created_by_id: number;
    created_by_name: string;
    created_by_role: string;
}

export interface SubmitActivityCommentResponse {
    data: {
        message: string;
        activity_id: string;
    };
    statusCode: number;
}
