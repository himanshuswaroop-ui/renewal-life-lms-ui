// Custom Hook for Partner Management

import { useState, useCallback } from 'react';
import partnerService from '../services/partnerService';
import customerService from '../services/customerService';
import type { DispositionItem, SubDispositionItem, UserItem, FollowUpItem } from '../services/partnerService';
import { BUSINESS_MAPPING, FOLLOW_TYPE_MAPPING, LIMIT_TYPES_MAPPING } from '../constants/appConfig';
import type { CustomerListingRequest, CustomerListingResponse, LeadData } from '../types/customerListing';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { setCustomerB2BListingPage, resetCustomerB2BListingPage } from '../features/customer/customerB2BSlice';
import { setCustomerB2CListingPage, resetCustomerB2CListingPage } from '../features/customer/customerB2CSlice';

interface UseCustomerB2BReturn {
    // State
    leads: LeadData[];
    selectedLeadData: LeadData | null;
    loading: boolean;
    error: string | null;
    total: number;
    page: number;
    limit: number;
    dispositions: DispositionItem[];
    dispositionsLoading: boolean;
    dispositionsError: string | null;
    subDispositions: SubDispositionItem[];
    subDispositionsLoading: boolean;
    subDispositionsError: string | null;
    users: UserItem[];
    usersLoading: boolean;
    usersError: string | null;
    followUps: FollowUpItem[];
    followUpsLoading: boolean;
    followUpsError: string | null;

    // Actions
    getLeadListing: (requestData: CustomerListingRequest) => Promise<void>;
    selectLead: (lead: LeadData) => void;
    clearSelectedLead: () => void;
    changePage: (page: number) => void;
    clearError: () => void;
    clearAllPartners: () => void;
    getDispositionList: (dispositionType: string) => Promise<void>;
    getSubDispositionList: (dialerId: number, dialerStatusId: number) => Promise<void>;
    getUserList: () => Promise<void>;
    getFollowUpList: (userId: number, businessType?: string, dealerId?: number) => Promise<void>;
}

export const useCustomerB2B = (businessType?: 'B2B' | 'B2C'): UseCustomerB2BReturn => {
    const dispatch = useAppDispatch();
    const b2bPage = useAppSelector((state) => state.customerB2B.customerB2BListingPage);
    const b2cPage = useAppSelector((state) => state.customerB2C.customerB2CListingPage);
    const page = businessType === 'B2C' ? b2cPage : b2bPage;

    const [leads, setLeads] = useState<LeadData[]>([]);
    const [selectedLeadData, setSelectedLeadData] = useState<LeadData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [total, setTotal] = useState(0);
    const [limit] = useState(LIMIT_TYPES_MAPPING.LIMIT_100);
    const [dispositions, setDispositions] = useState<DispositionItem[]>([]);
    const [dispositionsLoading, setDispositionsLoading] = useState(false);
    const [dispositionsError, setDispositionsError] = useState<string | null>(null);
    const [subDispositions, setSubDispositions] = useState<SubDispositionItem[]>([]);
    const [subDispositionsLoading, setSubDispositionsLoading] = useState(false);
    const [subDispositionsError, setSubDispositionsError] = useState<string | null>(null);
    const [users, setUsers] = useState<UserItem[]>([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [usersError, setUsersError] = useState<string | null>(null);
    const [followUps, setFollowUps] = useState<FollowUpItem[]>([]);
    const [followUpsLoading, setFollowUpsLoading] = useState(false);
    const [followUpsError, setFollowUpsError] = useState<string | null>(null);

    /**
     * Get partner listing with filters
     */
    const getLeadListing = useCallback(async (requestData: CustomerListingRequest) => {
        setLoading(true);
        setError(null);

        try {
            const response: CustomerListingResponse = await customerService.getCustomerListing(requestData);
            const rawLeads = response?.data?.data || [];
            const seen = new Set<string>();
            const getLeadKey = (lead: LeadData, fallbackIndex: number) =>
                lead.lead_id?.toString()
                || lead.request_id
                || lead.policy_number
                || `${lead.proposer_name || ''}-${fallbackIndex}`;
            const uniqueLeads = rawLeads.filter((lead, index) => {
                const key = getLeadKey(lead, index);
                if (seen.has(key)) {
                    return false;
                }
                seen.add(key);
                return true;
            });

            setLeads(uniqueLeads);
            setTotal(response?.data?.total || uniqueLeads.length || 0);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch customer listing';
            setError(errorMessage);
            console.error('Customer listing error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Select lead
     */
        const selectLead = useCallback((partner: LeadData) => {
        setSelectedLeadData(partner);
    }, []);

    /**
     * Clear selected lead
     */
    const clearSelectedLead = useCallback(() => {
        setSelectedLeadData(null);
    }, []);

    /**
     * Change page
     */
    const changePage = useCallback((newPage: number) => {
        if (businessType === 'B2C') {
            dispatch(setCustomerB2CListingPage(newPage));
        } else {
            dispatch(setCustomerB2BListingPage(newPage));
        }
    }, [dispatch, businessType]);

    /**
     * Clear error state
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    /**
     * Clear all partners
     */
    const clearAllPartners = useCallback(() => {
        setLeads([]);
        setTotal(0);
        if (businessType === 'B2C') {
            dispatch(resetCustomerB2CListingPage());
        } else {
            dispatch(resetCustomerB2BListingPage());
        }
    }, [dispatch, businessType]);

    /**
     * Get disposition list
     */
    const getDispositionList = useCallback(async (dispositionType: string) => {
        setDispositionsLoading(true);
        setDispositionsError(null);

        try {
            const dispositionData = await partnerService.getDispositionList(dispositionType);
            setDispositions(dispositionData);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch disposition list';
            setDispositionsError(errorMessage);
            console.error('Disposition list error:', err);
        } finally {
            setDispositionsLoading(false);
        }
    }, []);

    /**
     * Get sub-disposition list based on selected disposition
     */
    const getSubDispositionList = useCallback(async (dialerId: number, dialerStatusId: number) => {
        setSubDispositionsLoading(true);
        setSubDispositionsError(null);

        try {
            const subDispositionData = await partnerService.getSubDispositionList(dialerId, dialerStatusId);
            setSubDispositions(subDispositionData);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch sub-disposition list';
            setSubDispositionsError(errorMessage);
            console.error('Sub-disposition list error:', err);
        } finally {
            setSubDispositionsLoading(false);
        }
    }, []);

    /**
     * Get user list for assigned to dropdown
     */
    const getUserList = useCallback(async () => {
        setUsersLoading(true);
        setUsersError(null);

        try {
            const userData = await partnerService.getUserList();
            setUsers(userData);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch user list';
            setUsersError(errorMessage);
            console.error('User list error:', err);
        } finally {
            setUsersLoading(false);
        }
    }, []);

    /**
     * Get follow-up list for FollowUpSection
     */
    const getFollowUpList = useCallback(async (userId: number, businessType?: string, dealerId?: number) => {
        setFollowUpsLoading(true);
        setFollowUpsError(null);

        try {
            const businessTypeValue = businessType || BUSINESS_MAPPING.name.B2B;
            const followupType = FOLLOW_TYPE_MAPPING.CUSTOMER;
            const followUpData = await partnerService.getFollowUpList(userId, followupType, businessTypeValue, dealerId);

            setFollowUps(followUpData);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch follow-up list';
            setFollowUpsError(errorMessage);
            console.error('Follow-up list error:', err);
        } finally {
            setFollowUpsLoading(false);
        }
    }, []);

    return {
        // State
        leads,
        selectedLeadData,
        loading,
        error,
        total,
        page,
        limit,
        dispositions,
        dispositionsLoading,
        dispositionsError,
        subDispositions,
        subDispositionsLoading,
        subDispositionsError,
        users,
        usersLoading,
        usersError,
        followUps,
        followUpsLoading,
        followUpsError,

        // Actions
        getLeadListing,
        selectLead,
        clearSelectedLead,
        changePage,
        clearError,
        clearAllPartners,
        getDispositionList,
        getSubDispositionList,
        getUserList,
        getFollowUpList
    };
};

export default useCustomerB2B;