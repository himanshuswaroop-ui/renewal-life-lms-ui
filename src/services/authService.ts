// Authentication Service Layer

// import { post } from "../utils/api";
import { API_URLS } from "../constants/appConfig";
import type { LoginResponse, RefreshTokenResponse } from "../types/auth";

interface TokenLoginRequest {
    token: string;
}

class AuthService {
    private baseUrl = import.meta.env.VITE_LIFE_LMS_API_URL;

    /** 
     * Login with Google access token
     * Note: Uses credentials: 'include' to receive refresh_token cookie
     */
    async loginWithGoogle(accessToken: string): Promise<LoginResponse['data']> {
        try {
            const loginApiUrl = this.baseUrl + API_URLS.LIFE_LMS_API.LOGIN_API;
            const requestData: TokenLoginRequest = {
                token: accessToken
            };

            // Use fetch directly with credentials for login to receive refresh_token cookie
            const response = await fetch(loginApiUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestData),
                credentials: "include", // Required to receive refresh_token cookie
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Login failed: ${errorText}`);
            }

            const loginResponse: LoginResponse = await response.json();
            this.storeAuthData(loginResponse?.data);
            return loginResponse?.data;
        } catch (error) {
            console.error("Google login failed:", error);
            throw error;
        }
    }

    /** Local development only: log in by email (the API refuses this outside local dev). */
    async loginWithDevEmail(email: string): Promise<LoginResponse['data']> {
        const response = await fetch(this.baseUrl + API_URLS.LIFE_LMS_API.DEV_LOGIN_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
            credentials: "include",
        });
        if (!response.ok) {
            throw new Error(response.status === 404 ? "No user with that email" : `Login failed (${response.status})`);
        }
        const loginResponse: LoginResponse = await response.json();
        this.storeAuthData(loginResponse?.data);
        return loginResponse?.data;
    }

    /**
     * Login with Zoho authorization code (backend exchanges code for token)
     * Note: Uses credentials: 'include' to receive refresh_token cookie
     */
    async loginWithZoho(code: string): Promise<LoginResponse['data']> {
        try {
            const zohoLoginUrl = this.baseUrl + API_URLS.LIFE_LMS_API.ZOHO_LOGIN_API;
            const requestData = { token: code };

            // Use fetch directly with credentials for login to receive refresh_token cookie
            const response = await fetch(zohoLoginUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestData),
                credentials: "include", // Required to receive refresh_token cookie
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Zoho login failed: ${errorText}`);
            }

            const loginResponse: LoginResponse = await response.json();
            this.storeAuthData(loginResponse?.data);
            return loginResponse?.data;
        } catch (error) {
            console.error("Zoho login failed:", error);
            throw error;
        }
    }

    /**
     * Refresh access token using HTTP-only refresh_token cookie
     * This is called automatically by the API client on 401 errors
     */
    async refreshToken(): Promise<RefreshTokenResponse['data']> {
        try {
            const refreshUrl = this.baseUrl + API_URLS.LIFE_LMS_API.REFRESH_TOKEN_API;

            // Use fetch directly with credentials to send refresh_token cookie
            const response = await fetch(refreshUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include", // Required to send refresh_token cookie
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Token refresh failed: ${errorText}`);
            }

            const refreshResponse: RefreshTokenResponse = await response.json();

            // Update stored token and user data
            if (refreshResponse?.data?.jwtToken) {
                localStorage.setItem("jwtToken", refreshResponse.data.jwtToken);
            }
            if (refreshResponse?.data?.user) {
                localStorage.setItem("user", JSON.stringify(refreshResponse.data.user));
            }

            return refreshResponse.data;
        } catch (error) {
            console.error("Token refresh failed:", error);
            // Clear auth data on refresh failure
            this.clearAuthData();
            throw error;
        }
    }

    /**
     * Store authentication data in localStorage
     */
    private storeAuthData(authData: LoginResponse['data']): void {
        localStorage.setItem("jwtToken", authData.jwtToken);
        localStorage.setItem("user", JSON.stringify(authData.user));
        if (authData.permissions) {
            localStorage.setItem("permissions", JSON.stringify(authData.permissions));
        }
    }

    /**
     * Clear authentication data from localStorage
     */
    private clearAuthData(): void {
        localStorage.removeItem("jwtToken");
        localStorage.removeItem("user");
        localStorage.removeItem("permissions");
    }

    /**
     * Get stored JWT token
     */
    getToken(): string | null {
        return localStorage.getItem("jwtToken");
    }

    /**
     * Get stored user data
     */
    getUser(): any | null {
        const userData = localStorage.getItem("user");
        return userData ? JSON.parse(userData) : null;
    }

    /**
     * Get stored permissions
     */
    getPermissions(): any[] | null {
        const permissions = localStorage.getItem("permissions");
        return permissions ? JSON.parse(permissions) : null;
    }

    /**
     * Check if user is authenticated
     */
    isAuthenticated(): boolean {
        const token = this.getToken();
        return !!token;
    }

    /**
     * Logout user - calls API endpoint and clears local storage
     * The backend will clear the refresh_token cookie
     */
    async logout(): Promise<void> {
        try {
            const token = this.getToken();
            if (!token) {
                // No token, just clear local storage
                this.clearAuthData();
                return;
            }

            const logoutUrl = this.baseUrl + API_URLS.LIFE_LMS_API.LOGOUT_API;

            // Call logout API with Authorization header
            const response = await fetch(logoutUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                credentials: "include", // Required to clear refresh_token cookie
            });

            // Clear local storage regardless of API response
            this.clearAuthData();

            if (!response.ok) {
                const errorText = await response.text();
                console.warn("Logout API call failed:", errorText);
                // Still proceed with clearing local storage
            }
        } catch (error) {
            console.error("Logout failed:", error);
            // Still clear local storage even if API call fails
            this.clearAuthData();
        }
    }

    /**
     * Get authorization header for API calls
     */
    getAuthHeader(): Record<string, string> {
        const token = this.getToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
    }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
