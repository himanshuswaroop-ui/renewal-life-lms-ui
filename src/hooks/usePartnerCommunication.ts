// Hook to manage partner communication (send base and RN/Bitly)

import { useCallback, useState } from 'react';
import partnerService from '../services/partnerService';
import type { 
    SendPartnerBaseRequest, 
    SendPartnerBaseResponse, 
    SendPartnerBitlyRnRequest, 
    SendPartnerBitlyRnResponse 
} from '../services/partnerService';

interface UsePartnerCommunicationReturn {
    loading: boolean;
    error: string | null;
    sendPartnerBase: (request: SendPartnerBaseRequest) => Promise<boolean>;
    sendPartnerBitlyRn: (request: SendPartnerBitlyRnRequest) => Promise<boolean>;
    clearError: () => void;
}

export default function usePartnerCommunication(): UsePartnerCommunicationReturn {
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const sendPartnerBase = useCallback(async (request: SendPartnerBaseRequest): Promise<boolean> => {
        setLoading(true);
        setError(null);
        try {
            const response: SendPartnerBaseResponse = await partnerService.sendPartnerBase(request);
            
            if (response.statusCode === 200) {
                return true;
            } else {
                throw new Error('Failed to send partner base');
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to send partner base';
            setError(msg);
            console.error('Send partner base error:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    const sendPartnerBitlyRn = useCallback(async (request: SendPartnerBitlyRnRequest): Promise<boolean> => {
        setLoading(true);
        setError(null);
        try {
            const response: SendPartnerBitlyRnResponse = await partnerService.sendPartnerBitlyRn(request);
            
            if (response.statusCode === 200) {
                return true;
            } else {
                throw new Error('Failed to send partner RN/Bitly');
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to send partner RN/Bitly';
            setError(msg);
            console.error('Send partner RN/Bitly error:', err);
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        loading,
        error,
        sendPartnerBase,
        sendPartnerBitlyRn,
        clearError,
    };
}
