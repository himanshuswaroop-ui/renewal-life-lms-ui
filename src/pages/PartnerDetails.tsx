import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Typography,
    Button,
    Paper,
    Chip,
    Menu,
    MenuItem,
    Divider,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import '../css/pages/partner-details.css';
import dayjs from 'dayjs';
import PhoneIcon from '@mui/icons-material/Phone';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { useAppSelector } from '../app/hooks';
import { 
    USER_ROLE_NAME_MAPPING, 
    RENEWALS_PARTNER_PAGE_BUCKET,
    DISPOSITION_TYPES_MAPPING,
    PARNTER_LEAD_STATUS_MAPPING
} from '../constants/appConfig';
import { fetchLocalStorage } from "../utils";
import type { ActivityRequest } from '../types/partnerDetails';
import usePartnerCases from '../hooks/usePartnerCases';
import usePartnerActivity from '../hooks/usePartnerActivity';
import { usePartner } from '../hooks/usePartner';
import partnerService from '../services/partnerService';
import LeadActivityModal from '../components/partner-details/LeadActivityModal';
import LeadDispositionModal from '../components/partner-details/LeadDispositionModal';
import PartnerActivityModal from '../components/partner-details/PartnerActivityModal';
import PartnerDispositionModal from '../components/partner-details/PartnerDispositionModal';
import SalesHierarchyModal from '../components/partner-details/SalesHierarchyModal';
import ViewBitlyModal from '../components/partner-details/ViewBitlyModal';
import ViewPypBitlyModal from '../components/partner-details/ViewPypBitlyModal';
import PerformanceSection from '../components/partner-details/PerformanceSection';
import PartnerDetailsFilters from '../components/partner-details/PartnerDetailsFilters';
import PartnerDetailsTable from '../components/partner-details/PartnerDetailsTable';
import usePartnerCommunication from '../hooks/usePartnerCommunication';
import type { 
    CaseDetails, 
    CallDetails, 
    LeadRow, 
    SnackBarData
} from '../types/partnerDetails';
import { usePartnerViewBitlyPyp } from '../hooks/usePartnerViewBitlyPyp';
import { usePartnerPerformance } from '../hooks/usePartnerPerformance';
import usePartnerContact from '../hooks/usePartnerContact';
import { useSalesHierarchy } from '../hooks/useSalesHierarchy';
import { loadPartnerListingFilters, setNavigatingToPartnerDetails } from '../utils';
import refreshIcon from '../images/refresh.png';
import { IconButton } from '@mui/material';
import SendPartnerBaseModal from '../components/partner-details/SendPartnerBaseModal';
import SendPartnerRnBitlyModal from '../components/partner-details/SendPartnerRnBitlyModal';
import { useNavigate } from 'react-router-dom';
import chevronLeftIcon from '../images/chevron-left.svg';

// Constants are now imported from appConfig.ts

// TypeScript Interfaces are now imported from types/partnerDetails

const PartnerDetails: React.FC = () => {
    localStorage.setItem("isPartnerPage", "true");
    localStorage.setItem("isCustomerB2BPage", "false");
    localStorage.setItem("isCustomerB2CPage", "false");
    useEffect(() => {
        localStorage.setItem("isC2C", "false");
        localStorage.setItem('clickToCallInProgress', 'false');
    }, []);

    const navigate = useNavigate();

    const {
        getWhatsappRedirectUrl,
        partnerClickToCall
    } = usePartnerContact();
    // Redux state
    const { selectedPartner } = useAppSelector((state) => state.partner);
    const [loggedInUserData] = useState<any>(
        fetchLocalStorage('user', {})
    );    
    // Local state
    const { rows: leadRows, total: leadTotal, page, setPage, setLimit, fetchCases, clearRows } = usePartnerCases();
    const { partnerActivityData, loading: activityLoading, error: activityError, fetchActivity, clearActivity } = usePartnerActivity();
    const { sendPartnerBase, sendPartnerBitlyRn } = usePartnerCommunication();


    // Disposition state from usePartner hook (for modals)
    const {
        getDispositionList
    } = usePartner();
    const {
        getBitlyPypDocUrl,
    }  = usePartnerViewBitlyPyp();
    const {
        getPartnerCaseDetails,
        getPartnerCallDetails,
    } = usePartnerPerformance();
    const {
        salesHierarchyData,
        loading: salesHierarchyLoading,
        getSalesHierarchy: fetchSalesHierarchy
    } = useSalesHierarchy();
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);
    const [todayFilter, setTodayFilter] = useState<string>('');

    // Check if we have saved filters from PartnerListing (works on initial load and refresh)
    const getInitialDateRange = (): { from: string; to: string; dateRange: [Date | null, Date | null] } => {
        const savedFilters = loadPartnerListingFilters();
        if (savedFilters?.expiryDateFrom && savedFilters?.expiryDateTo) {
            const fromDate = dayjs(savedFilters.expiryDateFrom).toDate();
            const toDate = dayjs(savedFilters.expiryDateTo).toDate();
            return {
                from: savedFilters.expiryDateFrom,
                to: savedFilters.expiryDateTo,
                dateRange: [fromDate, toDate]
            };
        }
        // Default: 60 days from today (only if no saved filters)
        const today = dayjs();
        const fromDate = today.startOf('day').toDate();
        const toDate = today.add(60, 'day').endOf('day').toDate();
        return {
            from: today.format('YYYY-MM-DD'),
            to: today.add(60, 'day').format('YYYY-MM-DD'),
            dateRange: [fromDate, toDate]
        };
    };
    const initialDateRange = getInitialDateRange();
    // const hasSavedFilters = initialDateRange.from !== '' && initialDateRange.to !== '';

    // Initialize status - always "All" when coming from PartnerListing (saved filters exist)
    const [upcomingFilter, setUpcomingFilter] = useState<string>(RENEWALS_PARTNER_PAGE_BUCKET.ALL as string);
    const [partnerLeadStatusFilter, setPartnerLeadStatusFilter] = useState<string>(PARNTER_LEAD_STATUS_MAPPING.ALL);


    // Initialize date range - from saved filters if available, otherwise default
    const [expiryDateFrom, setExpiryDateFrom] = useState<string>(initialDateRange.from);
    const [expiryDateTo, setExpiryDateTo] = useState<string>(initialDateRange.to);
    const [dateRange, setDateRange] = useState<[Date | null, Date | null]>(initialDateRange.dateRange);
    const [caseDetails, setCaseDetails] = useState<CaseDetails>({});
    const [callDetails, setCallDetails] = useState<CallDetails>({});
    // rows and total now come from usePartnerCases
    const [searchKey, setSearchKey] = useState<string>('');
    const [searchValue, setSearchValue] = useState<string>('');
    // const [_openPartnerDisposition, setOpenPartnerDisposition] = useState<boolean>(false);
    const [selectedLeads, setSelectedLeads] = useState<number[]>([]);
    // const [_partnerActivityDetailsData, setPartnerActivityDetailsData] = useState<any>({});
    const [disableCall, _setDisableCall] = useState<boolean>(false);
    const [openLeadActivityModal, setOpenLeadActivityModal] = useState<boolean>(false);
    const [leadActivityDetailsData, setLeadActivityDetailsData] = useState<any>({});
    const [viewActivityRegistrationNumber, setViewActivityRegistrationNumber] = useState<string>("");
    const [snackBarData, setSnackBarData] = useState<SnackBarData>({
        showSnackbar: false,
        message: '',
        value: '',
    });
    const snackbarTimeoutRef = useRef<number | null>(null);
    const isClearingFiltersRef = useRef<boolean>(false);
    const [activityLead, setActivityLead] = useState<string>("");

    const isPartnerAdvisor = loggedInUserData.roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_PARTNER.toLowerCase() || loggedInUserData.roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR.toLowerCase();

    // Helper function to show snackbar with auto-dismiss
    const showSnackbar = (message: string, value: 'success' | 'error') => {
        // Clear any existing timeout
        if (snackbarTimeoutRef.current) {
            clearTimeout(snackbarTimeoutRef.current);
        }

        setSnackBarData({
            showSnackbar: true,
            message,
            value
        });

        // Auto-dismiss after 4 seconds
        snackbarTimeoutRef.current = setTimeout(() => {
            setSnackBarData(prev => ({ ...prev, showSnackbar: false }));
        }, 3000);
    };

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (snackbarTimeoutRef.current) {
                clearTimeout(snackbarTimeoutRef.current);
            }
        };
    }, []);
    const [openLeadDispositionModal, setOpenLeadDispositionModal] = useState<boolean>(false);
    const [openPartnerActivityModal, setOpenPartnerActivityModal] = useState<boolean>(false);
    const [openPartnerDispositionModal, setOpenPartnerDispositionModal] = useState<boolean>(false);
    const [openSalesHierarchyModal, setOpenSalesHierarchyModal] = useState<boolean>(false);
    const [openViewBitlyModal, setOpenViewBitlyModal] = useState<boolean>(false);
    const [loadingBitly, setLoadingBitly] = useState<boolean>(false);
    const [offlineInsurerLink, setOfflineInsurerLink] = useState<string>("");
    const [leadActionsAnchorEl, setLeadActionsAnchorEl] = useState<HTMLElement | null>(null);
    const [pypDocPlainLink, setPypDocPlainLink] = useState<string>("");
    const [mtdRagColor, setMtdRagColor] = useState<string>("");
    const [threeMonthColor, setThreeMonthColor] = useState<string>("");
    const [_expandedRow, _setExpandedRow] = useState<number | null>(null);
    const [_openViewPypBitlyPopUp, setViewPypBitlyPopUp] = useState<boolean>(false);
    const [_selectedRow, setSelectedRow] = useState<LeadRow>({} as LeadRow);
    const [openSendBaseModal, setOpenSendBaseModal] = useState<boolean>(false);
    const [openSendRnBitlyModal, setOpenSendRnBitlyModal] = useState<boolean>(false);
    const [partnerEmail, setPartnerEmail] = useState<string>("");
    // const [_anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    // const [_pypDocPlainLink, setPypDocPlainLink] = useState<string>("");
    // const [_openSalesHierarchyModal, setOpenSalesHierarchyModal] = useState<boolean>(false);
    // const [_salesHierarchyData, setSalesHierarchyData] = useState<SalesHierarchyData>({});
    const [viewMoreAnchorEl, setViewMoreAnchorEl] = useState<HTMLElement | null>(null);
    const [viewMoreOpen, setViewMoreOpen] = useState<boolean>(false);

    // Derived values from Redux state
    const dealerId = selectedPartner?.dealer_id || 0;
    const gcdCode = selectedPartner?.gcd_code || '';
    const dealerName = selectedPartner?.name || '';
    const employeeCode = loggedInUserData?.userId || '';
    const advisorEmpId = loggedInUserData?.empCode || '';
    // const _agentName = `${loggedInUserData?.firstName || ''} ${loggedInUserData?.lastName || ''}`;
    // const roleName = loggedInUserData?.roleName?.toLowerCase() || '';

    useEffect(() => {
        fetchCaseDetails();
        fetchCallDetails();
        // Fetch disposition list on component mount
        getDispositionList(DISPOSITION_TYPES_MAPPING.PARTNER_LEVEL);
    }, [getDispositionList]);

    // REMOVED: Status selection should NEVER change date range
    // Date range is only changed by:
    // 1. User manually selecting custom date via date picker
    // 2. User selecting "Today", "3 Days", "7 Days"
    // Date range is preserved from PartnerListing on refresh

    // Fetch activity data on page load (dealer_id only)
    useEffect(() => {
        if (selectedPartner?.dealer_id) {
            fetchActivityData();
        }
    }, []);

    // Fetch sales hierarchy data on page load
    useEffect(() => {
        if (gcdCode) {
            fetchSalesHierarchyData();
        }
    }, [gcdCode]);

    // Fetch leads on search key, search value, expiry date from, expiry date to, page, rows per page change
    useEffect(() => {
        // Skip if we're clearing filters - handleClearAllFilters will call fetchLeads manually
        if (isClearingFiltersRef.current) {
            isClearingFiltersRef.current = false;
            return;
        }
        fetchLeads()
    }, [upcomingFilter, searchKey, searchValue, partnerLeadStatusFilter, expiryDateFrom, expiryDateTo, page, rowsPerPage]);

    const getColor = (value: number | undefined): string => {
        if (!value) return "green";
        
        if (value <= 30) {
            return "red";
        } else if (value > 30 && value <= 45) {
            return "orange";
        }
        return "green";
    };

    const fetchCaseDetails = async (): Promise<void> => {
        try {
            // Static data for now - will be replaced with API call later
            const response = await getPartnerCaseDetails(dealerId);
            if(response?.statusCode === 200){
                setCaseDetails(response?.data);
                setMtdRagColor(getColor(response?.data?.mtd_rag));
                setThreeMonthColor(getColor(response?.data?.three_month_rag));
                // Extract and store partner email from API response
                if (response?.data?.email) {
                    setPartnerEmail(response.data.email);
                }
            }
            
            
        } catch (err) {
            console.error('Failed to fetch case details:', err);
        }
    };

    const fetchCallDetails = async (): Promise<void> => {
        try {
            // Static data for now - will be replaced with API call later
            const response = await getPartnerCallDetails(dealerId);
            if(response?.statusCode === 200){
                setCallDetails(response?.data);
            }
        } catch (err) {
            console.error('Failed to fetch call details:', err);
        }
    };

    // REMOVED: applyExpiryDateRange function
    // Status selection should NEVER change date range
    // Date range is only changed by user manually selecting dates

    const fetchLeads = async (_overrideSearchKey: string = searchKey, _overrideSearchValue: string = searchValue, _overrideBucket?: string): Promise<void> => {
        try {
            // Use the dates that are already set by applyExpiryDateRange
            const startDate = expiryDateFrom || (dateRange[0] ? dayjs(dateRange[0]).format('YYYY-MM-DD') : undefined);
            const endDate = expiryDateTo || (dateRange[1] ? dayjs(dateRange[1]).format('YYYY-MM-DD') : undefined);

            // Use override bucket if provided, otherwise use current state
            const bucketToUse = _overrideBucket !== undefined ? _overrideBucket : upcomingFilter;
            const bucketName = bucketToUse === RENEWALS_PARTNER_PAGE_BUCKET.ALL ? 'all' : (bucketToUse || RENEWALS_PARTNER_PAGE_BUCKET.UPCOMING);

            const requestBody = {
                dealer_id: dealerId || 0,
                // Send bucket name - use "all" when status is "All"
                bucket_name: bucketName,
                start_date: startDate,
                end_date: endDate,
                customer_name: _overrideSearchKey === 'customer_name' ? _overrideSearchValue : undefined,
                policy_number: _overrideSearchKey === 'policy_no' || _overrideSearchKey === 'policy_number' ? _overrideSearchValue : undefined,
                request_id: _overrideSearchKey === 'request_id' ? parseInt(_overrideSearchValue) : undefined,
                // Include lead_status - backend handles "ALL" explicitly
                ...(partnerLeadStatusFilter ? { lead_status: partnerLeadStatusFilter } : {}),
                page: page + 1,
                limit: rowsPerPage,
            };

            await fetchCases(requestBody as any);
        } catch (err) {
            console.error('Failed to fetch leads:', err);
            setSnackBarData({ showSnackbar: true, message: 'Failed to fetch leads', value: 'error' });
            // Clear rows on error
            clearRows();
        }
    };

    // Function to fetch activity data
    const fetchActivityData = async (leadId?: number) => {
        if (!selectedPartner?.dealer_id) return;

        const request: ActivityRequest = {
            dealer_id: selectedPartner.dealer_id,
            ...(leadId && { lead_id: leadId })
        };

        await fetchActivity(request);
    };

    // Function to fetch sales hierarchy data
    const fetchSalesHierarchyData = async () => {
        if (!gcdCode) return;

        try {
            await fetchSalesHierarchy(gcdCode);
        } catch (err) {
            console.error('Failed to fetch sales hierarchy:', err);
        }
    };

    // DateRangePicker handlers
    const handleDateRangeChange = (from: string, to: string): void => {
        setExpiryDateFrom(from);
        setExpiryDateTo(to);
        // Update dateRange state for consistency
        if (from && to) {
            const fromDate = dayjs(from).toDate();
            const toDate = dayjs(to).toDate();
            setDateRange([fromDate, toDate]);
        }
    };

    const handleDateSelect = (value: string): void => {
        const today = dayjs();
        let from = '';
        let to = '';
        if (value === 'Today') {
            from = today.startOf('day').format('YYYY-MM-DD');
            to = today.endOf('day').format('YYYY-MM-DD');
        } else if (value === '3 Days') {
            from = today.startOf('day').format('YYYY-MM-DD');
            to = today.add(3, 'day').endOf('day').format('YYYY-MM-DD');
        } else if (value === '7 Days') {
            from = today.startOf('day').format('YYYY-MM-DD');
            to = today.add(7, 'day').endOf('day').format('YYYY-MM-DD');
        }
        setTodayFilter(value);
        setExpiryDateFrom(from);
        setExpiryDateTo(to);
        // Update dateRange state for consistency
        if (from && to) {
            const fromDate = dayjs(from).toDate();
            const toDate = dayjs(to).toDate();
            setDateRange([fromDate, toDate]);
        }
    };

    // ActiveFilters helpers
    const buildActiveFilters = () => {
        const filters: { key: string; label: string; value: string }[] = [];
        // Show status filter for "All" and other statuses
        if (upcomingFilter === RENEWALS_PARTNER_PAGE_BUCKET.ALL || upcomingFilter === '') {
            filters.push({ key: 'bucket_name', label: 'Bucket: All', value: 'all' });
        } else if (upcomingFilter) {
            filters.push({ key: 'bucket_name', label: `Bucket: ${upcomingFilter}`, value: upcomingFilter });
        }
        if (partnerLeadStatusFilter) {
            const statusLabelMap: Record<string, string> = {
                [PARNTER_LEAD_STATUS_MAPPING.ALL]: 'All',
                [PARNTER_LEAD_STATUS_MAPPING.OPEN]: 'Open',
                [PARNTER_LEAD_STATUS_MAPPING.CLOSED]: 'Closed',
                [PARNTER_LEAD_STATUS_MAPPING.BOOKING_PENDING]: 'Booking Pending',
            };
            filters.push({
                key: 'lead_status',
                label: `Lead Status: ${statusLabelMap[partnerLeadStatusFilter] || partnerLeadStatusFilter}`,
                value: partnerLeadStatusFilter
            });
        }
        if (expiryDateFrom && expiryDateTo) filters.push({ key: 'expiry_date', label: `Expiry: ${expiryDateFrom} to ${expiryDateTo}`, value: `${expiryDateFrom}|${expiryDateTo}` });
        if (searchKey && searchValue) {
            const labelMap: Record<string, string> = {
                customer_name: 'Customer',
                policy_no: 'Policy No',
                policy_number: 'Policy No',
                request_id: 'Request ID',
            };
            const label = labelMap[searchKey] || searchKey;
            filters.push({ key: searchKey, label: `${label}: ${searchValue}`, value: searchValue });
        }
        return filters;
    };

    const handleRemoveFilter = (key: string): void => {
        if (key === 'bucket_name') {
            // When removing bucket filter, set to "All"
            setUpcomingFilter(RENEWALS_PARTNER_PAGE_BUCKET.ALL);
        } else if (key === 'lead_status') {
            setPartnerLeadStatusFilter(PARNTER_LEAD_STATUS_MAPPING.ALL);
        } else if (key === 'expiry_date') {
            setExpiryDateFrom('');
            setExpiryDateTo('');
        } else if (key === searchKey) {
            setSearchKey('');
            setSearchValue('');
        }
        // No need to manually call fetchLeads - useEffect will trigger automatically
    };

    const handleClearAllFilters = (): void => {
        // Set flag to prevent useEffect from triggering duplicate API call
        isClearingFiltersRef.current = true;
        
        // Set to "All" status when clearing filters
        setUpcomingFilter(RENEWALS_PARTNER_PAGE_BUCKET.ALL);
        setPartnerLeadStatusFilter(PARNTER_LEAD_STATUS_MAPPING.ALL);

        // Preserve the current date range - do not reset it
        // Date range should remain unchanged when clearing filters

        setSearchKey('');
        setSearchValue('');
        
        // Always call fetchLeads to refresh data, even if filters haven't changed
        // Pass the bucket explicitly to avoid closure issues with stale state
        // This ensures data is refreshed from the server with the correct "all" bucket
        setTimeout(() => {
            fetchLeads('', '', RENEWALS_PARTNER_PAGE_BUCKET.ALL);
            isClearingFiltersRef.current = false;
        }, 0);
    };

    const handleChangePage = (_event: unknown, newPage: number): void => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>): void => {
        const newLimit = parseInt(event.target.value, 10);
        setRowsPerPage(newLimit);
        setLimit(newLimit);
        setPage(0);
    };

    // const handleDateRange = (start: Date, end: Date, _name: string): void => {
    //     setDateRange([start, end]);
    //     setCustomDateSelected(true);
    // };

    // const handleSearchChange = (_e: React.ChangeEvent<HTMLInputElement>): void => {
    //     setSearchValue(e.target.value);
    // };

    const handleSearchKeyChange = (value: string): void => {
        setSearchKey(value);
        // Clear the search value when dropdown changes
        setSearchValue('');
    };

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>): void => {
        if (searchKey) {
            const value = e.target.value;
            setSearchValue(value);

            // Only call API if input value is not empty
            if (value.trim() !== '') {
                fetchLeads(searchKey, value);
            }
        }
    };


    // const handleClearSearch = (): void => {
    //     setSearchKey('');
    //     setSearchValue('');
    //     fetchLeads('', '');
    // };

    const handleMarkDisposition = (): void => {
        if (selectedLeads.length) {
            setOpenLeadDispositionModal(true);
        } else {
            setOpenPartnerDispositionModal(true);
        }
    };

    const handleAgentManualDial = async (): Promise<void> => {
        // Check if another call is in progress
        const callInProgress = localStorage.getItem('clickToCallInProgress');
        if (callInProgress === 'true' ) {
            setSnackBarData({
                showSnackbar: true,
                message: "Another call is in progress",
                value: "error"
            });
            setTimeout(() => {
                setSnackBarData({
                    showSnackbar: false,
                    message: "",
                    value: ""
                });
            }, 3000);
            return;
        }

        try {
            localStorage.setItem("isC2C", "true");
            localStorage.setItem('clickToCallInProgress', 'true');
            const response = await partnerClickToCall(gcdCode, loggedInUserData.userId);
            
            setSnackBarData({
                showSnackbar: true,
                message: response || "Call initiated successfully",
                value: "success"
            });
            setTimeout(() => {
                setSnackBarData({
                    showSnackbar: false,
                    message: "",
                    value: ""
                });
            }, 3000);
        } catch (err: any) {
            localStorage.setItem("isC2C", "false");
            localStorage.setItem('clickToCallInProgress', 'false');
            const errorMessage =
                err?.message ||
                (typeof err === "string" ? err : "Failed to initiate call");
            console.error(err || 'Failed to click to call', err);
            setSnackBarData({
                showSnackbar: true,
                message: errorMessage,
                value: "error"
            });
            setTimeout(() => {
                setSnackBarData({
                    showSnackbar: false,
                    message: "",
                    value: ""
                });
            }, 3000);
        }
    };

    const getLeadActivityDetails = async (leadId: number, registrationNumber: string): Promise<void> => {
        try {
            // Clear previous activity data and show loading
            clearActivity();

            setViewActivityRegistrationNumber(registrationNumber);
            setActivityLead(leadId.toString());

            // Fetch activity data directly and get the response
            if (!selectedPartner?.dealer_id) return;

            const request: ActivityRequest = {
                dealer_id: selectedPartner.dealer_id,
                lead_id: leadId
            };

            // Call the API directly to get fresh data
            const response = await partnerService.getActivity(request);

            // Set the activity data for the modal with fresh data
            const leadActivityData = {
                lead_id: leadId,
                registration_number: registrationNumber,
                activities: response.data.data
            };
            setLeadActivityDetailsData(leadActivityData);

            setOpenLeadActivityModal(true);           
        } catch (err) {
            console.error('Failed to get lead activity details', err);
        }
    };

    const getLeadOfflineUnsurerLink = async (visitId: string): Promise<void> => {
        try {
            const response = await getBitlyPypDocUrl(visitId);
            setViewPypBitlyPopUp(true);
            setLoadingBitly(true);
            if(response?.statusCode === 200){
                if(response?.data?.bitlyUrl){
                    setOfflineInsurerLink(response?.data?.bitlyUrl);
                }

                if(response?.data?.pypDocUrl){
                    setPypDocPlainLink(response?.data?.pypDocUrl);
                }
            }
        } catch (err) {
            console.error('Failed to get offlineInsurerLink', err);
        } finally {
            setLoadingBitly(false);
        }
    };


    const sendRnBitly = async (partnerEmail: string): Promise<void> => {
        try {
            if (selectedLeads.length === 0) {
                showSnackbar("Please select at least one lead to send RN/Bitly.", "error");
                return;
            }

            if (!partnerEmail.trim()) {
                showSnackbar("Please enter a valid email address.", "error");
                return;
            }

            const request = {
                dealer_id: dealerId,
                advisor_emp_code: parseInt(advisorEmpId),
                lead_id: selectedLeads,
                partner_email: partnerEmail.trim()
            };

            const success = await sendPartnerBitlyRn(request);
            
            if (success) {
                showSnackbar("RN/Bitly sent successfully.", "success");
                // Clear selected leads after successful send
                setSelectedLeads([]);
            } else {
                showSnackbar("Failed to send RN/Bitly.", "error");
            }
        } catch (err) {
            console.error('Failed to send RN/Bitly', err);
            showSnackbar("Failed to send RN/Bitly.", "error");
        }
    };

    const handleOpenSendRnBitlyModal = (): void => {
        if (selectedLeads.length === 0) {
            showSnackbar("Please select at least one lead to send RN/Bitly.", "error");
            return;
        }
        setOpenSendRnBitlyModal(true);
    };

    const handleSendRnBitlyFromModal = (email: string): void => {
        sendRnBitly(email);
    };

    const sendBase = async (startDate: string, endDate: string, partnerEmail: string): Promise<void> => {
        try {
            if (!startDate || !endDate) {
                showSnackbar("Please select start and end dates to send base.", "error");
                return;
            }

            if (!partnerEmail.trim()) {
                showSnackbar("Please enter a valid email address.", "error");
                return;
            }

            const request = {
                dealer_id: dealerId,
                advisor_emp_code: parseInt(advisorEmpId),
                start_date: startDate,
                end_date: endDate,
                partner_email: partnerEmail,
            };

            const success = await sendPartnerBase(request);
            
            if (success) {
                showSnackbar("Base sent successfully.", "success");
            } else {
                showSnackbar("Failed to send base.", "error");
            }
        } catch (err) {
            console.error('Failed to send base', err);
            showSnackbar("Failed to send base.", "error");
        }
    };

    const handleOpenSendBaseModal = (): void => {
        setOpenSendBaseModal(true);
    };

    const handleSendBaseFromModal = (data: { start_date: string; end_date: string; partner_email: string }): void => {
        sendBase(data.start_date, data.end_date, data.partner_email);
    };

    const getLastThreeMonths = () => {
        const now = new Date();
        const months = [];
        for (let i = 2; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push(d.toLocaleString('default', { month: 'short' }));
        }
        return months.join(', ');
    };


    // const getLeadPypDoc = async (_visitId: number): Promise<any> => {
    //     try {
    //         setLoadingBitly(true);
    //         // Static implementation for now
    //         return { url: "https://example.com/pyp-doc" };
    //     } catch (err) {
    //         console.error('Failed to get PYP doc', err);
    //     } finally {
    //         setLoadingBitly(false);
    //     }
    // };


    // const getBitlyLink = async (): Promise<void> => {
    //     try {
    //         setLoadingBitly(true);
    //         // Mock API call - replace with actual API
    //         const mockBitlyLink = "https://bit.ly/example-link";
    //         setOfflineInsurerLink(mockBitlyLink);
    //         setOpenViewBitlyModal(true);
    //     } catch (error) {
    //         console.error('Error fetching Bitly link:', error);
    //     } finally {
    //         setLoadingBitly(false);
    //     }
    // };


    // const handleLeadActionsClick = (event: React.MouseEvent<HTMLElement>): void => {
    //     setLeadActionsAnchorEl(event.currentTarget);
    // };

    const handleLeadActionsClose = (): void => {
        setLeadActionsAnchorEl(null);
    };

    const handleViewMoreClick = (event: React.MouseEvent<HTMLElement>): void => {
        setViewMoreAnchorEl(event.currentTarget);
        setViewMoreOpen(true);
    };

    const handleViewMoreClose = (): void => {
        setViewMoreAnchorEl(null);
        setViewMoreOpen(false);
    };

    const handleViewMoreOptionClick = async (option: string): Promise<void> => {
        handleViewMoreClose();
        if (option === 'activity') {
            fetchActivityData();
            setOpenPartnerActivityModal(true);
        } else if (option === 'hierarchy') {
            // Check if sales hierarchy data is present, if not fetch it
            if (!salesHierarchyData || salesHierarchyData.length === 0) {
                try {
                    await fetchSalesHierarchy(gcdCode);
                } catch (err) {
                    console.error('Failed to fetch sales hierarchy:', err);
                }
            }
            setOpenSalesHierarchyModal(true);
        } else if (option === 'disposition') {
            // For now, we'll use the first lead ID as an example
            // In a real implementation, you might want to let the user select which lead
            setOpenLeadDispositionModal(true);
        }
    };

    const redirectWhatsapp = async (): Promise<void> => {
        try {
            const resp = await getWhatsappRedirectUrl(dealerId, loggedInUserData.userId);
            setSnackBarData({
                showSnackbar: true,
                message: "WhatsApp redirect initiated",
                value: "success"
            });
            setTimeout(() => {
                setSnackBarData({
                    showSnackbar: false,
                    message: "",
                    value: ""
                });
            }, 3000);
            window.open(resp , "_blank", "noreferrer");
        } catch (err) {
            console.error('Failed to redirect to WhatsApp', err);
            setSnackBarData({
                showSnackbar: true,
                message: "Failed to redirect to WhatsApp.",
                value: "error"
            });
            setTimeout(() => {
                setSnackBarData({
                    showSnackbar: false,
                    message: "",
                    value: ""
                });
            }, 3000);
        }
    };

    // Handle back button click - navigate to partner listing with saved filters
    const handleBackToPartnerListing = (): void => {
        // Save current filters before navigating (if the function exists)
        if ((window as any).savePartnerListingFiltersForNavigation) {
            (window as any).savePartnerListingFiltersForNavigation();
        }
        setNavigatingToPartnerDetails();
        navigate('/partner-listing');
    };

    // Refresh all page data without reloading the page
    const handleRefreshAll = async (): Promise<void> => {
        try {
            // Reset filters to defaults (but preserve date range)
            // Set to "All" status
            // setUpcomingFilter(RENEWALS_PARTNER_PAGE_BUCKET.ALL);
            
            // Reset today filter
            setTodayFilter('');
            
            // DO NOT reset date range - preserve existing expiryDateFrom and expiryDateTo
            
            // Clear search filters
            setSearchKey('');
            setSearchValue('');
            
            // Reset page to first page
            setPage(0);
            
            // Refresh case details
            await fetchCaseDetails();
            
            // Refresh call details
            await fetchCallDetails();
            
            // Explicitly call fetchLeads to ensure API is called even if filters haven't changed
            // This ensures the API is called on refresh even when bucket and dates are the same
            await fetchLeads();
            
            // Refresh activity data
            if (selectedPartner?.dealer_id) {
                await fetchActivityData();
            }
            
            // Refresh disposition list
            try {
                await getDispositionList(DISPOSITION_TYPES_MAPPING.PARTNER_LEVEL);
            } catch (e) {
                console.error('Failed to refresh disposition list', e);
            }
            
            // Refresh sales hierarchy if gcdCode exists
            if (gcdCode) {
                try {
                    await fetchSalesHierarchyData();
                } catch (e) {
                    console.error('Failed to refresh sales hierarchy', e);
                }
            }
        } catch (err) {
            console.error('Failed to refresh data:', err);
        }
    };



    return (
        <>
            <Box className="partner-details-root">
                {/* Header Profile Section */}
                <Paper elevation={1} className="partner-header-section">
                    <Box className="partner-header-info">
                        <div className="partner-details">
                            <IconButton
                                onClick={handleBackToPartnerListing}
                                sx={{
                                    width: '24px',
                                    height: '40px',
                                    padding: '8px 0',
                                    minWidth: '24px',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    justifyContent: 'flex-start',
                                    position: 'relative',
                                    '&:hover': {
                                        backgroundColor: 'transparent',
                                    },
                                }}
                            >
                                <img
                                    src={chevronLeftIcon}
                                    alt="Back"
                                    style={{
                                        width: '24px',
                                        height: '24px',
                                        display: 'block',
                                    }}
                                />
                            </IconButton>
                            <Typography variant="h5" fontSize={17} fontWeight={600} fontFamily={"Poppins"} noWrap>
                                {`${dealerName} (GCD Code: ${gcdCode})`}
                            </Typography>
                            {/* <Typography variant="body2" color="text.primary" fontSize={13} fontWeight={500} >
                                (GCD Code: {gcdCode})
                            </Typography> */}
                            <Button
                                component="a"
                                href="javascript:void(0)"
                                disabled={disableCall}
                                onClick={handleAgentManualDial}
                                sx={{ minWidth: 0, padding: 0 }}
                            >
                                <PhoneIcon
                                    style={{color:"#333846" , opacity: disableCall ? 0.4 : 1, width: 24, height: 24 }}
                                />
                            </Button>
                            {isPartnerAdvisor &&
                                <Button component="a" href="javascript:void(0)" onClick={() => redirectWhatsapp()} sx={{ minWidth: 0, padding: 0 ,marginInline:"4px"}}>
                                    <WhatsAppIcon style={{color:"#333846" , width: 24, height: 24 }} />
                                </Button>
                            }
                            <IconButton
                                size="small"
                                aria-label="Refresh data"
                                onClick={handleRefreshAll}
                                sx={{
                                    p: 0.5,
                                    ml: 0.5,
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
                                        transition: "opacity 0.2s ease",
                                        filter: "brightness(0) saturate(100%) invert(39%) sepia(96%) saturate(2476%) hue-rotate(199deg) brightness(93%) contrast(96%)",
                                    }}
                                />
                            </IconButton>
                        </div>
                        <Box className="partner-header-chips" sx={{ marginLeft: '32px' }}>
                            <Typography fontFamily={"Poppins"} variant="body2" color="text.secondary" display="flex" alignItems="center">MTD RAG<Chip size="small" sx={{ background: mtdRagColor, aspectRatio: '1', marginLeft: '8px', borderRadius: '4px' }} /></Typography>
                            <Typography fontFamily={"Poppins"} variant="body2" color="text.secondary" display="flex" alignItems="center">
                                {getLastThreeMonths()} RAG
                                <Chip size="small" sx={{ background: threeMonthColor, aspectRatio: '1', marginLeft: '8px', borderRadius: '4px' }} />
                            </Typography>
                        </Box>
                    </Box>
                    <Box className="partner-header-actions">
                        <Button
                            className="view-more-btn"
                            variant="outlined"
                            size="large"
                            onClick={handleViewMoreClick}
                            endIcon={<KeyboardArrowDownIcon />}
                        >
                            View More
                        </Button>

                        <Menu
                            anchorEl={viewMoreAnchorEl}
                            open={viewMoreOpen}
                            onClose={handleViewMoreClose}
                            anchorOrigin={{
                                vertical: 'bottom',
                                horizontal: 'right',
                            }}
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            PaperProps={{
                                sx: {
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'flex-start',
                                    padding: '16px',
                                    width: '120px',
                                    gap: '24px',
                                    height: '97px',
                                    background: '#FFFFFF',
                                    border: '1px solid rgba(51, 56, 70, 0.1)',
                                    boxShadow: '0px 0px 48px rgba(0, 0, 0, 0.12)',
                                    borderRadius: '12px',
                                    mt: 1,
                                    overflow: 'hidden'
                                }
                            }}
                        >
                            <MenuItem
                                onClick={() => handleViewMoreOptionClick('activity')}
                                sx={{
                                    width: '100%',
                                    padding: '8px 0',
                                    color: '#000000',
                                    fontSize:'12px',
                                    fontFamily:'Poppins',
                                    '&:hover': {
                                        background: 'rgba(0, 0, 0, 0.04)',
                                        color: '#1976d2'
                                    }
                                }}
                            >
                                All Activity
                            </MenuItem>
                            <Divider sx={{ width: '100%', margin: '0' }} />
                            <MenuItem
                                onClick={() => handleViewMoreOptionClick('hierarchy')}
                                sx={{
                                    width: '100%',
                                    padding: '8px 0',
                                    color: '#000000',
                                    fontSize:'12px',
                                    fontFamily:'Poppins',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    '&:hover': {
                                        background: 'rgba(0, 0, 0, 0.04)',
                                        color: '#1976d2'
                                    }
                                }}
                            >
                                Sales Hierarchy
                                <KeyboardArrowRightIcon />
                            </MenuItem>
                            <Divider sx={{ width: '100%', margin: '0' }} />
                            <MenuItem
                                onClick={() => handleViewMoreOptionClick('disposition')}
                                sx={{
                                    width: '100%',
                                    padding: '8px 0',
                                    color: '#000000',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    '&:hover': {
                                        background: 'rgba(0, 0, 0, 0.04)',
                                        color: '#1976d2'
                                    }
                                }}
                            >
                                Lead Disposition
                                <KeyboardArrowRightIcon />
                            </MenuItem>
                        </Menu>

                        <Button
                            variant="contained"
                            size="large"
                            className="mark-disposition-btn"
                            onClick={handleMarkDisposition}
                        >
                            Mark Disposition
                        </Button>

                    </Box>
                </Paper>

                {/* Performance Section */}
                <PerformanceSection
                    caseDetails={caseDetails}
                    callDetails={callDetails}
                />

                {/* Filters and Table */}
                <PartnerDetailsFilters
                    onDateRangeChange={handleDateRangeChange}
                    onDateSelect={handleDateSelect}
                    selectedDate={todayFilter}
                    expiryDateFrom={expiryDateFrom}
                    expiryDateTo={expiryDateTo}
                    searchKey={searchKey}
                    searchValue={searchValue}
                    onSearchKeyChange={handleSearchKeyChange}
                    onSearchValueChange={handleSearch}
                    todayFilter={todayFilter}
                    upcomingFilter={upcomingFilter}
                    onTodayFilterChange={handleDateSelect}
                    onUpcomingFilterChange={(value) => {
                        setUpcomingFilter(value);
                        // Status change should NEVER change date range
                        // Always preserve the current date range (from PartnerListing or user-selected custom date)
                        // Do nothing with date range when status changes
                    }}
                    partnerLeadStatusFilter={partnerLeadStatusFilter}
                    onPartnerLeadStatusFilterChange={setPartnerLeadStatusFilter}
                    selectedLeads={selectedLeads}
                    onSendRnBitly={handleOpenSendRnBitlyModal}
                    onSendBase={handleOpenSendBaseModal}
                    activeFilters={buildActiveFilters()}
                    onRemoveFilter={handleRemoveFilter}
                    onClearAllFilters={handleClearAllFilters}
                />

                <PartnerDetailsTable
                    leadRows={leadRows}
                    leadTotal={leadTotal}
                    selectedLeads={selectedLeads}
                    page={page}
                    rowsPerPage={rowsPerPage}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    onSelectAllLeads={(checked) => {
                        if (checked) {
                            const allLeadIds = leadRows.map((row) => row.lead_id);
                            setSelectedLeads(allLeadIds);
                        } else {
                            setSelectedLeads([]);
                        }
                    }}
                    onSelectLead={(leadId, checked) => {
                        if (checked) {
                            setSelectedLeads((prev) => [...prev, leadId]);
                        } else {
                            setSelectedLeads((prev) => prev.filter((id) => id !== leadId));
                        }
                    }}
                    onViewActivity={getLeadActivityDetails}
                    onViewQuotes={(url) => window.open(url, "_blank")}
                    onViewMore={(e, row) => {
                        setOfflineInsurerLink("");
                        setPypDocPlainLink("");
                        setLeadActionsAnchorEl(e.currentTarget);
                        setSelectedRow(row);
                        getLeadOfflineUnsurerLink(row?.visit_id?.toString() || "");
                        setLoadingBitly(true);
                    }}
                />
            </Box>
            
            {/* Lead Activity Modal */}
            <LeadActivityModal
                open={openLeadActivityModal}
                onClose={() => setOpenLeadActivityModal(false)}
                leadActivityDetailsData={leadActivityDetailsData}
                viewActivityRegistrationNumber={viewActivityRegistrationNumber}
                leadId={parseInt(activityLead) || 0}
                dealerId={dealerId}
                agentName={`${loggedInUserData?.firstName || ''} ${loggedInUserData?.lastName || ''}`}
                roleId={loggedInUserData?.roleId || 0}
                roleName={loggedInUserData?.roleName || ''}
                employeeCode={employeeCode}
                getLeadActivityDetails={getLeadActivityDetails}
                loading={activityLoading}
                error={activityError}
            />
            
            {/* Lead Disposition Modal */}
            <LeadDispositionModal
                open={openLeadDispositionModal}
                onClose={() => setOpenLeadDispositionModal(false)}
                selectedLeads={selectedLeads}
                fetchLeads={() => {
                    // This function can be used to refresh the leads list after disposition
                }}
            />
            
            {/* Partner Activity Modal */}
            <PartnerActivityModal
                open={openPartnerActivityModal}
                onClose={() => setOpenPartnerActivityModal(false)}
                partnerActivityDetailsData={partnerActivityData}
                dealerId={dealerId}
                agentName={`${loggedInUserData?.firstName || ''} ${loggedInUserData?.lastName || ''}`}
                roleName={loggedInUserData?.roleName || ''}
                employeeCode={employeeCode}
                getPartnerActivityDetails={fetchActivityData}
            />
            
            {/* Partner Disposition Modal */}
            <PartnerDispositionModal
                open={openPartnerDispositionModal}
                onClose={() => setOpenPartnerDispositionModal(false)}
                renewalCallData={{}}
                fetchLeads={() => {
                    // This function can be used to refresh the leads list after disposition
                }}
                dialerCall={false}
            />
            
            {/* Sales Hierarchy Modal */}
            <SalesHierarchyModal
                open={openSalesHierarchyModal}
                onClose={() => setOpenSalesHierarchyModal(false)}
                salesHierarchyData={{ data: salesHierarchyData }}
                loading={salesHierarchyLoading}
            />
            
            {/* View Bitly Modal */}
            <ViewBitlyModal
                open={openViewBitlyModal}
                onClose={() => setOpenViewBitlyModal(false)}
                offlineInsurerLink={offlineInsurerLink}
                loading={loadingBitly}
            />
            
            {/* View PYP Bitly Modal */}
            <ViewPypBitlyModal
                anchorEl={leadActionsAnchorEl}
                onClose={handleLeadActionsClose}
                offlineInsurerLink={offlineInsurerLink}
                loadingBitly={loadingBitly}
                pypDocPlainLink={pypDocPlainLink}
            />
            
            {/* Send Partner Base Modal */}
            <SendPartnerBaseModal
                open={openSendBaseModal}
                onClose={() => setOpenSendBaseModal(false)}
                onSend={handleSendBaseFromModal}
                currentDateFrom={expiryDateFrom}
                currentDateTo={expiryDateTo}
                partnerEmail={partnerEmail}
            />
            
            {/* Send Partner RN/Bitly Modal */}
            <SendPartnerRnBitlyModal
                open={openSendRnBitlyModal}
                onClose={() => setOpenSendRnBitlyModal(false)}
                onSend={handleSendRnBitlyFromModal}
                partnerEmail={partnerEmail}
            />
            
            {/* Simple Snackbar for now */}
            {snackBarData.showSnackbar && (
                <div style={{
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    background: snackBarData.value === 'success' ? '#4caf50' : '#f44336',
                    color: 'white',
                    padding: '12px 24px',
                    borderRadius: '4px',
                    zIndex: 9999
                }}>
                    {snackBarData.message}
                    <button 
                        onClick={() => setSnackBarData((prev) => ({ ...prev, showSnackbar: false }))}
                        style={{ marginLeft: '12px', background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
                    >
                        ×
                    </button>
                </div>
            )}
        </>
    );
};

export default PartnerDetails;
