export interface LeadData {
    request_id?: string;
    lead_id: number;
    proposer_name?: string;
    policy_number?: string;
    premium_due_date?: string;
    premium_frequency?: string;
    installment_premium?: number | null;
    product_type?: string;
    status_category?: string;
    status_name?: string | null;
    sub_status_name?: string | null;
    last_call_datetime?: string | null;
    followup_datetime?: string | null;
    call_attempts?: number;
    call_gap?: number;
    assign_to?: number;
    insurer_name?: string;
    voicebot_status?: number; // 0: do nothing, 1: "Bot Owned", 2: "Bot Qualified"
    voicebot_priority_status?: number; // 0: "Low", 1: "Medium", 2: "High", 3: "Urgent"
}

export interface CustomerListingRequest {
    business_type: string;
    user_id: number;
    limit: number;
    offset: number;
    roleName: string;
    expiry_date?: string;
    expiry_date_to?: string;
    assign_to?: number;
    call_disposition?: number;
    call_sub_disposition?: number;
    followup_date?: string;
    followup_date_to?: string;
    updated_date?: string;
    updated_date_to?: string;
    call_attempts?: string;
    call_gap?: string;
    lead_source?: string;
    bot_qualified_outcome?: number[];
    policy_expiry?: string;
    customer_name?: string;
    policy_number?: string;
    search_text?: string;
    status?: string;
    dealer_id?: number; // partner filter - only when opened from partner details page
}

export interface CustomerListingResponse {
    statusCode: number;
    data: {
        data: LeadData[];
        total: number;
    };
}