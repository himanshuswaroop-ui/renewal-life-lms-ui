// Custom Hook for Partner Dispositions Management

import { useState, useCallback } from 'react';
import partnerService from '../services/partnerService';

interface MarkLeadDispositionRequest {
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

interface MarkLeadDispositionResponse {
    statusCode: number;
    data: {
        status: boolean;
        message: string;
        total_processed: number;
        total_failed: number;
    };
}

interface MarkDispositionRequest {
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

interface MarkDispositionResponse {
    statusCode: number;
    data: {
        message: string;
        dealer_id: number;
    };
}

interface UsePartnerDispositionsReturn {
    // State
    loading: boolean;
    error: string | null;
    
    // Actions
    markLeadDisposition: (request: MarkLeadDispositionRequest) => Promise<MarkLeadDispositionResponse>;
    markDisposition: (request: MarkDispositionRequest) => Promise<MarkDispositionResponse>;
    clearError: () => void;
}

export const usePartnerDispositions = (): UsePartnerDispositionsReturn => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Mark lead disposition
     */
    const markLeadDisposition = useCallback(async (request: MarkLeadDispositionRequest): Promise<MarkLeadDispositionResponse> => {
        setLoading(true);
        setError(null);

        try {
            const response = await partnerService.markLeadDisposition(request);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to mark lead disposition';
            setError(errorMessage);
            console.error('Mark lead disposition error:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Clear error state
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    const markDisposition = useCallback(async (request: MarkDispositionRequest): Promise<MarkDispositionResponse> => {
        setLoading(true);
        setError(null);
        
        try {
            const response = await partnerService.markDisposition(request);
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to mark disposition';
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        loading,
        error,
        markLeadDisposition,
        markDisposition,
        clearError
    };
};

export default usePartnerDispositions;
