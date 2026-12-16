// Date formatting helper
export function formatDate(date: Date, format: string): string {
    const options: Intl.DateTimeFormatOptions = {};

    if (format.includes("d")) options.day = "2-digit";
    if (format.includes("lm")) options.month = "long";
    if (format.includes("Y")) options.year = "numeric";

    return new Intl.DateTimeFormat("en-US", options).format(date);
}

// LocalStorage helper
export function fetchLocalStorage(key: string, fallback: any = null): any {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
}

export function setLocalStorageItem(key: string, value: any): void {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        console.error("Error setting localStorage", key, value);
    }
}

// Time range checker
export function isInTimeRange(loginTime: string, startOfDay: string): boolean {
    const login = new Date(loginTime).getTime();
    const start = new Date(startOfDay).getTime();
    return login >= start;
}

// Filter persistence utilities (using sessionStorage for back navigation only)
export const savePartnerListingFilters = (filters: any) => {
    setLocalStorageItem('partnerListingFilters', filters);
    // Set a flag to indicate filters were saved for back navigation
    setLocalStorageItem('partnerListingFiltersSaved', true);
};

export const loadPartnerListingFilters = () => {
    const savedFlag = fetchLocalStorage('partnerListingFiltersSaved', false);
    if (savedFlag) {
        return fetchLocalStorage('partnerListingFilters', null);
    }
    return null;
};

export const clearPartnerListingFilters = () => {
    try {
        localStorage.removeItem('partnerListingFilters');
        localStorage.removeItem('partnerListingFiltersSaved');
    } catch {
        console.error("Error clearing partnerListingFilters from localStorage");
    }
};

// Navigation tracking utilities
export const setNavigatingToPartnerDetails = () => {
    setLocalStorageItem('navigatingToPartnerDetails', true);
};

export const isNavigatingBackFromPartnerDetails = () => {
    const flag = fetchLocalStorage('navigatingToPartnerDetails', false);
    if (flag) {
        // Clear the flag after checking
        try {
            localStorage.removeItem('navigatingToPartnerDetails');
        } catch {
            console.error("Error clearing navigation flag");
        }
        return true;
    }
    return false;
};

// Customer filter persistence utilities
export const saveCustomerListingFilters = (filters: any) => {
    setLocalStorageItem('customerListingFilters', filters);
    // Set a flag to indicate filters were saved for back navigation
    setLocalStorageItem('customerListingFiltersSaved', true);
};

export const loadCustomerListingFilters = () => {
    const savedFlag = fetchLocalStorage('customerListingFiltersSaved', false);
    if (savedFlag) {
        return fetchLocalStorage('customerListingFilters', null);
    }
    return null;
};

export const clearCustomerListingFilters = () => {
    try {
        localStorage.removeItem('customerListingFilters');
        localStorage.removeItem('customerListingFiltersSaved');
    } catch {
        console.error("Error clearing customerListingFilters from localStorage");
    }
};

// Customer navigation tracking utilities
export const setNavigatingToCustomerDetails = () => {
    setLocalStorageItem('navigatingToCustomerDetails', true);
};

export const isNavigatingBackFromCustomerDetails = () => {
    const flag = fetchLocalStorage('navigatingToCustomerDetails', false);
    if (flag) {
        // Clear the flag after checking
        try {
            localStorage.removeItem('navigatingToCustomerDetails');
        } catch {
            console.error("Error clearing navigation flag");
        }
        return true;
    }
    return false;
};
