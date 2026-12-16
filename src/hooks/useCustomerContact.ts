// Custom Hook for Partner Management

import { useCallback } from 'react';
import customerService from '../services/customerService';

interface ILeadAssigDataDto {
    leadId: number;
    empCode: string;
}
interface UsePartnerReturn {
    // State
    
    // Actions
    // getWhatsappRedirectUrl: (leadId: number, userId: number) => Promise<string|URL|undefined>;
    // partnerClickToCall: (gcdCode: string, userId: number) => Promise<string|undefined>;
    leadExists: (leadId: number) => Promise<any>;
    leadAssign: (leadAssignData: ILeadAssigDataDto) => Promise<any>;
}

export const useCustomerContact = (): UsePartnerReturn => {

    // /**
    //  * Get Whatsapp redirect URL
    //  */
    // const getWhatsappRedirectUrl = useCallback(async (dealerId: number, userId: number) => {
    //     try {
    //         const response = await partnerService.getWhatsappRedirectUrl(dealerId, userId);
    //         return response;
    //     } catch (err) {
    //         console.error('WhatsApp redirect URL error:', err);
    //     }
    // }, []);

    /**
     * Initiate Click To Call
     */
    // const partnerClickToCall = useCallback(async (gcdCode: string, userId: number) => {
    //     try {
    //         const response = await partnerService.partnerClickToCall(gcdCode, userId);
    //         return response;
    //     } catch (err) {
    //         console.error('Partner click-to-call error:', err);
    //         throw err;
    //     }
    // }, []);

    const leadExists = useCallback(async (leadId: number) => {
        try {
            const response = await customerService.checkIfLeadExists(leadId);
            return response;
        } catch (err) {
            console.error('Check dealer exists error:', err);
        }
    }, []);

    const leadAssign = useCallback(async (leadAssignData: ILeadAssigDataDto) => {
        try {
            const response = await customerService.assignLeadToAdvisor(leadAssignData.leadId, leadAssignData.empCode);
            return response;
        } catch (err) {
            console.error('Assign lead to user error:', err);
        }
    }, []);

    return {
        // State
        
        // Actions
        // getWhatsappRedirectUrl,
        // partnerClickToCall,
        leadExists,
        leadAssign,
    };
};

export default useCustomerContact;