import React, { useState, useEffect, useCallback } from "react";
import "../css/pages/partner-listing.css";
import { usePartner } from "../hooks/usePartner";
import type { PartnerListingRequest } from "../services/partnerService";
// Import Redux for syncing selected partner
import { useAppDispatch } from "../app/hooks";
import { setSelectedPartner, resetPartnerListingPage } from "../features/partner/partnerSlice";
import { resetCustomerB2BListingPage } from "../features/customer/customerB2BSlice";
import { resetCustomerB2CListingPage } from "../features/customer/customerB2CSlice";
import FollowUpSection from "../components/partner-listing/FollowUpSection";
import FilterSection from "../components/partner-listing/FilterSection";
import PartnerTable from "../components/partner-listing/PartnerTable";
import Pagination from "../components/partner-listing/Pagination";
import AllFiltersModal from "../components/partner-listing/AllFiltersModal";
import { fetchLocalStorage, isNavigatingBackFromPartnerDetails } from "../utils";
import { USER_ROLE_NAME_MAPPING } from "../constants/appConfig";
import RightArrow from "../images/chevron-right.svg";
import refreshIcon from "../images/refresh.png";
import { IconButton } from "@mui/material";

const PartnerListing: React.FC = () => {
    const dispatch = useAppDispatch(); // For Redux dispatch
    
    // Use partner hook for local state management (same pattern as useAuth)
    const {
        partners,
        loading,
        error,
        total,
        page,
        limit,
        selectedPartner,
        getPartnerListing,
        changePage,
        selectPartner
    } = usePartner();

    
    // Filter states - will be managed by FilterSection component
    const [filters, setFilters] = useState({
        expiryDateFrom: "",
        expiryDateTo: "",
        assignedTo: "",
        disposition: "",
        subDisposition: "",
        ragFilter: "",
        followupDateFrom: "",
        followupDateTo: "",
        updatedDateFrom: "",
        updatedDateTo: "",
        searchTerm: "",
        callAttempts: "",
        callGap: "",
    });

  const [loggedInUserData] = useState<any>(fetchLocalStorage("user", {}));
  const isPartnerAdvisor = loggedInUserData.roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_PARTNER.toLowerCase() || loggedInUserData.roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR.toLowerCase();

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

  const handleCallFiltersChange = useCallback((callFilters: { callAttempts: string; callGap: string }) => {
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
      ragFilter: "",
      followupDateFrom: "",
      followupDateTo: "",
      updatedDateFrom: "",
      updatedDateTo: "",
      searchTerm: "",
      callAttempts: "",
      callGap: "",
    };
    
    // Reset filters to defaults
    setFilters(defaultFilters);
    
    // Reset page to 1
    changePage(1);
    
    // Reset FilterSection by changing key (forces re-mount with defaults)
    setFilterSectionKey(prev => prev + 1);
    
    // Call API with default filters
    const requestBody: PartnerListingRequest = {
      business: "Health",
      filters: {
        expiry_date: defaultDates.from,
        expiry_date_to: defaultDates.to,
      },
      userId: loggedInUserData.userId,
      limit: limit,
      offset: 1,
      roleName: loggedInUserData.roleName,
    };
    
    await getPartnerListing(requestBody);
    
    // Trigger FollowUpSection to refresh if user is Partner Advisor
    if (isPartnerAdvisor) {
      setFollowUpRefreshTrigger(prev => prev + 1);
    }
  }, [getDefaultDateRange, changePage, loggedInUserData, getPartnerListing, isPartnerAdvisor]);

  // Fetch partner data from API using Redux
  const fetchPartnerData = useCallback(async () => {
    const requestBody: PartnerListingRequest = {
      business: "Health",
      filters: {
        gcd_code: filters.searchTerm || undefined,
        expiry_date: filters.expiryDateFrom || undefined,
        expiry_date_to: filters.expiryDateTo || undefined,
        assign_to:
          filters.assignedTo && filters.assignedTo !== "All"
            ? filters.assignedTo
            : undefined,
        call_disposition:
          filters.disposition && filters.disposition !== "All"
            ? parseInt(filters.disposition)
            : undefined,
        call_sub_disposition:
          filters.subDisposition && filters.subDisposition !== "All"
            ? parseInt(filters.subDisposition)
            : undefined,
        rag_filter: filters.ragFilter !== "All" ? filters.ragFilter : undefined,
        followup_date: filters.followupDateFrom || undefined,
        followup_date_to: filters.followupDateTo || undefined,
        updated_date: filters.updatedDateFrom || undefined,
        updated_date_to: filters.updatedDateTo || undefined,
        call_attempts: filters.callAttempts && filters.callAttempts !== "All" ? filters.callAttempts : undefined,
        call_gap: filters.callGap && filters.callGap !== "All" ? filters.callGap : undefined,
      },
      userId: loggedInUserData.userId,
      limit: limit,
      offset: page,
      roleName: loggedInUserData.roleName,
    };
    if (page && filters.expiryDateFrom && filters.expiryDateTo) {
      await getPartnerListing(requestBody);
    }
  }, [filters, page, getPartnerListing]);

  // Reset page logic: reset to page 1 when switching from different listing types
  useEffect(() => {
    // Check if coming back from partner details page (same type)
    const isFromDetails = isNavigatingBackFromPartnerDetails();

    // Get previous route from sessionStorage
    const prevRoute = sessionStorage.getItem('lastListingRoute');
    const currentRoute = '/partner-listing';

    // Check if coming from customer listing types
    const isFromCustomerListings =
      prevRoute === '/customer-listing-b2b' ||
      prevRoute === '/customer-listing-b2c';

    // Only reset if coming from customer listings, not from details page
    if (isFromCustomerListings && !isFromDetails) {
      dispatch(resetPartnerListingPage());
      dispatch(resetCustomerB2BListingPage());
      dispatch(resetCustomerB2CListingPage());
    }
    // If coming from details page, page number is preserved (no reset)

    // Update sessionStorage with current route
    sessionStorage.setItem('lastListingRoute', currentRoute);
  }, [dispatch]);

  // Update Redux when selectedPartner changes (same pattern as GoogleLoginButton)
  useEffect(() => {
    if (selectedPartner) {
      dispatch(setSelectedPartner(selectedPartner));
    }
  }, [selectedPartner, dispatch]);

  // Fetch data when filters change
  useEffect(() => {
    fetchPartnerData();
  }, [fetchPartnerData]);


  return (
    <div className="partner-listing">
      {/* Fixed Follow Up Section */}
      {isPartnerAdvisor && (
        <FollowUpSection 
          onPartnerSelect={selectPartner}
          refreshTrigger={followUpRefreshTrigger}
        />
      )}

      {/* Scrollable Content Area */}
      <div className="partner-listing-content">
        {/* Breadcrumbs */}
        <div className="breadcrumbs">
          <span className="breadcrumb-item">Listing</span>
          <img src={RightArrow} alt="warning" width="16" height="16" />
          <span className="breadcrumb-item current">All Partner</span>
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
          <h1 className="page-title">All Partners ({total})</h1>
        </div>

        {/* Filters Section */}
        <FilterSection
          key={filterSectionKey}
          onFiltersChange={handleFiltersChange}
          onShowAllFiltersModal={handleShowAllFiltersModal}
          callAttempts={filters.callAttempts}
          callGap={filters.callGap}
          onCallFiltersChange={handleCallFiltersChange}
        />

        {/* Data Table */}
        <PartnerTable
          partners={partners}
          loading={loading}
          error={error}
          onPartnerSelect={selectPartner}
          onRetry={fetchPartnerData}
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
              Showing {startRecord} to {endRecord} of {total} partners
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

export default PartnerListing;