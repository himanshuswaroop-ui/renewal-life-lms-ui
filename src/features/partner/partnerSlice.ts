import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { PartnerData, DispositionItem, SubDispositionItem, UserItem, FollowUpItem } from '../../services/partnerService';

interface PartnerState {
    partnerListingPage: number;
    selectedPartner: PartnerData | null;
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
}

// Helper functions for localStorage
const getStoredPartner = (): PartnerData | null => {
    try {
        const stored = localStorage.getItem('selectedPartner');
        return stored ? JSON.parse(stored) : null;
    } catch (error) {
        console.error('Error parsing stored partner:', error);
        return null;
    }
};

const initialState: PartnerState = {
    partnerListingPage: 1,
    selectedPartner: getStoredPartner(),
    dispositions: [],
    dispositionsLoading: false,
    dispositionsError: null,
    subDispositions: [],
    subDispositionsLoading: false,
    subDispositionsError: null,
    users: [],
    usersLoading: false,
    usersError: null,
    followUps: [],
    followUpsLoading: false,
    followUpsError: null,
};

const partnerSlice = createSlice({
    name: 'partner',
    initialState,
    reducers: {
        setSelectedPartner: (state, action: PayloadAction<PartnerData>) => {
            state.selectedPartner = action.payload;
            // Persist to localStorage
            try {
                localStorage.setItem('selectedPartner', JSON.stringify(action.payload));
            } catch (error) {
                console.error('Error storing partner to localStorage:', error);
            }
        },
        clearSelectedPartner: (state) => {
            state.selectedPartner = null;
            // Remove from localStorage
            try {
                localStorage.removeItem('selectedPartner');
            } catch (error) {
                console.error('Error removing partner from localStorage:', error);
            }
        },
        setDispositions: (state, action: PayloadAction<DispositionItem[]>) => {
            state.dispositions = action.payload;
            state.dispositionsLoading = false;
            state.dispositionsError = null;
        },
        setDispositionsLoading: (state) => {
            state.dispositionsLoading = true;
            state.dispositionsError = null;
        },
        setDispositionsError: (state, action: PayloadAction<string>) => {
            state.dispositionsError = action.payload;
            state.dispositionsLoading = false;
        },
        setSubDispositions: (state, action: PayloadAction<SubDispositionItem[]>) => {
            state.subDispositions = action.payload;
            state.subDispositionsLoading = false;
            state.subDispositionsError = null;
        },
        setSubDispositionsLoading: (state) => {
            state.subDispositionsLoading = true;
            state.subDispositionsError = null;
        },
        setSubDispositionsError: (state, action: PayloadAction<string>) => {
            state.subDispositionsError = action.payload;
            state.subDispositionsLoading = false;
        },
        setUsers: (state, action: PayloadAction<UserItem[]>) => {
            state.users = action.payload;
            state.usersLoading = false;
            state.usersError = null;
        },
        setUsersLoading: (state) => {
            state.usersLoading = true;
            state.usersError = null;
        },
        setUsersError: (state, action: PayloadAction<string>) => {
            state.usersError = action.payload;
            state.usersLoading = false;
        },
        setFollowUps: (state, action: PayloadAction<FollowUpItem[]>) => {
            state.followUps = action.payload;
            state.followUpsLoading = false;
            state.followUpsError = null;
        },
        setFollowUpsLoading: (state) => {
            state.followUpsLoading = true;
            state.followUpsError = null;
        },
        setFollowUpsError: (state, action: PayloadAction<string>) => {
            state.followUpsError = action.payload;
            state.followUpsLoading = false;
        },
        setPartnerListingPage: (state, action: PayloadAction<number>) => {
            state.partnerListingPage = action.payload;
        },
        resetPartnerListingPage: (state) => {
            state.partnerListingPage = 1;
        },
    },
});

export const {
    setSelectedPartner,
    clearSelectedPartner,
    setDispositions,
    setDispositionsLoading,
    setDispositionsError,
    setSubDispositions,
    setSubDispositionsLoading,
    setSubDispositionsError,
    setUsers,
    setUsersLoading,
    setUsersError,
    setFollowUps,
    setFollowUpsLoading,
    setFollowUpsError,
    setPartnerListingPage,
    resetPartnerListingPage,
} = partnerSlice.actions;

export default partnerSlice.reducer;