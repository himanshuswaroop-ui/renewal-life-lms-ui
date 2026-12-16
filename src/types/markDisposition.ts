/**
 * Types for Mark Disposition modal (B2C chip-based UI; reusable for B2B).
 */

export interface MarkDispositionDisposition {
    dialer_sub_status_id: number;
    dialer_sub_status_name: string;
    status_name: string;
}

export interface MarkDispositionSubDisposition {
    dialer_sub_sub_status_id: number;
    dialer_sub_sub_status_name: string;
    status_name: string;
    sub_status_name: string;
    sub_sub_status_name: string;
    status_id: number;
    sub_status_id: number;
    sub_sub_status_id: number;
    dialer_status_name: string;
    dialer_sub_status_name_slug: string;
    dialer_sub_sub_status_name_slug: string;
    dialer_status_id: number;
    dialer_sub_status_id: number;
    priority: number;
    is_callback: boolean;
    is_close_status: boolean;
    is_hot: boolean;
    is_booking_status: boolean;
    is_calender: boolean;
    isRedial: boolean;
}

export interface BookedSlotEvent {
    startTime: string;
    endTime: string;
}

export interface MarkDispositionModalProps {
    open: boolean;
    onClose: () => void;
    leadId: string;
    employeeCode: string;
    businessType: "B2C" | "B2B";
    getLeadActivityDetails?: () => void;
    /** Lead stage from case-details API; dispositions with stage >= this are shown. Falls back to Redux caseStage when not provided. */
    stage?: number | null;
}
