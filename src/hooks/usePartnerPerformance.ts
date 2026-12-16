// Custom Hook for Partner Case and Call Details

import { useCallback } from 'react';
import partnerService, { type PartnerCallDetailsResponse, type PartnerCaseDetailsResponse } from '../services/partnerService';

interface UsePartnerReturn {
    // State
    
    // Actions
    getPartnerCaseDetails: (dealerId: number) => Promise<PartnerCaseDetailsResponse|undefined>;
    getPartnerCallDetails: (dealerId: number) => Promise<PartnerCallDetailsResponse|undefined>;
}

export const usePartnerPerformance = (): UsePartnerReturn => {

    /**
     * Get Partner Case Details
     */
    const getPartnerCaseDetails = useCallback(async (dealerId: number) => {
        try {
            const response = await partnerService.getPartnerCaseDetails(dealerId);
            return response;
        } catch (err) {
            console.error('Partner Case Details error:', err);
        }
    }, []);

    /**
     * Get Partner Call Details
     */
    const getPartnerCallDetails = useCallback(async (dealerId: number) => {
        try {
            const response = await partnerService.getPartnerCallDetails(dealerId);
            return response;
        } catch (err) {
            console.error('Partner Call Details error:', err);
        }
    }, []);

    return {
        getPartnerCaseDetails,
        getPartnerCallDetails,
    };
};

export default usePartnerPerformance;