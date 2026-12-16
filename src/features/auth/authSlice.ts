import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface User {
    userId: number;
    email: string;
    firstName: string;
    lastName: string;
    roleName: string;
}

interface AuthState {
    user: User | null;
}

const initialState: AuthState = {
    user: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginFunc: (state, action: PayloadAction<User>) => {
            state.user = action.payload;
        },
        logoutFunc: (state) => {
            state.user = null;
        },
    },
});

export const { loginFunc, logoutFunc } = authSlice.actions; 
export default authSlice.reducer;
