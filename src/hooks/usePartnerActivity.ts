// Hook to manage partner activity data for PartnerDetails

import { useCallback, useState } from 'react';
import partnerService from '../services/partnerService';
import type { ActivityRequest, ActivityResponse, SubmitActivityCommentRequest, SubmitActivityCommentResponse } from '../types/partnerDetails';

interface UsePartnerActivityReturn {
    activityData: Record<string, any> | null;
    partnerActivityData: Record<string, any> | null;
    loading: boolean;
    error: string | null;
    fetchActivity: (request: ActivityRequest) => Promise<void>;
    clearActivity: () => void;
    submitActivityComment: (requestBody: SubmitActivityCommentRequest) => Promise<SubmitActivityCommentResponse>;
}

export default function usePartnerActivity(): UsePartnerActivityReturn {
    const [activityData, setActivityData] = useState<Record<string, any> | null>(null);
    const [partnerActivityData, setPartnerActivityData] = useState<Record<string, any> | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchActivity = useCallback(async (request: ActivityRequest) => {
        setLoading(true);
        setError(null);
        try {
            const response: ActivityResponse = await partnerService.getActivity(request);
            if (!request.lead_id) {
                setPartnerActivityData(response.data.data);
            }else{
                setActivityData(response.data.data);
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to fetch activity data';
            setError(msg);
            console.error('Partner activity error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    const clearActivity = useCallback(() => {
        setActivityData(null);
        setError(null);
    }, []);

    const submitActivityComment = useCallback(async (requestBody: SubmitActivityCommentRequest) => {
        try{
            const response = await partnerService.submitActivityComment(requestBody);
            return response;
        }catch(err){
            const msg = err instanceof Error ? err.message : 'Failed to submit activity comment';
            setError(msg);
            console.error('Submit activity comment error:', err);
            throw err;
        }
    }, []);

    return {
        activityData,
        partnerActivityData,
        loading,
        error,
        fetchActivity,
        clearActivity,
        submitActivityComment,
    };
}
