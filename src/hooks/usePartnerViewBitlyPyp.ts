// Custom Hook for View Bitly PYP Doc

import { useCallback } from 'react';
import partnerService, { type BitlyPypDocUrlResponse } from '../services/partnerService';

interface UsePartnerReturn {
    // State
    
    // Actions
    getBitlyPypDocUrl: (leadId: string) => Promise<BitlyPypDocUrlResponse|undefined>;
}

export const usePartnerViewBitlyPyp = (): UsePartnerReturn => {

    /**
     * Get Bitly PYP doc URL
     */
    const getBitlyPypDocUrl = useCallback(async (leadId: string) => {
        try {
            const response = await partnerService.getBitlyPypDocUrl(leadId);
            return response;
        } catch (err) {
            console.error('Bitly PYP doc URL error:', err);
        }
    }, []);

    return {
        getBitlyPypDocUrl,
    };
};

export default usePartnerViewBitlyPyp;