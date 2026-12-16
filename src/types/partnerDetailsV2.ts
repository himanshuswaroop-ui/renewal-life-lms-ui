// Partner Details V2 Types
// This file contains all TypeScript interfaces used in PartnerDetailsV2 components and hooks

// Import types that are used in the interfaces but defined elsewhere
import type { 
    PartnerCaseDetailsResponse,
    PartnerCallDetailsResponse,
    SendPartnerBaseRequest,
    SendPartnerBitlyRnResponse,
    PartnerCasesRequest,
    DispositionItem,
    SubDispositionItem,
    AlternateContactDetailsResponse,
    PartnerAlternateClickToCallRequest,
    SetUnsetDefaultMobileRequest,
    SetUnsetDefaultMobileResponse,
} from '../services/partnerService';

import type { 
    ActivityRequest,
    SubmitActivityCommentRequest,
    SubmitActivityCommentResponse,
    LeadRow
} from './partnerDetails';

export interface SendBitlyParams {
    dealerId: number;
    advisorEmpCode: number;
    leadIds: number[];
    partnerEmail?: string;
}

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

export interface MarkLeadDispositionRequest {
    lead_id: number[];
    dealer_id: number;
    dialer_status_name: string;
    dialer_sub_status_name: string;
    dialer_status_id: number;
    dialer_sub_status_id: number;
    is_booking_status: number;
    priority: number;
    comments: string;
    agent_id: string;
}

export interface MarkLeadDispositionResponse {
    statusCode: number;
    data: {
        status: boolean;
        message: string;
        total_processed: number;
        total_failed: number;
    };
}

export interface MarkDispositionRequest {
    dealer_id: number;
    agent_id: string;
    dialer_status_id: number;
    dialer_sub_status_id: number;
    dialer_status_name: string;
    dialer_sub_status_name: string;
    comments: string;
    call_type: string;
    call_connected_status: number;
    call_duration?: number;
    customer_talk_time?: string;
    call_datetime?: string;
    recording_link?: string;
    is_hot: number;
    priority: number;
    followup_datetime?: string;
}

export interface MarkDispositionResponse {
    statusCode: number;
    data: {
        message: string;
        dealer_id: number;
    };
}

export interface UsePartnerDeatilsV2Return {
    // Partner Contact
    getWhatsappRedirectUrl: (dealerId: number, userId: number) => Promise<string | URL | undefined>;
    partnerClickToCall: (gcdCode: string, userId: number) => Promise<string | undefined>;
    
    // Partner Performance
    getPartnerCaseDetails: (dealerId: number) => Promise<PartnerCaseDetailsResponse | undefined>;
    getPartnerCallDetails: (dealerId: number) => Promise<PartnerCallDetailsResponse | undefined>;
    
    // Partner Communication
    sendPartnerBase: (request: SendPartnerBaseRequest) => Promise<boolean>;
    communicationLoading: boolean;
    communicationError: string | null;
    clearCommunicationError: () => void;
    // Partner Bitly (RN/Bitly)
    bitlyLoading: boolean;
    bitlyError: string | null;
    sendBitlyForLeads: (params: SendBitlyParams) => Promise<SendPartnerBitlyRnResponse | null>;
    clearBitlyError: () => void;

    // Alternate Contact
    partnerAlternateClickToCall: (requestBody: PartnerAlternateClickToCallRequest) => Promise<{ statusCode?: number; data?: any }>;
    getAlternateContactDetails: (dealerId: number) => Promise<AlternateContactDetailsResponse | undefined>;
    setUnsetDefaultMobile: (request: SetUnsetDefaultMobileRequest) => Promise<SetUnsetDefaultMobileResponse>;
    
    // Partner Activity
    activityData: Record<string, any> | null;
    partnerActivityData: Record<string, any> | null;
    activityLoading: boolean;
    activityError: string | null;
    fetchActivityData: (request: ActivityRequest) => Promise<void>;
    clearActivity: () => void;
    submitActivityComment: (requestBody: SubmitActivityCommentRequest) => Promise<SubmitActivityCommentResponse>;
    
    // Sales Hierarchy
    salesHierarchyData: SalesHierarchyPerson[];
    salesHierarchyLoading: boolean;
    salesHierarchyError: string | null;
    fetchSalesHierarchyData: (gcdCode: string) => Promise<SalesHierarchyResponse>;
    
    // Partner Cases
    leadRows: LeadRow[];
    leadTotal: number;
    callbackDueCount: number | null;
    casesLoading: boolean;
    casesError: string | null;
    fetchPartnerCases: (request: PartnerCasesRequest, options?: { append?: boolean }) => Promise<boolean>;
    clearPartnerCases: () => void;
    
    // Dispositions
    dispositions: DispositionItem[];
    dispositionsLoading: boolean;
    dispositionsError: string | null;
    subDispositions: SubDispositionItem[];
    subDispositionsLoading: boolean;
    subDispositionsError: string | null;
    getDispositionList: (dispositionType: string) => Promise<void>;
    getSubDispositionList: (dialerId: number, dialerStatusId: number) => Promise<void>;
    markLeadDisposition: (request: MarkLeadDispositionRequest) => Promise<MarkLeadDispositionResponse>;
    markDisposition: (request: MarkDispositionRequest) => Promise<MarkDispositionResponse>;
    dispositionMarkingLoading: boolean;
    dispositionMarkingError: string | null;
    clearDispositionMarkingError: () => void;
}
