import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { DispositionItem, SubDispositionItem, UserItem, FollowUpItem } from '../../services/partnerService';
import type { LeadData } from '../../types/customerListing';

interface LeadState {
    customerB2CListingPage: number;
    selectedLeadData: LeadData | null;
    /** Lead stage from case-details API (1–5); 0 when not returned. Used to filter customer disposition list. */
    caseStage: number;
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
const getStoredLeadData = (): LeadData | null => {
    try {
        const stored = localStorage.getItem('selectedLeadDataB2C');
        return stored ? JSON.parse(stored) : null;
    } catch (error) {
        console.error('Error parsing stored lead data:', error);
        return null;
    }
};

const initialState: LeadState = {
    customerB2CListingPage: 1,
    selectedLeadData: getStoredLeadData(),
    caseStage: 0,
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

const customerB2CSlice = createSlice({
    name: 'customerB2C',
    initialState,
    reducers: {
        setSelectedLeadData: (state, action: PayloadAction<LeadData>) => {
            state.selectedLeadData = action.payload;
            // Persist to localStorage
            try {
                localStorage.setItem('selectedLeadDataB2C', JSON.stringify(action.payload));
            } catch (error) {
                console.error('Error storing lead data to localStorage:', error);
            }
        },
        clearSelectedLeadData: (state) => {
            state.selectedLeadData = null;
            // Remove from localStorage
            try {
                localStorage.removeItem('selectedLeadDataB2C');
            } catch (error) {
                console.error('Error removing lead data from localStorage:', error);
            }
        },
        setCaseStage: (state, action: PayloadAction<number>) => {
            state.caseStage = action.payload;
        },
        setCustomerB2CListingPage: (state, action: PayloadAction<number>) => {
            state.customerB2CListingPage = action.payload;
        },
        resetCustomerB2CListingPage: (state) => {
            state.customerB2CListingPage = 1;
        },
    },
});

export const {
    setSelectedLeadData,
    clearSelectedLeadData,
    setCustomerB2CListingPage,
    resetCustomerB2CListingPage,
    setCaseStage,
} = customerB2CSlice.actions;

export default customerB2CSlice.reducer;

