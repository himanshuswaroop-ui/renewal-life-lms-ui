// Custom Hook for Partner Management

import { useState, useCallback } from 'react';
import partnerService from '../services/partnerService';
import type { PartnerData, PartnerListingRequest, PartnerListingResponse, DispositionItem, SubDispositionItem, UserItem, FollowUpItem } from '../services/partnerService';
import { LIMIT_TYPES_MAPPING } from '../constants/appConfig';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { setPartnerListingPage, resetPartnerListingPage } from '../features/partner/partnerSlice';

interface UsePartnerReturn {
    // State
    partners: PartnerData[];
    selectedPartner: PartnerData | null;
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
    getPartnerListing: (requestData: PartnerListingRequest) => Promise<void>;
    selectPartner: (partner: PartnerData) => void;
    clearSelectedPartner: () => void;
    changePage: (page: number) => void;
    clearError: () => void;
    clearAllPartners: () => void;
    getDispositionList: (dispositionType: string) => Promise<void>;
    getSubDispositionList: (dialerId: number, dialerStatusId: number) => Promise<void>;
    getUserList: () => Promise<void>;
    getFollowUpList: (userId: number) => Promise<void>;
}

export const usePartner = (): UsePartnerReturn => {
    const dispatch = useAppDispatch();
    const page = useAppSelector((state) => state.partner.partnerListingPage);

    const [partners, setPartners] = useState<PartnerData[]>([]);
    const [selectedPartner, setSelectedPartner] = useState<PartnerData | null>(null);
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
    const getPartnerListing = useCallback(async (requestData: PartnerListingRequest) => {
        setLoading(true);
        setError(null);

        try {
            const response: PartnerListingResponse = await partnerService.getPartnerListing(requestData);
            setPartners(response?.data?.data);
            setTotal(response?.data?.total);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to fetch partner listing';
            setError(errorMessage);
            console.error('Partner listing error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Select partner
     */
    const selectPartner = useCallback((partner: PartnerData) => {
        setSelectedPartner(partner);
    }, []);

    /**
     * Clear selected partner
     */
    const clearSelectedPartner = useCallback(() => {
        setSelectedPartner(null);
    }, []);

    /**
     * Change page
     */
    const changePage = useCallback((newPage: number) => {
        dispatch(setPartnerListingPage(newPage));
    }, [dispatch]);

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
        setPartners([]);
        setTotal(0);
        dispatch(resetPartnerListingPage());
    }, [dispatch]);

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
    const getFollowUpList = useCallback(async (userId: number) => {
        setFollowUpsLoading(true);
        setFollowUpsError(null);

        try {
            const followUpData = await partnerService.getFollowUpList(userId);
            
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
        partners,
        selectedPartner,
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
        getPartnerListing,
        selectPartner,
        clearSelectedPartner,
        changePage,
        clearError,
        clearAllPartners,
        getDispositionList,
        getSubDispositionList,
        getUserList,
        getFollowUpList
    };
};

export default usePartner;