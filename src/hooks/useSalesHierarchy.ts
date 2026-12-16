// Custom Hook for Sales Hierarchy Management

import { useState, useCallback } from 'react';
import partnerService from '../services/partnerService';

interface SalesHierarchyPerson {
    id: number;
    designation_id: number;
    designation_name: string;
    name: string;
    email: string;
    mobile?: string;
}

interface SalesHierarchyResponse {
    statusCode: number;
    data: {
        data: SalesHierarchyPerson[];
        total: number;
    };
}

interface UseSalesHierarchyReturn {
    // State
    salesHierarchyData: SalesHierarchyPerson[];
    loading: boolean;
    error: string | null;
    
    // Actions
    getSalesHierarchy: (gcdCode: string) => Promise<SalesHierarchyResponse>;
    clearError: () => void;
}

export const useSalesHierarchy = (): UseSalesHierarchyReturn => {
    const [salesHierarchyData, setSalesHierarchyData] = useState<SalesHierarchyPerson[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Get sales hierarchy for a partner
     */
    const getSalesHierarchy = useCallback(async (gcdCode: string): Promise<SalesHierarchyResponse> => {
        setLoading(true);
        setError(null);

        try {
            const response = await partnerService.getSalesHierarchy(gcdCode);
            
            // Update local state with the fetched data
            if (response?.statusCode === 200 && response?.data?.data) {
                setSalesHierarchyData(response.data.data);
            }
            
            return response;
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch sales hierarchy';
            setError(errorMessage);
            console.error('Get sales hierarchy error:', err);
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

    return {
        salesHierarchyData,
        loading,
        error,
        getSalesHierarchy,
        clearError
    };
};

export default useSalesHierarchy;
