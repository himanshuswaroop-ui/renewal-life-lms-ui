// utils/api.ts
import { API_URLS } from "../constants/appConfig";
import type { RefreshTokenResponse } from "../types/auth";

const baseUrl = import.meta.env.VITE_RN_HEALTH_LMS_API_URL;

// Track if a refresh is in progress to prevent multiple simultaneous refresh calls
let isRefreshing = false;

/**
 * Clear all auth-related and app state: full localStorage and all JS-accessible cookies.
 * Use when refresh token is invalid/expired so the user gets a clean slate on redirect to login.
 * Note: HTTP-only cookies (e.g. refresh_token) cannot be cleared from JS; the server clears them on logout or they expire.
 */
function clearAuthAndStorage(): void {
    localStorage.clear();
    const cookies = document.cookie.split("; ");
    for (const cookie of cookies) {
        const name = cookie.split("=")[0].trim();
        if (name) {
            document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
        }
    }
}

/**
 * Refresh the access token using the HTTP-only refresh token cookie
 */
async function refreshAccessToken(): Promise<string | null> {
    if (isRefreshing) {
        // Wait for the ongoing refresh to complete
        return new Promise((resolve) => {
            const checkRefresh = setInterval(() => {
                if (!isRefreshing) {
                    clearInterval(checkRefresh);
                    resolve(localStorage.getItem("jwtToken"));
                }
            }, 100);
        });
    }

    isRefreshing = true;

    try {
        const refreshUrl = baseUrl + API_URLS.RN_HEALTH_LMS_API.REFRESH_TOKEN_API;
        const response = await fetch(refreshUrl, {
            method: "POST",
            credentials: "include", // Include cookies (refresh_token)
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) {
            // Refresh failed - clear all storage and redirect to login
            clearAuthAndStorage();
            window.location.href = "/login";
            throw new Error("Refresh token expired or invalid");
        }

        const data: RefreshTokenResponse = await response.json();
        const newToken = data?.data?.jwtToken;

        if (newToken) {
            localStorage.setItem("jwtToken", newToken);
            if (data?.data?.user) {
                localStorage.setItem("user", JSON.stringify(data.data.user));
            }
            return newToken;
        }

        throw new Error("No token in refresh response");
    } catch (error) {
        // Clear all storage on refresh failure
        clearAuthAndStorage();
        window.location.href = "/login";
        throw error;
    } finally {
        isRefreshing = false;
    }
}

/**
 * Check if a URL is an authentication endpoint that should not trigger token refresh
 */
function isAuthEndpoint(url: string): boolean {
    return url.includes("/user/login") ||
        url.includes("/user/zoho-login") ||
        url.includes("/user/refresh") ||
        url.includes("/user/logout");
}

async function getAuthHeaders(): Promise<HeadersInit> {
    const headers: HeadersInit = {
        "Content-Type": "application/json",
    };

    const token = localStorage.getItem("jwtToken");
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;
}

export async function get<T>(url: string, options: RequestInit = {}): Promise<T> {
    const headers = await getAuthHeaders();
    const response = await fetch(url, {
        method: "GET",
        headers: {
            ...headers,
            ...(options.headers || {}),
        },
        credentials: "include", // Include cookies for refresh token
        ...options,
    });

    // Handle 401 with refresh token logic
    if (response.status === 401) {
        // Don't refresh for auth endpoints (login, refresh, logout)
        if (isAuthEndpoint(url)) {
            return handleResponse<T>(response);
        }

        // Attempt to refresh token
        try {
            await refreshAccessToken();

            // Retry the original request with new token
            const newHeaders = await getAuthHeaders();
            const retryResponse = await fetch(url, {
                method: "GET",
                headers: {
                    ...newHeaders,
                    ...(options.headers || {}),
                },
                credentials: "include",
                ...options,
            });
            return handleResponse<T>(retryResponse);
        } catch (refreshError) {
            // Refresh failed - already redirected to login
            throw refreshError;
        }
    }

    return handleResponse<T>(response);
}

export async function post<T>(url: string, body: any, options: RequestInit = {}): Promise<T> {
    const headers = await getAuthHeaders();
    const response = await fetch(url, {
        method: "POST",
        headers: {
            ...headers,
            ...(options.headers || {}),
        },
        body: JSON.stringify(body),
        credentials: "include", // Include cookies for refresh token
        ...options,
    });

    // Handle 401 with refresh token logic
    if (response.status === 401) {
        // Don't refresh for auth endpoints (login, refresh, logout)
        if (isAuthEndpoint(url)) {
            return handleResponse<T>(response);
        }

        // Attempt to refresh token
        try {
            await refreshAccessToken();

            // Retry the original request with new token
            const newHeaders = await getAuthHeaders();
            const retryResponse = await fetch(url, {
                method: "POST",
                headers: {
                    ...newHeaders,
                    ...(options.headers || {}),
                },
                body: JSON.stringify(body),
                credentials: "include",
                ...options,
            });
            return handleResponse<T>(retryResponse);
        } catch (refreshError) {
            // Refresh failed - already redirected to login
            throw refreshError;
        }
    }

    return handleResponse<T>(response);
}

export async function put<T>(url: string, body: any, options: RequestInit = {}): Promise<T> {
    const headers = await getAuthHeaders();
    const response = await fetch(url, {
        method: "PUT",
        headers: {
            ...headers,
            ...(options.headers || {}),
        },
        body: JSON.stringify(body),
        credentials: "include", // Include cookies for refresh token
        ...options,
    });

    // Handle 401 with refresh token logic
    if (response.status === 401) {
        // Don't refresh for auth endpoints (login, refresh, logout)
        if (isAuthEndpoint(url)) {
            return handleResponse<T>(response);
        }

        try {
            await refreshAccessToken();
            const newHeaders = await getAuthHeaders();
            const retryResponse = await fetch(url, {
                method: "PUT",
                headers: {
                    ...newHeaders,
                    ...(options.headers || {}),
                },
                body: JSON.stringify(body),
                credentials: "include",
                ...options,
            });
            return handleResponse<T>(retryResponse);
        } catch (refreshError) {
            throw refreshError;
        }
    }

    return handleResponse<T>(response);
}

export async function patch<T>(url: string, body: any, options: RequestInit = {}): Promise<T> {
    const headers = await getAuthHeaders();
    const response = await fetch(url, {
        method: "PATCH",
        headers: {
            ...headers,
            ...(options.headers || {}),
        },
        body: JSON.stringify(body),
        credentials: "include", // Include cookies for refresh token
        ...options,
    });

    // Handle 401 with refresh token logic
    if (response.status === 401) {
        // Don't refresh for auth endpoints (login, refresh, logout)
        if (isAuthEndpoint(url)) {
            return handleResponse<T>(response);
        }

        try {
            await refreshAccessToken();
            const newHeaders = await getAuthHeaders();
            const retryResponse = await fetch(url, {
                method: "PATCH",
                headers: {
                    ...newHeaders,
                    ...(options.headers || {}),
                },
                body: JSON.stringify(body),
                credentials: "include",
                ...options,
            });
            return handleResponse<T>(retryResponse);
        } catch (refreshError) {
            throw refreshError;
        }
    }

    return handleResponse<T>(response);
}

// src/utils/api.ts

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        // 401 errors are handled in individual methods (get, post, etc.) with refresh logic
        // This function only handles non-401 errors
        if (response.status === 401) {
            // This should not be reached if refresh logic works correctly
            // But keep as fallback
            const errorText = await response.text();
            throw new Error(`HTTP ${response.status}: ${errorText}`);
        }

        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    return response.json() as Promise<T>;
}

export async function postFormData<T>(url: string, formData: FormData, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem("jwtToken");
    const headers: HeadersInit = {};
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        method: "POST",
        headers: {
            ...headers,
            ...(options.headers || {}),
        },
        body: formData, // Don't stringify FormData
        credentials: "include", // Include cookies for refresh token
        ...options,
    });

    // Handle 401 with refresh token logic
    if (response.status === 401) {
        // Don't refresh for auth endpoints (login, refresh, logout)
        if (isAuthEndpoint(url)) {
            return handleResponse<T>(response);
        }

        try {
            await refreshAccessToken();
            const newToken = localStorage.getItem("jwtToken");
            const newHeaders: HeadersInit = {};
            if (newToken) {
                newHeaders["Authorization"] = `Bearer ${newToken}`;
            }
            const retryResponse = await fetch(url, {
                method: "POST",
                headers: {
                    ...newHeaders,
                    ...(options.headers || {}),
                },
                body: formData,
                credentials: "include",
                ...options,
            });
            return handleResponse<T>(retryResponse);
        } catch (refreshError) {
            throw refreshError;
        }
    }

    return handleResponse<T>(response);
}