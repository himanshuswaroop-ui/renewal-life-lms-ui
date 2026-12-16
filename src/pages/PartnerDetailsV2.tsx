
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Box, Popover, Paper, Typography, TextField, Button, Popper, ClickAwayListener } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import PhoneIcon from '@mui/icons-material/Phone';
import '../css/pages/partner-details-v2.css';
import { useAppSelector, useAppDispatch } from '../app/hooks';
import { setSelectedLeadData } from '../features/customer/customerB2BSlice';
import type { CustomerCallFilter } from '../components/customer-call/CustomerCallControls';
import { USER_ROLE_NAME_MAPPING, PARNTER_LEAD_STATUS_MAPPING, RENEWALS_PARTNER_PAGE_BUCKET, DISPOSITION_TYPES_MAPPING, FOLLOW_TYPE_MAPPING, BUSINESS_MAPPING } from '../constants/appConfig';
import dayjs from 'dayjs';
import { fetchLocalStorage, loadPartnerListingFilters, setNavigatingToPartnerDetails } from '../utils';
import { useNavigate } from 'react-router-dom';
import usePartnerDeatilsV2 from '../hooks/usePartnerDeatilsV2';
import partnerService, { type AlternateContactDetail } from '../services/partnerService';
import type { ActivityRequest } from '../types/partnerDetails';
import PartnerHeaderV2 from '../components/partner-details-v2/PartnerHeaderV2';
import LeadDispositionModal from '../components/partner-details-v2/LeadDispositionModal';
import PartnerDispositionModal from '../components/partner-details-v2/PartnerDispositionModal';
import PartnerDetailsPanel from '../components/partner-details-v2/PartnerDetailsPanel';
import PartnerActivityPanel from '../components/partner-details-v2/PartnerActivityPanel';
import PartnerToolsPanel from '../components/partner-details-v2/PartnerToolsPanel';
import SalesHierarchyModal from '../components/partner-details-v2/SalesHierarchyModal';
import LeadActivityModal from '../components/partner-details-v2/LeadActivityModal';
import ViewPypBitlyModal from '../components/partner-details-v2/ViewPypBitlyModal';
import type { CaseDetails, CallDetails, LeadRow, SalesHierarchyData } from '../types/partnerDetails';
import BitlyBottomBar from '../components/partner-details-v2/BitlyBottomBar';
import SendPartnerRnBitlyModalV2 from '../components/partner-details-v2/SendPartnerRnBitlyModalV2';

const PartnerDetailsV2: React.FC = () => {
    localStorage.setItem("isPartnerPage", "true");
    localStorage.setItem("isCustomerB2BPage", "false");
    localStorage.setItem("isCustomerB2CPage", "false");
    useEffect(() => {
        localStorage.setItem("isC2C", "false");
        localStorage.setItem('clickToCallInProgress', 'false');
    }, []);
    // Navigation hook
    const navigate = useNavigate();

    const dispatch = useAppDispatch();

    // Redux state
    const { selectedPartner } = useAppSelector((state) => state.partner);
    const [loggedInUserData] = useState<any>(
        fetchLocalStorage('user', {})
    );

    // Hook for partner details functionality
    const {
        getWhatsappRedirectUrl,
        partnerClickToCall,
        getPartnerCaseDetails,
        getPartnerCallDetails,
        sendPartnerBase,
        // Bitly (RN/Bitly)
        bitlyLoading,
        sendBitlyForLeads,
        partnerAlternateClickToCall,
        getAlternateContactDetails,
        setUnsetDefaultMobile,
        activityData,
        partnerActivityData,
        activityLoading,
        activityError,
        fetchActivityData,
        submitActivityComment,
        salesHierarchyData,
        salesHierarchyLoading,
        fetchSalesHierarchyData,
        leadRows,
        leadTotal,
        callbackDueCount,
        casesLoading,
        fetchPartnerCases,
        clearPartnerCases,
        getDispositionList,
    } = usePartnerDeatilsV2();

    // Helper to initialize date range - mirrors legacy PartnerDetails logic
    const getInitialDateRange = (): { from: string; to: string } => {
        const savedFilters = loadPartnerListingFilters();
        if (savedFilters?.expiryDateFrom && savedFilters?.expiryDateTo) {
            return {
                from: savedFilters.expiryDateFrom,
                to: savedFilters.expiryDateTo,
            };
        }

        // Default: 60 days from today (only if no saved filters)
        const today = dayjs();
        return {
            from: today.format('YYYY-MM-DD'),
            to: today.add(60, 'day').format('YYYY-MM-DD'),
        };
    };

    const initialDateRange = getInitialDateRange();

    // Local state
    const [caseDetails, setCaseDetails] = useState<CaseDetails>({});
    const [callDetails, setCallDetails] = useState<CallDetails>({});
    const [mtdRagColor, setMtdRagColor] = useState<string>("green");
    const [threeMonthColor, setThreeMonthColor] = useState<string>("green");
    const [openSendBaseModal, setOpenSendBaseModal] = useState<boolean>(false);
    const [openSendRnBitlyModal, setOpenSendRnBitlyModal] = useState<boolean>(false);
    const [partnerEmail, setPartnerEmail] = useState<string>("");
    const [expiryDateFrom, setExpiryDateFrom] = useState<string>(initialDateRange.from);
    const [expiryDateTo, setExpiryDateTo] = useState<string>(initialDateRange.to);
    const [selectedLeads, setSelectedLeads] = useState<number[]>([]);
    const [openLeadDispositionModal, setOpenLeadDispositionModal] = useState<boolean>(false);
    const [openPartnerDispositionModal, setOpenPartnerDispositionModal] = useState<boolean>(false);
    const [openSalesHierarchyModal, setOpenSalesHierarchyModal] = useState<boolean>(false);
    const [openLeadActivityModal, setOpenLeadActivityModal] = useState<boolean>(false);
    const [viewActivityRegistrationNumber, setViewActivityRegistrationNumber] = useState<string>("");
    const [activityLead, setActivityLead] = useState<string>("");
    const [offlineInsurerLink, setOfflineInsurerLink] = useState<string>("");
    const [pypDocPlainLink, setPypDocPlainLink] = useState<string>("");
    const [renewalNoticeUrl, setRenewalNoticeUrl] = useState<string>("");
    const [renewalNoticeAnchorEl, setRenewalNoticeAnchorEl] = useState<HTMLElement | null>(null);
    const [loadingBitly, setLoadingBitly] = useState<boolean>(false);
    const [leadActionsAnchorEl, setLeadActionsAnchorEl] = useState<HTMLElement | null>(null);
    const [altLoading, setAltLoading] = useState<boolean>(false);
    const [altError, setAltError] = useState<string>('');
    const [altContacts, setAltContacts] = useState<AlternateContactDetail[]>([]);
    const [altNumber, setAltNumber] = useState<string>('');
    const [altName, setAltName] = useState<string>('');
    const [showAltNewNumberForm, setShowAltNewNumberForm] = useState<boolean>(false);
    const [altDialing, setAltDialing] = useState<boolean>(false);
    const [defaultAltContactId, setDefaultAltContactId] = useState<number | null>(null);
    const [altDefaultLoadingId, setAltDefaultLoadingId] = useState<number | null>(null);
    const [bitlyBarOpen, setBitlyBarOpen] = useState<boolean>(false);
    const [bitlyShowSuccess, setBitlyShowSuccess] = useState<boolean>(false);
    const [lastSelectedPolicyId, setLastSelectedPolicyId] = useState<number | null>(null);
    const [callPopupAnchorEl, setCallPopupAnchorEl] = useState<HTMLElement | null>(null);
    // Tracks how many Bitly links were successfully sent in the current selection context.
    // The visual count in the bottom bar for multi-select is driven primarily by selectedLeads.length.
    const [bitlySentCount, setBitlySentCount] = useState<number>(0);
    const bitlySuccessTimeoutRef = useRef<number | null>(null);
    
    // Filter state
    const [searchValue, setSearchValue] = useState<string>("");
    const [leadStatusFilter, setLeadStatusFilter] = useState<string>(PARNTER_LEAD_STATUS_MAPPING.ALL);
    const [upcomingFilter, setUpcomingFilter] = useState<string>(RENEWALS_PARTNER_PAGE_BUCKET.ALL);
    
    // Pagination state
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage] = useState<number>(20);

    // Refs for height synchronization
    const leftSectionRef = useRef<HTMLDivElement>(null);
    const rightSectionRef = useRef<HTMLDivElement>(null);

    const snackbarTimeoutRef = useRef<number | null>(null);
    const [snackBarData, setSnackBarData] = useState<{
        showSnackbar: boolean;
        message: string;
        value: string;
    }>({
        showSnackbar: false,
        message: '',
        value: '',
    });

    const isPartnerAdvisor = loggedInUserData.roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR_PARTNER.toLowerCase() || 
                             loggedInUserData.roleName?.toLowerCase() === USER_ROLE_NAME_MAPPING.ADVISOR.toLowerCase();

    // Derived values from Redux state
    const dealerId = selectedPartner?.dealer_id || 0;
    const gcdCode = selectedPartner?.gcd_code || '';
    const dealerName = selectedPartner?.name || '';
    const employeeCode = loggedInUserData?.userId || '';
    const advisorEmpId = loggedInUserData?.empCode || '';
    const agentName = `${loggedInUserData?.firstName || ''} ${loggedInUserData?.lastName || ''}`.trim();
    const roleName = loggedInUserData?.roleName || '';

    // Helper function to show snackbar with auto-dismiss
    const showSnackbar = useCallback((message: string, value: 'success' | 'error') => {
        if (snackbarTimeoutRef.current) {
            clearTimeout(snackbarTimeoutRef.current);
        }

        setSnackBarData({
            showSnackbar: true,
            message,
            value
        });

        snackbarTimeoutRef.current = setTimeout(() => {
            setSnackBarData(prev => ({ ...prev, showSnackbar: false }));
        }, 3000);
    }, []);

    const ALT_CONTACTS_TEMP_KEY = 'lms_partner_alt_contacts_temp';
    // Clear temp alt-contact cache on page/window refresh
    useEffect(() => {
        // ensure a hard refresh doesn't retain stale data
        localStorage.removeItem(ALT_CONTACTS_TEMP_KEY);
        const onBeforeUnload = () => {
            localStorage.removeItem(ALT_CONTACTS_TEMP_KEY);
        };
        window.addEventListener('beforeunload', onBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', onBeforeUnload);
        };
    }, []);

    const normalizePhone10 = (value: string): string => value.replace(/\D/g, "").slice(0, 10);
    const isValidIndianMobile10 = (value: string): boolean => /^[6-9]\d{9}$/.test(value);
    const toNumberSafe = (v: unknown): number => {
        const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN;
        return Number.isFinite(n) ? n : 0;
    };
    const persistAltContactTemp = useCallback((contact?: AlternateContactDetail | null): void => {
        if (!contact?.id) {
            return;
        }

        const attempted =
            contact.totalCalls != null
                ? Number(contact.totalCalls)
                : 0;
        const toStore = {
            dealerId,
            updatedAt: new Date().toISOString(),
            id: contact.id,
            callAttempted: Number.isFinite(attempted) ? attempted : 0,
        };

        localStorage.setItem(ALT_CONTACTS_TEMP_KEY, JSON.stringify(toStore));
    }, [dealerId]);
    const getConnectivitySignal = (totalCalls: number, connectedCalls: number): null | { level: 'high' | 'medium' | 'low'; label: string } => {
        if (totalCalls < 3) return null;
        const rate = totalCalls > 0 ? connectedCalls / totalCalls : 0;
        if (rate >= 0.5) return { level: 'high', label: 'High' };
        if (rate >= 0.25) return { level: 'medium', label: 'Medium' };
        return { level: 'low', label: 'Low' };
    };
    const handleAlternateClickToCall = async (alternateMobileRaw?: string, nameRaw?: string): Promise<void> => {
        // Block if another call is in progress (consistent with existing click-to-call flows)
        const callInProgress = localStorage.getItem('clickToCallInProgress');
        if (callInProgress === 'true') {
            showSnackbar('Another call is in progress', 'error');
            return;
        }

        const userId = Number(loggedInUserData?.userId);
        if (!dealerId || !userId) {
            showSnackbar('Missing partner or user information', 'error');
            return;
        }

        // Manual entry => send 10 digits; saved history => send encrypted mobile as-is
        const isManualEntry = alternateMobileRaw == null;
        const digits = normalizePhone10(altNumber);
        const trimmedAltName = altName.trim();

        if (isManualEntry && !isValidIndianMobile10(digits)) {
            showSnackbar('Enter a valid 10-digit mobile number', 'error');
            return;
        }
        if (isManualEntry && !trimmedAltName) {
            showSnackbar('Enter name for this alternate number', 'error');
            return;
        }
        if (!isManualEntry && !alternateMobileRaw) {
            showSnackbar('Alternate number not available', 'error');
            return;
        }

        // Persist the specific alternate-contact we are dialing (for disposition modal)
        try {
            if (alternateMobileRaw) {
                // Saved alternate number (encrypted) -> find its id/name/totalCalls
                const matched = altContacts.find((c) => c.mobileEncrypted === alternateMobileRaw);
                if (matched) {
                    persistAltContactTemp(matched);
                }
            }
        } catch {
            // no-op
        }

        try {
            setAltDialing(true);
            localStorage.setItem('isC2C', 'true');
            localStorage.setItem('clickToCallInProgress', 'true');

            const payload: any = {
                dealer_id: dealerId,
                user_id: userId,
                alternate_mobile: isManualEntry ? digits : alternateMobileRaw,
            };
            const nameToSend = (nameRaw ?? trimmedAltName ?? '').toString().trim();
            if (nameToSend) {
                payload.name = nameToSend;
            }

            const resp = await partnerAlternateClickToCall(payload);

            const nestedStatusCode = resp?.data?.statusCode;
            const nestedData = resp?.data?.data;

            handleCloseCallPopup();

            // Error format: { data: { statusCode: 400, data: "..." }, statusCode: 200 }
            if (nestedStatusCode && Number(nestedStatusCode) !== 200) {
                const message = typeof nestedData === 'string' ? nestedData : 'Failed to initiate call';
                showSnackbar(message, 'error');
                return;
            }

            // Success format: { data: { message: "Dialing in progress", ... }, statusCode: 200 }
            const successMessage =
                resp?.data?.message ||
                (typeof nestedData?.message === 'string' ? nestedData.message : '') ||
                'Dialing in progress';

            showSnackbar(successMessage, 'success');

            // If this was a new number dial, backend returns alternateContactId on success.
            // Persist it so the disposition modal can reference the correct alternate_contact_id.
            try {
                if (isManualEntry) {
                    const successData = resp?.data ?? {};
                    const altId = successData?.alternateContactId ?? null;
                    const numericId =
                        typeof altId === 'number'
                            ? altId
                            : typeof altId === 'string' && altId.trim() !== '' && !isNaN(Number(altId))
                                ? Number(altId)
                                : null;

                    const totalCallsRaw = successData?.totalCalls ?? 0;
                    const totalCalls = Number(totalCallsRaw);

                    if (numericId) {
                        const toStore = {
                            dealerId,
                            updatedAt: new Date().toISOString(),
                            id: numericId,
                            callAttempted: Number.isFinite(totalCalls) ? totalCalls : 0,
                        };
                        localStorage.setItem(ALT_CONTACTS_TEMP_KEY, JSON.stringify(toStore));
                    }
                }
            } catch {
                // no-op
            }

            // Collapse the new-number form after initiating call (requested UX)
            setShowAltNewNumberForm(false);
            setAltNumber('');
            setAltName('');
        } catch (e: any) {
            const msg = e?.message || 'Failed to initiate call';
            showSnackbar(msg, 'error');
        } finally {
            setAltDialing(false);
            // If backend rejects call, we should clear in-progress state to avoid blocking further attempts.
            localStorage.setItem('clickToCallInProgress', 'false');
        }
    };

    const setDefaultAltContact = useCallback(async (contactId: number | null) => {
        if (!dealerId) {
            showSnackbar('Missing dealer information', 'error');
            return;
        }

        const selectedContact = contactId == null
            ? null
            : altContacts.find((contact) => contact.id === contactId) ?? null;

        setAltDefaultLoadingId(contactId ?? defaultAltContactId ?? -1);
        try {
            await setUnsetDefaultMobile({
                dealer_id: dealerId,
                alternate_contact_id: contactId ?? undefined,
                type: contactId == null ? 2 : 1,
            });

            setDefaultAltContactId(contactId);
            setAltContacts((prev) =>
                prev.map((contact) => ({
                    ...contact,
                    isDefaultContact: contact.id === contactId ? 1 : 0,
                }))
            );
            setCaseDetails((prev) => ({
                ...prev,
                current_default_alternate_contact_id: contactId,
                default_alternate_contact_name: selectedContact?.name?.trim() || '',
                default_alternate_contact_mobile_masked: selectedContact?.mobileMasked || '',
                default_alternate_contact_mobile_encrypted: selectedContact?.mobileEncrypted || '',
            }));
            showSnackbar(contactId == null ? 'Default number removed' : 'Default number updated', 'success');
        } catch (error: any) {
            showSnackbar(error?.message || 'Failed to update default number', 'error');
        } finally {
            setAltDefaultLoadingId(null);
        }
    }, [dealerId, defaultAltContactId, altContacts, showSnackbar]);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (snackbarTimeoutRef.current) {
                clearTimeout(snackbarTimeoutRef.current);
            }
            if (bitlySuccessTimeoutRef.current) {
                clearTimeout(bitlySuccessTimeoutRef.current);
            }
        };
    }, []);

    // Helper function to get color based on RAG value
    const getColor = (value: number | undefined): string => {
        if (!value) return "green";
        
        if (value <= 30) {
            return "red";
        } else if (value > 30 && value <= 45) {
            return "orange";
        }
        return "green";
    };

    const fetchAlternateContacts = useCallback(async (): Promise<void> => {
        if (!dealerId) {
            setAltContacts([]);
            setAltError('');
            setShowAltNewNumberForm(false);
            setDefaultAltContactId(null);
            localStorage.removeItem(ALT_CONTACTS_TEMP_KEY);
            return;
        }
        setAltLoading(true);
        setAltError('');
        try {
            const resp = await getAlternateContactDetails(dealerId);
            const data = Array.isArray(resp?.data) ? resp.data : [];
            setAltContacts(data);
            // If no history, default to showing the input form.
            setShowAltNewNumberForm(data.length === 0);

            try {
                const defaultContact = data.find((contact) => Number(contact.isDefaultContact) === 1) ?? null;
                const nextDefaultId = defaultContact?.id ?? null;
                setDefaultAltContactId(nextDefaultId);
            } catch {
                setDefaultAltContactId(null);
            }

            // Sync localStorage for the currently-dialed alt contact only (if present)
            try {
                const cachedRaw = localStorage.getItem(ALT_CONTACTS_TEMP_KEY);
                const cached = cachedRaw ? JSON.parse(cachedRaw) : null;
                const cachedId = cached?.id;
                const cachedNumericId =
                    typeof cachedId === 'number'
                        ? cachedId
                        : typeof cachedId === 'string' && cachedId.trim() !== '' && !isNaN(Number(cachedId))
                            ? Number(cachedId)
                            : null;
                if (cachedNumericId) {
                    const matched = data.find((c) => c.id === cachedNumericId);
                    if (matched) {
                        const attempted =
                            matched.totalCalls != null
                                ? Number(matched.totalCalls)
                                : 0;
                        const toStore = {
                            dealerId,
                            updatedAt: new Date().toISOString(),
                            id: matched.id ?? null,
                            callAttempted: Number.isFinite(attempted) ? attempted : 0,
                        };
                        localStorage.setItem(ALT_CONTACTS_TEMP_KEY, JSON.stringify(toStore));
                    }
                }
            } catch {
                // no-op
            }
        } catch (e: any) {
            setAltContacts([]);
            setAltError(e?.message || 'Failed to fetch alternate numbers');
            setShowAltNewNumberForm(false);
            setDefaultAltContactId(null);
            localStorage.removeItem(ALT_CONTACTS_TEMP_KEY);
        } finally {
            setAltLoading(false);
        }
    }, [dealerId]);

    // Fetch case details on component mount
    useEffect(() => {
        fetchCaseDetails();
        fetchCallDetails();
    }, [dealerId]);

    // Fetch activity data on mount
    useEffect(() => {
        if (dealerId) {
            fetchActivityData({ dealer_id: dealerId });
        }
    }, [dealerId]);

    // Fetch sales hierarchy data on mount
    useEffect(() => {
        if (gcdCode) {
            fetchSalesHierarchyData(gcdCode);
        }
    }, [gcdCode]);

    // Customer-call segmented filter on the policy list (All / Not called / My callbacks due / Called)
    const [customerCallFilter, setCustomerCallFilter] = useState<CustomerCallFilter>('all');

    // Fetch leads function - builds request and calls API
    const fetchLeads = useCallback(async (options: {
        page?: number;
        append?: boolean;
        overrideSearchValue?: string;
        overrideBucket?: string;
    } = {}): Promise<boolean> => {
        const {
            page: pageToLoad = 1,
            append = false,
            overrideSearchValue,
            overrideBucket,
        } = options;
        try {
            if (!dealerId || dealerId === 0) {
                console.log('⚠️ fetchLeads: dealerId is not available', dealerId);
                return false;
            }

            const searchValueToUse = overrideSearchValue ?? searchValue;
            console.log('🚀 fetchLeads called with:', { 
                dealerId, 
                expiryDateFrom, 
                expiryDateTo, 
                upcomingFilter,
                searchValue: searchValueToUse,
                page: pageToLoad,
                append
            });

            // Use initialized date range; fall back to initial if cleared
            const startDate = expiryDateFrom || initialDateRange.from || undefined;
            const endDate = expiryDateTo || initialDateRange.to || undefined;

            // Use override bucket if provided, otherwise use current state
            const bucketToUse = overrideBucket !== undefined ? overrideBucket : upcomingFilter;
            const bucketName = bucketToUse === RENEWALS_PARTNER_PAGE_BUCKET.ALL ? 'all' : (bucketToUse || RENEWALS_PARTNER_PAGE_BUCKET.UPCOMING);

            const requestBody = {
                dealer_id: dealerId || 0,
                bucket_name: bucketName,
                start_date: startDate,
                end_date: endDate,
                inputText: searchValueToUse && searchValueToUse.trim() !== '' ? searchValueToUse.trim() : undefined,
                // Always send lead_status - backend handles "ALL" explicitly
                lead_status: leadStatusFilter || PARNTER_LEAD_STATUS_MAPPING.ALL,
                page: pageToLoad,
                limit: rowsPerPage,
                // Customer calling: segmented filter + logged-in user (for "My callbacks due", "· You", call lock)
                customer_call_filter: customerCallFilter,
                user_id: Number(loggedInUserData?.userId) || undefined,
                role_name: roleName || undefined,
            };

            console.log('📤 API Request Body:', requestBody);
            const success = await fetchPartnerCases(requestBody as any, { append });
            console.log('✅ API call completed');
            if (!success) {
                showSnackbar('Failed to fetch leads', 'error');
            }
            return success;
        } catch (err) {
            console.error('❌ Failed to fetch leads:', err);
            showSnackbar('Failed to fetch leads', 'error');
            if (!append) {
                clearPartnerCases();
            }
            return false;
        }
    }, [searchValue, expiryDateFrom, expiryDateTo, upcomingFilter, leadStatusFilter, rowsPerPage, dealerId, fetchPartnerCases, clearPartnerCases, showSnackbar, customerCallFilter, loggedInUserData?.userId, roleName]);

    const loadFirstPage = useCallback(async (options?: { overrideSearchValue?: string; overrideBucket?: string }) => {
        const success = await fetchLeads({ page: 1, append: false, ...options });
        if (success) {
            setPage(1);
        } else {
            setPage(0);
        }
    }, [fetchLeads]);

    // Fetch leads when filters change (always start from page 1)
    useEffect(() => {
        console.log('🔄 useEffect triggered:', { dealerId, expiryDateFrom, expiryDateTo });
        if (dealerId && dealerId > 0) {
            // Clear stale rows/selection before loading a new filter set
            clearPartnerCases();
            setSelectedLeads([]);
            setLastSelectedPolicyId(null);
            setBitlySentCount(0);
            setBitlyBarOpen(false);

            console.log('✅ Calling fetchLeads from useEffect');
            loadFirstPage();
        } else {
            console.log('⛔ Skipping fetchLeads - dealerId is:', dealerId);
        }
    }, [
        dealerId,
        expiryDateFrom,
        expiryDateTo,
        upcomingFilter,
        leadStatusFilter,
        searchValue,
        customerCallFilter,
        loadFirstPage,
        clearPartnerCases,
    ]);

    // Height synchronization between left and right sections
    useEffect(() => {
        const updateRightSectionHeight = () => {
            if (leftSectionRef.current && rightSectionRef.current) {
                rightSectionRef.current.style.height = `${leftSectionRef.current.offsetHeight}px`;
            }
        };

        updateRightSectionHeight();

        const observer = new ResizeObserver(updateRightSectionHeight);
        if (leftSectionRef.current) observer.observe(leftSectionRef.current);
        window.addEventListener("resize", updateRightSectionHeight);

        return () => {
            if (leftSectionRef.current) observer.unobserve(leftSectionRef.current);
            window.removeEventListener("resize", updateRightSectionHeight);
        };
    }, [caseDetails, callDetails, partnerActivityData]);

    const fetchCaseDetails = async (): Promise<void> => {
        try {
            const response = await getPartnerCaseDetails(dealerId);
            if (response?.statusCode === 200) {
                setCaseDetails(response?.data);
                setMtdRagColor(getColor(response?.data?.mtd_rag));
                setThreeMonthColor(getColor(response?.data?.three_month_rag));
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
            const response = await getPartnerCallDetails(dealerId);
            if (response?.statusCode === 200) {
                setCallDetails(response?.data);
            }
        } catch (err) {
            console.error('Failed to fetch call details:', err);
        }
    };

    const handleCallPopupToggle = (event: React.MouseEvent<HTMLElement>): void => {
        const isOpening = callPopupAnchorEl !== event.currentTarget;
        setCallPopupAnchorEl((prev) => (prev === event.currentTarget ? null : event.currentTarget));

        if (isOpening) {
            void fetchAlternateContacts();
        }
    };

    const handleCloseCallPopup = (): void => {
        setCallPopupAnchorEl(null);
    };

    const handleAgentManualDial = async (): Promise<void> => {
        const defaultAltContact = altContacts.find(
            (contact) => contact.id === defaultAltContactId && contact.mobileEncrypted
        );
        if (defaultAltContact?.mobileEncrypted) {
            persistAltContactTemp(defaultAltContact);
            await handleAlternateClickToCall(defaultAltContact.mobileEncrypted, defaultAltContact.name ?? undefined);
            return;
        }

        if (caseDetails.current_default_alternate_contact_id && caseDetails.default_alternate_contact_mobile_encrypted) {
            const fallbackDefaultContact =
                altContacts.find((contact) => contact.id === caseDetails.current_default_alternate_contact_id) ??
                {
                    id: caseDetails.current_default_alternate_contact_id,
                    dealerId,
                    userId: Number(loggedInUserData?.userId) || 0,
                    mobileMasked: caseDetails.default_alternate_contact_mobile_masked || '',
                    mobileEncrypted: caseDetails.default_alternate_contact_mobile_encrypted,
                    name: caseDetails.default_alternate_contact_name || '',
                };
            persistAltContactTemp(fallbackDefaultContact);
            await handleAlternateClickToCall(
                caseDetails.default_alternate_contact_mobile_encrypted,
                caseDetails.default_alternate_contact_name ?? undefined,
            );
            return;
        }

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
            handleCloseCallPopup();
            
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

    const sortedAltContacts = [...altContacts]
        .sort((a, b) => {
            const aDate = a.updatedAt ?? a.createdAt;
            const bDate = b.updatedAt ?? b.createdAt;
            const aTs = aDate ? new Date(aDate).getTime() : 0;
            const bTs = bDate ? new Date(bDate).getTime() : 0;
            return bTs - aTs;
        })
        .slice(0, 5);

    const renderCallPopupContent = (): React.ReactNode => (
        <Paper elevation={3} className="alt-numbers-card alt-numbers-popup-card">
            <Box className="alt-numbers-popup-header">
                <Typography className="alt-numbers-popup-title">
                    ALTERNATE NUMBERS
                </Typography>
                <Typography className="alt-numbers-popup-subtitle">
                    Set default to use main call icon
                </Typography>
            </Box>

            {altLoading && (
                <Typography className="alt-numbers-helper-text">
                    Loading...
                </Typography>
            )}

            {!altLoading && altError && (
                <Typography className="alt-numbers-error-text">
                    {altError}
                </Typography>
            )}

            {!altLoading && !altError && altContacts.length === 0 && (
                <Box className="alt-numbers-manual-panel alt-numbers-manual-panel--only">
                    <Box className="alt-numbers-form-grid">
                        <TextField
                            size="small"
                            placeholder="Mobile number"
                            value={altNumber}
                            onChange={(e) => setAltNumber(normalizePhone10(e.target.value))}
                            inputProps={{ inputMode: 'numeric', maxLength: 10 }}
                            className="alt-numbers-field alt-numbers-field--phone"
                        />
                        <TextField
                            size="small"
                            placeholder="Who is this?"
                            value={altName}
                            onChange={(e) => setAltName(e.target.value)}
                            className="alt-numbers-field alt-numbers-field--name"
                        />
                    </Box>
                    <Box className="alt-numbers-form-actions">
                        <Button
                            variant="contained"
                            className="alt-numbers-call-btn alt-numbers-call-btn--secondary"
                            disabled={altDialing || normalizePhone10(altNumber).length !== 10 || !altName.trim()}
                            onClick={() => handleAlternateClickToCall()}
                        >
                            Call
                        </Button>
                    </Box>
                    <Typography className="alt-numbers-footnote">
                        Auto-saved on successful connect · Digits masked · Max 5 per lead
                    </Typography>
                </Box>
            )}

            {!altLoading && !altError && altContacts.length > 0 && (
                <>
                    <Box className="alt-numbers-list">
                        {sortedAltContacts.map((c) => {
                            const total = toNumberSafe(c.totalCalls);
                            const connected = toNumberSafe(c.connectedCalls);
                            const signal = getConnectivitySignal(total, connected);
                            const isDefault = c.id === defaultAltContactId;

                            return (
                                <Box
                                    key={c.id}
                                    className={`alt-numbers-list-item ${isDefault ? 'is-default' : ''}`}
                                >
                                    <Box className="alt-numbers-list-content">
                                        <Box className="alt-numbers-call-icon-wrap">
                                            <PhoneIcon className="alt-numbers-call-icon alt-numbers-call-icon--muted" />
                                        </Box>
                                        <Box className="alt-numbers-left">
                                            <Box className="alt-numbers-contact-topline">
                                                <Typography className="alt-numbers-contact-name">
                                                    {(c.name ?? '').toString().trim() || '—'}
                                                </Typography>
                                                {isDefault && (
                                                    <span className="alt-numbers-default-badge">
                                                        Default
                                                    </span>
                                                )}
                                            </Box>
                                            {signal && (
                                                <span className={`alt-numbers-signal-pill alt-numbers-signal-pill--${signal.level}`}>
                                                    {signal.label} Connection
                                                </span>
                                            )}
                                            <Typography className="alt-numbers-number alt-numbers-number--muted">
                                                {c.mobileMasked || '—'}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Box className="alt-numbers-actions">
                                        <Button
                                            size="small"
                                            variant={isDefault ? 'contained' : 'outlined'}
                                            className={`alt-numbers-default-btn ${isDefault ? 'is-active' : ''}`}
                                            disabled={altDefaultLoadingId !== null}
                                            onClick={() => setDefaultAltContact(isDefault ? null : c.id)}
                                        >
                                            {isDefault && <CheckIcon className="alt-numbers-default-btn-icon" />}
                                            {isDefault ? 'Default' : 'Set default'}
                                        </Button>
                                        <Button
                                            size="small"
                                            variant="contained"
                                            className="alt-numbers-list-call-btn"
                                            disabled={altDialing || !c.mobileEncrypted}
                                            onClick={() => handleAlternateClickToCall(c.mobileEncrypted, c.name ?? undefined)}
                                        >
                                            <PhoneIcon className="alt-numbers-inline-btn-icon alt-numbers-inline-btn-icon--inverse" />
                                            Call
                                        </Button>
                                    </Box>
                                </Box>
                            );
                        })}
                    </Box>

                    <Box className="alt-numbers-link-row">
                        <Box
                            className="alt-numbers-link"
                            role="button"
                            tabIndex={0}
                            onClick={() => {
                                setShowAltNewNumberForm((prev) => {
                                    const next = !prev;
                                    if (!next) {
                                        setAltNumber('');
                                        setAltName('');
                                    }
                                    return next;
                                });
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setShowAltNewNumberForm((prev) => !prev);
                                }
                            }}
                        >
                            <span className="alt-numbers-link-plus">+</span>
                            <span>Call a different number</span>
                        </Box>
                    </Box>

                    <Box
                        className={`alt-numbers-form-collapse ${showAltNewNumberForm ? 'is-open' : ''}`}
                    >
                        <Box className="alt-numbers-manual-panel">
                            <Box className="alt-numbers-form-grid">
                                <TextField
                                    size="small"
                                    placeholder="Mobile number"
                                    value={altNumber}
                                    onChange={(e) => setAltNumber(normalizePhone10(e.target.value))}
                                    inputProps={{ inputMode: 'numeric', maxLength: 10 }}
                                    className="alt-numbers-field alt-numbers-field--phone"
                                />
                                <TextField
                                    size="small"
                                    placeholder="Who is this?"
                                    value={altName}
                                    onChange={(e) => setAltName(e.target.value)}
                                    className="alt-numbers-field alt-numbers-field--name"
                                />
                            </Box>
                            <Box className="alt-numbers-form-actions">
                                <Button
                                    variant="contained"
                                    className="alt-numbers-call-btn alt-numbers-call-btn--secondary"
                                    disabled={altDialing || normalizePhone10(altNumber).length !== 10 || !altName.trim()}
                                    onClick={() => handleAlternateClickToCall()}
                                >
                                    Call
                                </Button>
                                <Button
                                    variant="outlined"
                                    className="alt-numbers-cancel-btn"
                                    onClick={() => {
                                        setShowAltNewNumberForm(false);
                                        setAltNumber('');
                                        setAltName('');
                                    }}
                                >
                                    Cancel
                                </Button>
                            </Box>
                            <Typography className="alt-numbers-footnote">
                                Auto-saved on successful connect · Digits masked · Max 5 per lead
                            </Typography>
                        </Box>
                    </Box>
                </>
            )}
        </Paper>
    );

    const redirectWhatsapp = async (): Promise<void> => {
        try {
            const resp = await getWhatsappRedirectUrl(dealerId, loggedInUserData.userId);
            showSnackbar("WhatsApp redirect initiated", "success");
            window.open(resp as string, "_blank", "noreferrer");
        } catch (err) {
            console.error('Failed to redirect to WhatsApp', err);
            showSnackbar("Failed to redirect to WhatsApp.", "error");
        }
    };

    // "My customer followups-today" CTA: count of this partner's B2B customer followups assigned to
    // the logged-in advisor (same logic as the B2B listing followup section, filtered by dealer_id).
    // Admin / Sales have no followups assigned, so the count is not shown for them.
    const isAdminOrSales = [USER_ROLE_NAME_MAPPING.ADMIN, USER_ROLE_NAME_MAPPING.SALES]
        .map((role) => role.toLowerCase())
        .includes(String(roleName).toLowerCase());
    const [customerFollowupsCount, setCustomerFollowupsCount] = useState<number | null>(null);

    const fetchCustomerFollowupsCount = useCallback(async (): Promise<void> => {
        const userId = Number(loggedInUserData?.userId);
        if (!dealerId || !userId || isAdminOrSales) {
            setCustomerFollowupsCount(null);
            return;
        }
        try {
            const followups = await partnerService.getFollowUpList(
                userId,
                FOLLOW_TYPE_MAPPING.CUSTOMER,
                BUSINESS_MAPPING.name.B2B,
                dealerId,
            );
            setCustomerFollowupsCount(Array.isArray(followups) ? followups.length : 0);
        } catch (error) {
            console.error('Error fetching partner customer followups count:', error);
            setCustomerFollowupsCount(null);
        }
    }, [dealerId, loggedInUserData?.userId, isAdminOrSales]);

    useEffect(() => {
        fetchCustomerFollowupsCount();
    }, [fetchCustomerFollowupsCount]);

    const handleCustomerFollowupsClick = (): void => {
        if (!dealerId) return;
        // Carry the partner page's expiry date range over to the listing (same fallback as the cases fetch)
        const params = new URLSearchParams({ dealer_id: String(dealerId) });
        const from = expiryDateFrom || initialDateRange.from;
        const to = expiryDateTo || initialDateRange.to;
        if (from && to) {
            params.set('expiry_from', from);
            params.set('expiry_to', to);
        }
        navigate(`/customer-listing-b2b?${params.toString()}`);
    };

    // "Call customer" button on a policy row: open the customer details page (same tab) for this lead.
    // from=partner enables the partner breadcrumb + partner pill there. Locked/blocked rows never reach here.
    const handleCallCustomer = (lead: LeadRow): void => {
        if (!lead?.lead_id || !lead.customer_call?.is_callable) return;
        dispatch(setSelectedLeadData({
            lead_id: lead.lead_id,
            request_id: lead.request_id !== undefined ? String(lead.request_id) : undefined,
            proposer_name: lead.customer_name,
            policy_number: lead.policy_no,
            insurer_name: lead.insurer_name,
            assign_to: lead.assign_to,
            voicebot_status: lead.voicebot_status,
        }));
        navigate('/customer-details-b2b?from=partner');
    };

    const handleRefreshAll = async (): Promise<void> => {
        try {
            // Clear search filters
            setSearchValue('');
            
            // Reset page to first page
            setPage(0);
            
            // DO NOT reset date range - preserve existing expiryDateFrom and expiryDateTo
            
            // Refresh case details
            await fetchCaseDetails();
            
            // Refresh call details
            await fetchCallDetails();

            // Refresh "My customer followups-today" count
            await fetchCustomerFollowupsCount();

            // Explicitly call fetchLeads to ensure API is called even if filters haven't changed
            // This ensures the API is called on refresh even when bucket and dates are the same
            await loadFirstPage({ overrideSearchValue: '' });
            
            // Refresh activity data (dealer level)
            if (dealerId) {
                await fetchActivityData({ dealer_id: dealerId });
            }

            // If a lead activity modal is open, also refresh lead-level activity
            if (dealerId && activityLead) {
                const leadId = parseInt(activityLead, 10);
                if (!isNaN(leadId) && leadId > 0) {
                    await fetchActivityData({ dealer_id: dealerId, lead_id: leadId, include_customer: true });
                }
            }
            
            // Refresh disposition list
            try {
                await getDispositionList(DISPOSITION_TYPES_MAPPING.PARTNER_LEVEL);
            } catch (e) {
                console.error('Failed to refresh disposition list', e);
            }
            
            // Refresh sales hierarchy data
            if (gcdCode) {
                try {
                    await fetchSalesHierarchyData(gcdCode);
                } catch (e) {
                    console.error('Failed to refresh sales hierarchy', e);
                }
            }
        } catch (err) {
            console.error('Failed to refresh data:', err);
        }
    };

    const handleOpenSendBaseModal = (): void => {
        setOpenSendBaseModal(true);
    };

    const handleCloseSendBaseModal = (): void => {
        setOpenSendBaseModal(false);
    };

    const handleSendBaseFromModal = async (data: { start_date: string; end_date: string; partner_email: string }): Promise<void> => {
        try {
            if (!data.start_date || !data.end_date) {
                showSnackbar("Please select start and end dates to send base.", "error");
                return;
            }

            if (!data.partner_email.trim()) {
                showSnackbar("Please enter a valid email address.", "error");
                return;
            }

            // Validate advisor_emp_code
            const empCode = advisorEmpId;
            if (!empCode || empCode.trim() === '') {
                showSnackbar("Employee code is missing. Please contact support.", "error");
                return;
            }

            const advisorEmpCode = parseInt(empCode, 10);
            if (isNaN(advisorEmpCode) || advisorEmpCode <= 0) {
                showSnackbar("Invalid employee code. Please contact support.", "error");
                return;
            }

            if (!dealerId || !advisorEmpCode) {
                showSnackbar('Missing dealer or advisor information', 'error');
                return;
            }

            const request = {
                dealer_id: dealerId,
                advisor_emp_code: advisorEmpCode,
                start_date: data.start_date,
                end_date: data.end_date,
                partner_email: data.partner_email,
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

    const handleMarkDisposition = (): void => {
        if (selectedLeads.length) {
            setOpenLeadDispositionModal(true);
        } else {
            setOpenPartnerDispositionModal(true);
        }
    };

    const handleSalesHierarchyClick = (): void => {
        // Check if sales hierarchy data is present, if not fetch it
        if (!salesHierarchyData || salesHierarchyData.length === 0) {
            if (gcdCode) {
                fetchSalesHierarchyData(gcdCode).then(() => {
                    setOpenSalesHierarchyModal(true);
                }).catch((err) => {
                    console.error('Failed to fetch sales hierarchy:', err);
                });
            }
        } else {
            setOpenSalesHierarchyModal(true);
        }
    };

    // Filter handlers
    const handleSearchChange = useCallback((value: string): void => {
        setSearchValue(value);
        // Reset page to 0 when search changes
        setPage(0);
    }, []);

    // Search key is currently inferred automatically from value; handler kept for potential future use.

    const handleLeadStatusChange = useCallback((value: string): void => {
        setLeadStatusFilter(value);
        // Reset page to 0 when filter changes
        setPage(0);
    }, []);

    const handleUpcomingChange = useCallback((value: string): void => {
        setUpcomingFilter(value);
        // Reset page to 0 when filter changes
        setPage(0);
    }, []);

    const handleDateRangeChange = useCallback((from: string, to: string): void => {
        setExpiryDateFrom(from);
        setExpiryDateTo(to);
        // Reset page to 0 when date range changes
        setPage(0);
    }, []);

    const handleClearDateRange = useCallback((): void => {
        setExpiryDateFrom("");
        setExpiryDateTo("");
        // Reset page to 0 when date range changes
        setPage(0);
    }, []);

    const hasMoreLeads = leadRows.length < leadTotal;
    const infiniteScrollResetKey = `${dealerId || 0}|${searchValue}|${leadStatusFilter}|${upcomingFilter}|${expiryDateFrom}|${expiryDateTo}`;
    const handleLoadMore = useCallback(async (): Promise<void> => {
        if (casesLoading || !hasMoreLeads) {
            return;
        }
        const nextPage = page + 1;
        const success = await fetchLeads({ page: nextPage, append: true });
        if (success) {
            setPage(nextPage);
        }
    }, [casesLoading, hasMoreLeads, page, fetchLeads]);

    // Handle back button click - navigate to partner listing with saved filters
    const handleBackToPartnerListing = (): void => {
        // Save current filters before navigating (if the function exists)
        if ((window as any).savePartnerListingFiltersForNavigation) {
            (window as any).savePartnerListingFiltersForNavigation();
        }
        setNavigatingToPartnerDetails();
        navigate('/partner-listing');
    };

    // Policy Details Handlers
    const handleViewActivity = async (leadId: number, policyNo: string): Promise<void> => {
        try {
            setViewActivityRegistrationNumber(policyNo);
            setActivityLead(leadId.toString());

            if (!dealerId) return;

            // Use shared activity hook for lead-level activity
            const request: ActivityRequest = {
                dealer_id: dealerId,
                lead_id: leadId,
                // Show the lead's customer calls / dispositions too (same as customer details)
                include_customer: true,
            };

            await fetchActivityData(request);
            setOpenLeadActivityModal(true);
        } catch (err) {
            console.error('Failed to get lead activity details', err);
        }
    };

    const handleRefreshLeadActivity = async (leadId: number): Promise<void> => {
        try {
            if (!dealerId || !leadId) return;

            const request: ActivityRequest = {
                dealer_id: dealerId,
                lead_id: leadId,
                // Show the lead's customer calls / dispositions too (same as customer details)
                include_customer: true,
            };

            await fetchActivityData(request);
        } catch (err) {
            console.error('Failed to refresh lead activity details', err);
        }
    };

    const handleViewQuote = (url: string): void => {
        if (url) {
            window.open(url, "_blank");
        }
    };

    const handleViewPypDoc = async (visitId: string): Promise<void> => {
        try {
            // Clear any previous links
            setOfflineInsurerLink("");
            setPypDocPlainLink("");
            setLoadingBitly(true);

            // Fetch the latest PYP doc URL. We intentionally ignore Bitly here,
            // as this flow should only be responsible for viewing the PYP document.
            const response = await partnerService.getBitlyPypDocUrl(visitId);
            if (response?.statusCode === 200 && response?.data?.pypDocUrl) {
                setPypDocPlainLink(response.data.pypDocUrl);
            }

            // Open the existing PYP doc viewer popover anchored to the page.
            setLeadActionsAnchorEl(document.body); // Use body as anchor for modal
        } catch (err) {
            console.error('Failed to get PYP document URL', err);
        } finally {
            setLoadingBitly(false);
        }
    };

    const handleViewRenewalNotice = async (visitId: string): Promise<void> => {
        try {
            const response = await partnerService.getBitlyPypDocUrl(visitId);
            if (response?.statusCode === 200 && response?.data?.renewalDocUrlLink) {
                setRenewalNoticeUrl(response.data.renewalDocUrlLink);
                setRenewalNoticeAnchorEl(document.body);
            } else {
                showSnackbar('Renewal Notice not available', 'error');
            }
        } catch (err) {
            console.error('Failed to get Renewal Notice URL', err);
            showSnackbar('Renewal Notice not available', 'error');
        }
    };

    const handleSelectAllLeads = (checked: boolean): void => {
        if (checked) {
            const allLeadIds = leadRows.map((row) => row.lead_id);
            setSelectedLeads(allLeadIds);
            // Set last selected to first lead when selecting all
            setLastSelectedPolicyId(allLeadIds.length > 0 ? allLeadIds[0] : null);
            setBitlyBarOpen(allLeadIds.length > 0);
            // Reset sent count when selection changes
            setBitlySentCount(0);
        } else {
            setSelectedLeads([]);
            setLastSelectedPolicyId(null);
            setBitlySentCount(0);
            setBitlyBarOpen(false);
        }
    };

    const handleSelectLead = (leadId: number, checked: boolean): void => {
        if (checked) {
            setSelectedLeads((prev) => {
                // Avoid duplicates
                if (prev.includes(leadId)) {
                    return prev;
                }
                const newSelected = [...prev, leadId];
                // Reset sent count when selection changes
                setBitlySentCount(0);
                // Update bar visibility
                setBitlyBarOpen(newSelected.length > 0);
                return newSelected;
            });
            // Update last selected when checking
            setLastSelectedPolicyId(leadId);
        } else {
            setSelectedLeads((prev) => {
                const newSelected = prev.filter((id) => id !== leadId);
                // Reset sent count when selection changes
                setBitlySentCount(0);
                // Update bar visibility
                setBitlyBarOpen(newSelected.length > 0);
                // If we're unchecking the last selected, update it to the most recent remaining
                if (lastSelectedPolicyId === leadId) {
                    setLastSelectedPolicyId(newSelected.length > 0 ? newSelected[newSelected.length - 1] : null);
                }
                return newSelected;
            });
        }

    };

    const handlePolicyCardClick = (lead: LeadRow): void => {
        // Card click should trigger checkbox selection (unified flow)
        const isCurrentlySelected = selectedLeads.includes(lead.lead_id);
        // Toggle the checkbox state
        handleSelectLead(lead.lead_id, !isCurrentlySelected);
    };

    const closeBitlyBar = (): void => {
        setBitlyBarOpen(false);
        setBitlyShowSuccess(false);
        setSelectedLeads([]);  // Clear all selected checkboxes
        setLastSelectedPolicyId(null);  // Reset last selected policy
        setBitlySentCount(0);  // Reset sent count
    };

    const handleSendBitly = (): void => {
        if (selectedLeads.length === 0) {
            showSnackbar('Please select at least one policy to send Bitly.', 'error');
            return;
        }
        setOpenSendRnBitlyModal(true);
    };

    const handleSendRnBitlyFromModal = async (partnerEmail: string): Promise<void> => {
        if (!partnerEmail.trim()) {
            showSnackbar("Please enter a valid email address.", "error");
            return;
        }

        if (selectedLeads.length === 0) {
            showSnackbar('Please select at least one policy to send Bitly.', 'error');
            return;
        }

        // Validate advisor_emp_code
        const empCode = advisorEmpId;
        if (!empCode || empCode.trim() === '') {
            showSnackbar("Employee code is missing. Please contact support.", "error");
            return;
        }

        const advisorEmpCode = parseInt(empCode, 10);
        if (isNaN(advisorEmpCode) || advisorEmpCode <= 0) {
            showSnackbar("Invalid employee code. Please contact support.", "error");
            return;
        }

        if (!dealerId || !advisorEmpCode) {
            showSnackbar('Missing dealer or advisor information', 'error');
            return;
        }

        // Send ALL selectedLeads, not just lastSelectedPolicyId
        const response = await sendBitlyForLeads({
            dealerId,
            advisorEmpCode,
            leadIds: selectedLeads, // Use all selected leads
            partnerEmail: partnerEmail.trim(),
        });

        if (!response) {
            showSnackbar('Failed to send Bitly link(s).', 'error');
            return;
        }

        // Clear selected leads after successful send
        setSelectedLeads([]);
        setLastSelectedPolicyId(null);
        setBitlySentCount(0);
        setBitlyBarOpen(false);
        setOpenSendRnBitlyModal(false);

        showSnackbar("RN/Bitly sent successfully.", "success");
    };

    // Bitly/PYP API expects the LMW mongo id (visit_id), not the LMS lead_id
    const getSelectedVisitId = (): string | null => {
        const selectedRow = leadRows.find((row) => row.lead_id === lastSelectedPolicyId);
        return selectedRow?.visit_id ? selectedRow.visit_id.toString() : null;
    };

    const handleViewBitly = async (): Promise<void> => {
        // View Bitly should work with the last selected policy
        if (!lastSelectedPolicyId) {
            showSnackbar('Please select a policy to view Bitly.', 'error');
            return;
        }

        try {
            // Clear any previous links
            setOfflineInsurerLink("");
            setPypDocPlainLink("");
            setLoadingBitly(true);

            // Fetch the Bitly link for the last selected policy
            const visitId = getSelectedVisitId();
            if (!visitId) {
                showSnackbar('Bitly link not available', 'error');
                return;
            }
            const response = await partnerService.getBitlyPypDocUrl(visitId);
            if (response?.statusCode === 200) {
                // Use bitlyUrl if available, otherwise fall back to pypDocUrl
                const url = response.data?.bitlyUrl || response.data?.pypDocUrl;
                if (url) {
                    setPypDocPlainLink(url);
                    // Store bitlyUrl in offlineInsurerLink for compatibility
                    if (response.data?.bitlyUrl) {
                        setOfflineInsurerLink(response.data.bitlyUrl);
                    }
                    // Open the link in a new tab
                    window.open(url, '_blank');
                } else {
                    showSnackbar('Bitly link not available', 'error');
                }
            } else {
                showSnackbar('Failed to get Bitly link', 'error');
            }
        } catch (err) {
            console.error('Failed to get Bitly link', err);
            showSnackbar('Failed to get Bitly link', 'error');
        } finally {
            setLoadingBitly(false);
        }
    };

    const handleCopyBitly = async (): Promise<void> => {
        // Copy Bitly should work with the last selected policy
        if (!lastSelectedPolicyId) {
            showSnackbar('Please select a policy to copy Bitly.', 'error');
            return;
        }

        try {
            setLoadingBitly(true);
            // Fetch the Bitly link for the last selected policy
            const visitId = getSelectedVisitId();
            if (!visitId) {
                showSnackbar('Bitly link not available', 'error');
                return;
            }
            const response = await partnerService.getBitlyPypDocUrl(visitId);
            if (response?.statusCode === 200) {
                // Use bitlyUrl if available, otherwise fall back to pypDocUrl
                const url = response.data?.bitlyUrl || response.data?.pypDocUrl;
                if (url) {
                    await navigator.clipboard.writeText(url);
                    showSnackbar('Bitly link copied', 'success');
                } else {
                    showSnackbar('Bitly link not available', 'error');
                }
            } else {
                showSnackbar('Failed to get Bitly link', 'error');
            }
        } catch (err) {
            console.error('Failed to copy Bitly link', err);
            showSnackbar('Failed to copy Bitly link', 'error');
        } finally {
            setLoadingBitly(false);
        }
    };

    return (
        <>
            <Box className="partner-details-root">
                <PartnerHeaderV2
                    dealerName={dealerName}
                    gcdCode={gcdCode}
                    mtdRagColor={mtdRagColor}
                    threeMonthColor={threeMonthColor}
                    disableCall={false}
                    isPartnerAdvisor={isPartnerAdvisor}
                    maskedMobile={caseDetails.masked_mobile}
                    defaultAlternateContactName={caseDetails.default_alternate_contact_name}
                    defaultAlternateContactMaskedMobile={caseDetails.default_alternate_contact_mobile_masked}
                    onCallClick={handleAgentManualDial}
                    onAlternateNumbersClick={handleCallPopupToggle}
                    hasDefaultAlternateCall={Boolean(caseDetails.current_default_alternate_contact_id)}
                    onWhatsAppClick={redirectWhatsapp}
                    onRefreshClick={handleRefreshAll}
                    onSendBaseClick={handleOpenSendBaseModal}
                    onMarkDispositionClick={handleMarkDisposition}
                    openSendBaseModal={openSendBaseModal}
                    onCloseSendBaseModal={handleCloseSendBaseModal}
                    onSendBase={handleSendBaseFromModal}
                    partnerEmail={partnerEmail}
                    onBackClick={handleBackToPartnerListing}
                    customerFollowupsCount={customerFollowupsCount}
                    onCustomerFollowupsClick={handleCustomerFollowupsClick}
                />

                {/* Main Content */}
                <div className={`customer-details-container  V2 ${bitlyBarOpen ? 'with-bitly-bar' : ''}`}>
                    {/* Left side: Partner Details */}
                    <div className="left-section" ref={leftSectionRef}>
                        <PartnerDetailsPanel
                            dealerName={dealerName}
                            gcdCode={gcdCode}
                            caseDetails={caseDetails}
                            callDetails={callDetails}
                            mtdRagColor={mtdRagColor}
                            threeMonthColor={threeMonthColor}
                            onCallClick={handleAgentManualDial}
                            onWhatsAppClick={redirectWhatsapp}
                            isPartnerAdvisor={isPartnerAdvisor}
                            searchValue={searchValue}
                            onSearchChange={handleSearchChange}
                            leadStatusFilter={leadStatusFilter}
                            onLeadStatusChange={handleLeadStatusChange}
                            upcomingFilter={upcomingFilter}
                            onUpcomingChange={handleUpcomingChange}
                            expiryDateFrom={expiryDateFrom}
                            expiryDateTo={expiryDateTo}
                            onDateRangeChange={handleDateRangeChange}
                            onClearDateRange={handleClearDateRange}
                            leadRows={leadRows}
                            leadTotal={leadTotal}
                            hasMoreLeads={hasMoreLeads}
                            leadsLoading={casesLoading}
                            onLoadMoreLeads={handleLoadMore}
                            infiniteScrollResetKey={infiniteScrollResetKey}
                            selectedLeads={selectedLeads}
                            onSelectAllLeads={handleSelectAllLeads}
                            onSelectLead={handleSelectLead}
                            onCardClick={handlePolicyCardClick}
                            onViewActivity={handleViewActivity}
                            onViewQuote={handleViewQuote}
                            onViewPypDoc={handleViewPypDoc}
                            onViewRenewalNotice={handleViewRenewalNotice}
                            customerCallFilter={customerCallFilter}
                            onCustomerCallFilterChange={setCustomerCallFilter}
                            callbackDueCount={callbackDueCount}
                            loggedInUserId={Number(loggedInUserData?.userId) || undefined}
                            onCallCustomer={handleCallCustomer}
                        />
                    </div>

                    {/* Right side: Activity + Tools */}
                    <div className="right-section" ref={rightSectionRef}>
                        <PartnerActivityPanel
                            dealerId={dealerId}
                            agentName={agentName}
                            roleName={roleName}
                            employeeCode={employeeCode}
                            partnerActivityData={partnerActivityData}
                            fetchActivityData={fetchActivityData}
                            activityLoading={activityLoading}
                            activityError={activityError}
                            submitActivityComment={submitActivityComment}
                        />
                        <PartnerToolsPanel
                            onSalesHierarchyClick={handleSalesHierarchyClick}
                        />
                    </div>
                </div>
            </Box>
            <Popper
                open={Boolean(callPopupAnchorEl)}
                anchorEl={callPopupAnchorEl}
                placement="bottom-start"
                className="alt-numbers-popup-popper"
                modifiers={[
                    {
                        name: 'offset',
                        options: {
                            offset: [0, 8],
                        },
                    },
                ]}
            >
                <ClickAwayListener onClickAway={handleCloseCallPopup}>
                    <div>
                        {renderCallPopupContent()}
                    </div>
                </ClickAwayListener>
            </Popper>

            {/* Lead Disposition Modal */}
            <LeadDispositionModal
                open={openLeadDispositionModal}
                onClose={() => setOpenLeadDispositionModal(false)}
                selectedLeads={selectedLeads}
                fetchLeads={loadFirstPage}
                fetchActivityData={fetchActivityData}
            />
            
            {/* Partner Disposition Modal */}
            <PartnerDispositionModal
                open={openPartnerDispositionModal}
                onClose={() => setOpenPartnerDispositionModal(false)}
                renewalCallData={{}}
                fetchLeads={loadFirstPage}
                fetchActivityData={fetchActivityData}
            />

            {/* Sales Hierarchy Modal */}
            <SalesHierarchyModal
                open={openSalesHierarchyModal}
                onClose={() => setOpenSalesHierarchyModal(false)}
                salesHierarchyData={{ data: salesHierarchyData } as SalesHierarchyData}
                loading={salesHierarchyLoading}
            />

            {/* Lead Activity Modal */}
            <LeadActivityModal
                open={openLeadActivityModal}
                onClose={() => setOpenLeadActivityModal(false)}
                activityData={activityData}
                viewActivityRegistrationNumber={viewActivityRegistrationNumber}
                leadId={parseInt(activityLead) || 0}
                dealerId={dealerId}
                agentName={agentName}
                roleName={roleName}
                employeeCode={employeeCode}
                submitActivityComment={submitActivityComment}
                loading={activityLoading}
                error={activityError}
                onRefreshLeadActivity={handleRefreshLeadActivity}
            />

            {/* View PYP Bitly Modal */}
            <ViewPypBitlyModal
                anchorEl={leadActionsAnchorEl}
                onClose={() => {
                    setLeadActionsAnchorEl(null);
                }}
                offlineInsurerLink={offlineInsurerLink}
                loadingBitly={loadingBitly}
                pypDocPlainLink={pypDocPlainLink}
            />

            {/* Renewal Notice Popover */}
            <Popover
                open={Boolean(renewalNoticeAnchorEl)}
                anchorEl={renewalNoticeAnchorEl}
                onClose={() => { setRenewalNoticeAnchorEl(null); setRenewalNoticeUrl(""); }}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: 2,
                            boxShadow: "0px 4px 20px rgba(0,0,0,0.2)",
                            backgroundColor: "#f9f9f9",
                            p: 1,
                        },
                    },
                }}
            >
                <Box sx={{ height: "90vh", width: "600px" }}>
                    <iframe
                        src={renewalNoticeUrl}
                        width="100%"
                        height="100%"
                        style={{ border: "none" }}
                        title="Renewal Notice"
                    />
                </Box>
            </Popover>

            {/* Send Partner RN/Bitly Modal */}
            <SendPartnerRnBitlyModalV2
                open={openSendRnBitlyModal}
                onClose={() => setOpenSendRnBitlyModal(false)}
                onSend={handleSendRnBitlyFromModal}
                partnerEmail={partnerEmail}
            />

            <BitlyBottomBar
                open={bitlyBarOpen}
                mode={selectedLeads.length === 1 ? 'single' : 'multi'}
                selectedCount={selectedLeads.length}
                bitlySentCount={bitlySentCount}
                isSending={bitlyLoading}
                successText={''}
                showSuccess={bitlyShowSuccess}
                onSendBitly={handleSendBitly}
                onViewBitly={selectedLeads.length === 1 ? handleViewBitly : undefined}
                onCopyBitly={selectedLeads.length === 1 ? handleCopyBitly : undefined}
                onClose={closeBitlyBar}
            />

            {/* Simple Snackbar */}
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

export default PartnerDetailsV2;
