import React, { useState, useEffect, useCallback } from "react";
import "../css/pages/customer-listing.css";
import { useCustomerB2B } from "../hooks/useCustomerB2B";
// Import Redux for syncing selected customer
import { useAppDispatch } from "../app/hooks";
import { setSelectedLeadData, resetCustomerB2CListingPage } from "../features/customer/customerB2CSlice";
import { isNavigatingBackFromCustomerDetails } from "../utils";
import FollowUpSection from "../components/customer-listing/FollowUpSection";
import FilterSection from "../components/customer-listing/FilterSection";
import CustomerTable from "../components/customer-listing/CustomerTable";
import Pagination from "../components/customer-listing/Pagination";
import AllFiltersModal from "../components/customer-listing/AllFiltersModal";
import { fetchLocalStorage } from "../utils";
import { ROLE_TYPES_MAPPING, USER_ROLE_NAME_MAPPING } from "../constants/appConfig";
import RightArrow from "../images/chevron-right.svg";
import refreshIcon from "../images/refresh.png";
import { IconButton } from "@mui/material";
import type { CustomerListingRequest } from "../types/customerListing";

const CustomerB2CListing: React.FC = () => {
    const dispatch = useAppDispatch(); // For Redux dispatch

    // Use customer hook for local state management (same pattern as useAuth)
    const {
        leads,
        loading,
        error,
        total,
        page,
        limit,
        selectedLeadData,
        getLeadListing,
        changePage,
        selectLead
    } = useCustomerB2B("B2C");


    // Filter states - will be managed by FilterSection component
    const [filters, setFilters] = useState({
        expiryDateFrom: "",
        expiryDateTo: "",
        assignedTo: "",
        disposition: "",
        subDisposition: "",
        status: "",
        ragFilter: "",
        followupDateFrom: "",
        followupDateTo: "",
        updatedDateFrom: "",
        updatedDateTo: "",
        searchTerm: "",
        callAttempts: "",
        callGap: "",
        leadSource: "",
        botQualifiedOutcome: [] as number[],
    });

    const [loggedInUserData] = useState<any>(fetchLocalStorage("user", {}));
    const isCurrRenewalAdvisor = loggedInUserData.roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR.toLowerCase() || loggedInUserData.roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER.toLowerCase() || loggedInUserData.roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_CUSTOMER_B2C.toLowerCase();

    // Modal state
    const [showAllFiltersModal, setShowAllFiltersModal] = useState(false);
    
    // Key for resetting FilterSection
    const [filterSectionKey, setFilterSectionKey] = useState(0);
    
    // Refresh trigger for FollowUpSection
    const [followUpRefreshTrigger, setFollowUpRefreshTrigger] = useState<number>(0);

    // Handle filter changes from FilterSection
    const handleFiltersChange = useCallback((newFilters: any) => {
        setFilters((prev) => ({
            ...prev,
            ...newFilters,
        }));
    }, []);

    const handleCallFiltersChange = useCallback((callFilters: { callAttempts: string; callGap: string; leadSource?: string; botQualifiedOutcome?: number[] }) => {
        setFilters((prev) => ({
            ...prev,
            ...callFilters,
        }));
    }, []);

    // Handle show all filters modal
    const handleShowAllFiltersModal = useCallback(() => {
        setShowAllFiltersModal(true);
    }, []);

    // Handle apply filters from modal
    const handleApplyFiltersFromModal = useCallback((modalFilters: any) => {
        setFilters((prev) => ({
            ...prev,
            followupDateFrom: modalFilters.followupDateFrom,
            followupDateTo: modalFilters.followupDateTo,
            updatedDateFrom: modalFilters.updatedDateFrom,
            updatedDateTo: modalFilters.updatedDateTo,
            ragFilter: modalFilters.ragFilter,
            callAttempts: modalFilters.callAttempts,
            callGap: modalFilters.callGap,
            leadSource: modalFilters.leadSource,
            botQualifiedOutcome: Array.isArray(modalFilters.botQualifiedOutcome)
                ? modalFilters.botQualifiedOutcome
                : [],
        }));
    }, []);

    // Get default date range (first day of month to last day of month)
    const getDefaultDateRange = useCallback(() => {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        // Format dates in local timezone to avoid UTC conversion issues
        const formatDate = (date: Date): string => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, "0");
            const day = String(date.getDate()).padStart(2, "0");
            return `${year}-${month}-${day}`;
        };

        return {
            from: formatDate(firstDay),
            to: formatDate(lastDay),
        };
    }, []);

    // Handle refresh - reset to default filters and fetch data
    const handleRefresh = useCallback(async () => {
        const defaultDates = getDefaultDateRange();
        const defaultFilters = {
            expiryDateFrom: defaultDates.from,
            expiryDateTo: defaultDates.to,
            assignedTo: "",
            disposition: "",
            subDisposition: "",
            status: "",
            ragFilter: "",
            followupDateFrom: "",
            followupDateTo: "",
            updatedDateFrom: "",
            updatedDateTo: "",
            searchTerm: "",
            callAttempts: "",
            callGap: "",
            leadSource: "",
            botQualifiedOutcome: [] as number[],
        };

        // Reset filters to defaults
        setFilters(defaultFilters);
        
        // Reset page to 1
        changePage(1);
        
        // Reset FilterSection by changing key (forces re-mount with defaults)
        setFilterSectionKey(prev => prev + 1);
        
        // Call API with default filters
        const requestBody: CustomerListingRequest = {
            business_type: "B2C",
            user_id: loggedInUserData.userId,
            limit: limit,
            offset: 1,
            roleName: ROLE_TYPES_MAPPING[loggedInUserData.roleName.toUpperCase() as keyof typeof ROLE_TYPES_MAPPING],
            expiry_date: defaultDates.from,
            expiry_date_to: defaultDates.to,
        };
        
        await getLeadListing(requestBody);
        
        // Trigger FollowUpSection to refresh if user is Advisor
        if (isCurrRenewalAdvisor) {
            setFollowUpRefreshTrigger(prev => prev + 1);
        }
    }, [getDefaultDateRange, changePage, loggedInUserData, getLeadListing, isCurrRenewalAdvisor]);

    // Fetch lead data from API using Redux
    const fetchLeadData = useCallback(async () => {
        const requestBody: CustomerListingRequest = {
            business_type: "B2C",
            user_id: loggedInUserData.userId,
            limit: limit,
            offset: page,
            roleName: ROLE_TYPES_MAPPING[loggedInUserData.roleName.toUpperCase() as keyof typeof ROLE_TYPES_MAPPING],
            expiry_date: filters.expiryDateFrom || undefined,
            expiry_date_to: filters.expiryDateTo || undefined,
            assign_to:
                filters.assignedTo && filters.assignedTo !== "All"
                    ? parseInt(filters.assignedTo)
                    : undefined,
            call_disposition:
                filters.disposition && filters.disposition !== "All"
                    ? parseInt(filters.disposition)
                    : undefined,
            call_sub_disposition:
                filters.subDisposition && filters.subDisposition !== "All"
                    ? parseInt(filters.subDisposition)
                    : undefined,
            status:
                filters.status && filters.status !== "All" && filters.status !== ""
                    ? filters.status
                    : undefined,
            followup_date: filters.followupDateFrom || undefined,
            followup_date_to: filters.followupDateTo || undefined,
            updated_date: filters.updatedDateFrom || undefined,
            updated_date_to: filters.updatedDateTo || undefined,
            call_attempts: filters.callAttempts || undefined,
            call_gap: filters.callGap || undefined,
            lead_source: filters.leadSource && filters.leadSource !== "All" ? filters.leadSource : undefined,
            bot_qualified_outcome:
                filters.botQualifiedOutcome && filters.botQualifiedOutcome.length > 0
                    ? filters.botQualifiedOutcome
                    : undefined,
            customer_name: filters.searchTerm || undefined,
            policy_number: filters.searchTerm || undefined,
            search_text: filters.searchTerm || undefined,
        };
        if (page && filters.expiryDateFrom && filters.expiryDateTo) {
            await getLeadListing(requestBody);
        }
    }, [filters, page, getLeadListing, loggedInUserData]);

    // Reset page logic: reset to page 1 when switching from different listing types
    useEffect(() => {
        // Check if coming back from details page (same type)
        const isFromDetails = isNavigatingBackFromCustomerDetails();
        
        // Get previous route from sessionStorage
        const prevRoute = sessionStorage.getItem('lastListingRoute');
        const currentRoute = '/customer-listing-b2c';
        
        // Check if coming from different listing type
        const isFromDifferentListing = prevRoute === '/partner-listing' || 
                                      prevRoute === '/customer-listing-b2b';
        
        // Only reset if coming from different listing type, not from details page
        if (isFromDifferentListing && !isFromDetails) {
            dispatch(resetCustomerB2CListingPage());
        }
        // If coming from details page, page number is preserved (no reset)
        
        // Update sessionStorage with current route
        sessionStorage.setItem('lastListingRoute', currentRoute);
    }, [dispatch]);

    // Update Redux when selectedLeadData changes (same pattern as GoogleLoginButton)
    useEffect(() => {
        if (selectedLeadData) {
            dispatch(setSelectedLeadData(selectedLeadData));
        }
    }, [selectedLeadData, dispatch]);

    // Fetch data when filters change
    useEffect(() => {
        fetchLeadData();
    }, [fetchLeadData]);


    return (
        <div className="customer-listing">
            {/* Fixed Follow Up Section */}
            {isCurrRenewalAdvisor && (
                <FollowUpSection
                    onLeadSelect={selectLead}
                    refreshTrigger={followUpRefreshTrigger}
                    businessType="B2C"
                />
            )}

            {/* Scrollable Content Area */}
            <div className="customer-listing-content">
                {/* Breadcrumbs */}
                <div className="breadcrumbs">
                    <span className="breadcrumb-item">Listing</span>
                    <img src={RightArrow} alt="warning" width="16" height="16" />
                    <span className="breadcrumb-item current">All Leads</span>
                    <IconButton
                        size="small"
                        aria-label="Refresh data"
                        onClick={handleRefresh}
                        disabled={loading}
                        sx={{
                            p: 0.5,
                            ml: 1,
                            backgroundColor: "#E3F2FD",
                            "&:hover": {
                                backgroundColor: "#BBDEFB",
                            },
                            "&:disabled": {
                                backgroundColor: "#E3F2FD",
                                opacity: 0.6,
                            },
                        }}
                    >
                        <img
                            src={refreshIcon}
                            alt="Refresh"
                            style={{
                                width: 24,
                                height: 24,
                                display: "block",
                                opacity: loading ? 0.5 : 1,
                                transition: "opacity 0.2s ease",
                                filter: "brightness(0) saturate(100%) invert(39%) sepia(96%) saturate(2476%) hue-rotate(199deg) brightness(93%) contrast(96%)",
                            }}
                        />
                    </IconButton>
                </div>

                {/* Header */}
                <div className="page-header">
                    <h1 className="page-title">All Leads ({total})</h1>
                </div>

                {/* Filters Section */}
                <FilterSection
                    key={filterSectionKey}
                    onFiltersChange={handleFiltersChange}
                    onShowAllFiltersModal={handleShowAllFiltersModal}
                    callAttempts={filters.callAttempts}
                    callGap={filters.callGap}
                    onCallFiltersChange={handleCallFiltersChange}
                    leadSource={filters.leadSource}
                    botQualifiedOutcome={filters.botQualifiedOutcome}
                    onLeadSourceFiltersChange={(leadFilters) =>
                        setFilters((prev) => ({
                            ...prev,
                            ...leadFilters,
                        }))
                    }
                />

                {/* Data Table */}
                <CustomerTable
                    leads={leads}
                    loading={loading}
                    error={error}
                    onLeadSelect={selectLead}
                    onRetry={fetchLeadData}
                    detailsRoute="/customer-details-b2c"
                />

                {/* Pagination */}
                <Pagination
                    currentPage={page}
                    totalPages={Math.ceil(total/limit)}
                    onPageChange={changePage}
                />
                {!loading && (()=>{
                const startRecord = total === 0 ? 0 : (page - 1) * limit + 1;
                const endRecord = total === 0 ? 0 : Math.min(page * limit, total);
                return (
                    <div className="records-range">
                        Showing {startRecord} to {endRecord} of {total} leads
                    </div>
                );
            })()}
                {/* All Filters Modal */}
                <AllFiltersModal
                    isOpen={showAllFiltersModal}
                    onClose={() => setShowAllFiltersModal(false)}
                    onApplyFilters={handleApplyFiltersFromModal}
                    callAttempts={filters.callAttempts}
                    callGap={filters.callGap}
                />
            </div>
        </div>
    );
};

export default CustomerB2CListing;