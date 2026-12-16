import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import partnerReducer from '../features/partner/partnerSlice';
import customerB2BReducer from '../features/customer/customerB2BSlice';
import customerB2CReducer from '../features/customer/customerB2CSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        partner: partnerReducer,
        customerB2B: customerB2BReducer,
        customerB2C: customerB2CReducer,
    },
});

// Types for hooks
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
