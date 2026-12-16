// Hook to manage partner cases (leads) for PartnerDetails

import { useCallback, useState } from 'react';
import partnerService from '../services/partnerService';
import type { PartnerCasesRequest, PartnerCasesResponse } from '../services/partnerService';
import type { LeadRow } from '../types/partnerDetails';

interface UsePartnerCasesReturn {
    rows: LeadRow[];
    total: number;
    loading: boolean;
    error: string | null;
    page: number;
    limit: number;
    setPage: (page: number) => void;
    setLimit: (limit: number) => void;
    fetchCases: (request: PartnerCasesRequest) => Promise<void>;
    clearRows: () => void;
}

export default function usePartnerCases(): UsePartnerCasesReturn {
    const [rows, setRows] = useState<LeadRow[]>([]);
    const [total, setTotal] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState<number>(0);
    const [limit, setLimit] = useState<number>(10);

    const fetchCases = useCallback(async (request: PartnerCasesRequest) => {
        setLoading(true);
        setError(null);
        try {
            const resp: PartnerCasesResponse = await partnerService.getPartnerCases(request);
            const mapped: LeadRow[] = (resp?.data?.data || []).map((item: any) => ({
                request_id: item.request_id,
                lead_id: item.lead_id,
                customer_name: item.customer_name,
                policy_no: item.policy_no,
                expiry_date: item.expiry_date,
                insurer_name: item.insurer_name,
                policy_type: item.policy_type,
                plan_name: item.plan_name,
                lead_step_url: item.lead_step_url,
                sum_assured: item.sum_assured,
                tenure: item.tenure,
                pre_premium: item.pre_premium,
                previous_premium: item.pre_premium,
                lead_step_name: item.lead_step_name,
                dialer_status: item.dialer_status,
                dialer_sub_status: item.dialer_sub_status,
                disposition: item.disposition,
                visit_id: item.visit_id,
                policy_status: item.policy_status,
            }));
            setRows(mapped);
            setTotal(resp?.data?.total || 0);
        } catch (err) {
            const msg = err instanceof Error ? err.message : 'Failed to fetch partner cases';
            setError(msg);
            console.error('Partner cases error:', err);
            // Clear rows on error
            setRows([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    }, []);

    const clearRows = useCallback(() => {
        setRows([]);
        setTotal(0);
        setError(null);
    }, []);

    return {
        rows,
        total,
        loading,
        error,
        page,
        limit,
        setPage,
        setLimit,
        fetchCases,
        clearRows,
    };
}


