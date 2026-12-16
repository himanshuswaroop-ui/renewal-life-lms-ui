// Custom Hook for Authentication

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import type { LoginResponse } from '../types/auth';
/** Where every user lands after login (Phase 1: direct-customer leads only). */
const HOME_PATH = '/customer-listing-b2c';

interface UseAuthReturn {
    user: any | null;
    loading: boolean;
    error: string | null;
    isAuthenticated: boolean;
    login: (accessToken: string) => Promise<void>;
    loginWithZoho: (code: string) => Promise<void>;
    loginWithDevEmail: (email: string) => Promise<void>;
    logout: () => Promise<void>;
    clearError: () => void;
}

export const useAuth = (): UseAuthReturn => {
    const [user, setUser] = useState<any | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();

    // Initialize user from localStorage on mount
    useEffect(() => {
        const storedUser = authService.getUser();
        if (storedUser) {
            setUser(storedUser);
        }
    }, []);

    /**
     * Login with Google access token
     */
    const login = useCallback(async (accessToken: string) => {
        setLoading(true);
        setError(null);

        try {
            const response: LoginResponse['data'] = await authService.loginWithGoogle(accessToken);
            setUser(response.user);


            // Phase 1: every role starts on the customer listing.
            navigate(HOME_PATH);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Login failed';
            setError(errorMessage);
            console.error('Login error:', err);
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    /** Local development only: log in by email. */
    const loginWithDevEmail = useCallback(async (email: string) => {
        setLoading(true);
        setError(null);
        try {
            const response: LoginResponse['data'] = await authService.loginWithDevEmail(email);
            setUser(response.user);
            navigate(HOME_PATH);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login failed');
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    /**
     * Login with Zoho authorization code
     */
    const loginWithZoho = useCallback(async (code: string) => {
        setLoading(true);
        setError(null);
        try {
            const response: LoginResponse['data'] = await authService.loginWithZoho(code);
            setUser(response.user);
            // Phase 1: every role starts on the customer listing.
            navigate(HOME_PATH);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Zoho login failed';
            setError(errorMessage);
            console.error('Zoho login error:', err);
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    /**
     * Logout user - calls API endpoint and clears local state
     */
    const logout = useCallback(async () => {
        setLoading(true);
        try {
            await authService.logout();
            setUser(null);
            setError(null);
            navigate('/login');
        } catch (err) {
            // Even if API call fails, clear local state and redirect
            setUser(null);
            setError(null);
            navigate('/login');
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    /**
     * Clear error state
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    /**
     * Check if user is authenticated
     */
    const isAuthenticated = authService.isAuthenticated();

    return {
        user,
        loading,
        error,
        isAuthenticated,
        login,
        loginWithZoho,
        loginWithDevEmail,
        logout,
        clearError
    };
};

export default useAuth;
