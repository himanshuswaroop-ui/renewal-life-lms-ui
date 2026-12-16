// Custom Hook for Partner Management

import { useCallback } from 'react';
import partnerService from '../services/partnerService';

interface UsePartnerReturn {
    // State
    
    // Actions
    getWhatsappRedirectUrl: (leadId: number, userId: number) => Promise<string|URL|undefined>;
    partnerClickToCall: (gcdCode: string, userId: number) => Promise<string|undefined>;
    dealerExists: (dealerId: string) => Promise<any>;
}

export const usePartnerContact = (): UsePartnerReturn => {

    /**
     * Get Whatsapp redirect URL
     */
    const getWhatsappRedirectUrl = useCallback(async (dealerId: number, userId: number) => {
        try {
            const response = await partnerService.getWhatsappRedirectUrl(dealerId, userId);
            return response;
        } catch (err) {
            console.error('WhatsApp redirect URL error:', err);
        }
    }, []);

    /**
     * Initiate Click To Call
     */
    const partnerClickToCall = useCallback(async (gcdCode: string, userId: number) => {
        try {
            const response = await partnerService.partnerClickToCall(gcdCode, userId);
            return response;
        } catch (err) {
            console.error('Partner click-to-call error:', err);
            localStorage.setItem("isC2C", "false");
            throw err;
        }
    }, []);

    const dealerExists = useCallback(async (dealerId: string) => {
        try {
            const response = await partnerService.checkIfDealerExists(dealerId);
            return response;
        } catch (err) {
            console.error('Check dealer exists error:', err);
        }
    }, []);

    return {
        // State
        
        // Actions
        getWhatsappRedirectUrl,
        partnerClickToCall,
        dealerExists
    };
};

export default usePartnerContact;