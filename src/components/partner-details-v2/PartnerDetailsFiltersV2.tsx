import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    TextField,
    FormControl,
    Select,
    MenuItem,
    Chip,
    IconButton,
    OutlinedInput,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import DateRangePickerV2 from './DateRangePickerV2';
import { PARNTER_LEAD_STATUS_MAPPING, RENEWALS_PARTNER_PAGE_BUCKET } from '../../constants/appConfig';
import '../../css/pages/partner-details-v2.css';

interface PartnerDetailsFiltersV2Props {
    // Search
    searchValue: string;
    onSearchChange: (value: string) => void;
    
    // Filters
    leadStatusFilter: string;
    onLeadStatusChange: (value: string) => void;
    upcomingFilter: string;
    onUpcomingChange: (value: string) => void;
    
    // Date Range
    expiryDateFrom: string;
    expiryDateTo: string;
    onDateRangeChange: (from: string, to: string) => void;
    onClearDateRange: () => void;
}

const PartnerDetailsFiltersV2: React.FC<PartnerDetailsFiltersV2Props> = ({
    searchValue,
    onSearchChange,
    leadStatusFilter,
    onLeadStatusChange,
    upcomingFilter,
    onUpcomingChange,
    expiryDateFrom,
    expiryDateTo,
    onDateRangeChange,
    onClearDateRange,
}) => {
    const [placeholderIndex, setPlaceholderIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);
    const [placeholderText, setPlaceholderText] = useState('');
    const [localSearchValue, setLocalSearchValue] = useState<string>(searchValue);
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const placeholders = [
        'Customer Name...',
        'Policy Number...',
        'Request ID...',
    ];

    // Sync local state with prop
    useEffect(() => {
        setLocalSearchValue(searchValue);
    }, [searchValue]);

    // Animated placeholder 
    useEffect(() => {
       if (localSearchValue) return;

        const currentText = placeholders[placeholderIndex];
        let timer: ReturnType<typeof setTimeout>;

        if (!isDeleting) {
            // Typing
            timer = setTimeout(() => {
                setPlaceholderText((prev) =>
                    currentText.substring(0, prev.length + 1)
                );

                if (placeholderText === currentText) {
                    setTimeout(() => setIsDeleting(true), 1200); 
                }
            }, 90);
        } else {
            timer = setTimeout(() => {
                setPlaceholderText((prev) =>
                    currentText.substring(0, prev.length - 1)
                );

                if (placeholderText === '') {
                    setIsDeleting(false);
                    setPlaceholderIndex(
                        (prev) => (prev + 1) % placeholders.length
                    );
                }
            }, 50);
        }

        return () => clearTimeout(timer);
        }, [
             placeholderText,
             isDeleting,
             placeholderIndex,
             localSearchValue
            ]
    );


    // Debounced search handler
    useEffect(() => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        if (localSearchValue.trim().length >= 2) {
            debounceTimerRef.current = setTimeout(() => {
                onSearchChange(localSearchValue);
            }, 500);
        } else if (localSearchValue.trim().length === 0) {
            // Clear search immediately when input is empty
            onSearchChange('');
        }

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [localSearchValue, onSearchChange]);

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // Basic validation - allow alphanumeric and spaces
        if (value === '' || /^[a-zA-Z0-9\s\/\\\-_]*$/.test(value)) {
            setLocalSearchValue(value);
        }
    };

    const handleClearSearch = () => {
        setLocalSearchValue('');
        onSearchChange('');
    };

    // Format date for display in chip
    const formatDateForChip = (dateString: string): string => {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            });
        } catch {
            return dateString;
        }
    };

    const hasDateRange = expiryDateFrom && expiryDateTo;

    return (
        <Box className="partner-filters-v2-container">
            {/* Filter Row */}
            <Box className="partner-filters-v2-row">
                {/* Search Input */}
                <Box className="partner-search-input-wrapper">
                    <SearchIcon className="partner-search-icon" />
                    <TextField
                        className="partner-search-input"
                        placeholder={'Search by ' + placeholderText}
                        value={localSearchValue}
                        onChange={handleSearchChange}
                        size="small"
                        fullWidth
                        InputProps={{
                            endAdornment: localSearchValue && (
                                <IconButton
                                    size="small"
                                    onClick={handleClearSearch}
                                    sx={{ padding: '4px' }}
                                >
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            ),
                        }}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                fontFamily: 'Poppins',
                                borderRadius: '8px',
                            },
                            '& .MuiInputBase-input': {
                                fontFamily: 'Poppins',
                                fontSize: '14px',
                            },
                        }}
                    />
                </Box>

                {/* Lead Status Dropdown */}
                <FormControl size="small" className="partner-filter-dropdown">
                    <Select
                        value={leadStatusFilter}
                        label="Lead Status"
                        onChange={(e) => onLeadStatusChange(e.target.value)}
                        sx={{ fontFamily: 'Poppins', borderRadius: '8px',fontSize: '13px',fontWeight: '500',color: '#333846',height: '44px',minWidth: '80px' }}
                        input={<OutlinedInput notched={false} />}
                        displayEmpty
                    >
                        <MenuItem value={PARNTER_LEAD_STATUS_MAPPING.ALL}>All Lead</MenuItem>
                        <MenuItem value={PARNTER_LEAD_STATUS_MAPPING.OPEN}>Open</MenuItem>
                        <MenuItem value={PARNTER_LEAD_STATUS_MAPPING.CLOSED}>Closed</MenuItem>
                        <MenuItem value={PARNTER_LEAD_STATUS_MAPPING.BOOKING_PENDING}>
                            Booking Pending
                        </MenuItem>
                    </Select>
                </FormControl>

                {/* Upcoming Dropdown */}
                <FormControl size="small" className="partner-filter-dropdown">
                    <Select
                        value={upcomingFilter}
                        label="Status"
                        onChange={(e) => onUpcomingChange(e.target.value)}
                        sx={{ fontFamily: 'Poppins', borderRadius: '8px',fontSize: '13px',fontWeight: '500',color: '#333846',height: '44px',minWidth: '80px' }}
                        input={<OutlinedInput notched={false} />}
                        displayEmpty
                    >
                        <MenuItem value={RENEWALS_PARTNER_PAGE_BUCKET.ALL}>All</MenuItem>
                        <MenuItem value={RENEWALS_PARTNER_PAGE_BUCKET.UPCOMING}>Upcoming</MenuItem>
                        <MenuItem value={RENEWALS_PARTNER_PAGE_BUCKET.GRACE}>Grace</MenuItem>
                        <MenuItem value={RENEWALS_PARTNER_PAGE_BUCKET.LOST}>Lost</MenuItem>
                        <MenuItem value={RENEWALS_PARTNER_PAGE_BUCKET.RENEWED}>Renewed</MenuItem>
                    </Select>
                </FormControl>

                {/* Date Range Picker */}
                <DateRangePickerV2
                    onDateRangeChange={onDateRangeChange}
                    expiryDateFrom={expiryDateFrom}
                    expiryDateTo={expiryDateTo}
                />
            </Box>

            {/* Active Filter Chips - Only for Expiry Date */}
            {hasDateRange && (
                <Box className="partner-active-filters-v2">
                    <Chip
                        label={`Expiry: ${formatDateForChip(expiryDateFrom)} - ${formatDateForChip(expiryDateTo)}`}
                        onDelete={onClearDateRange}
                        deleteIcon={<CloseIcon />}
                        sx={{
                            fontFamily: 'Poppins',
                            fontSize: '13px',
                            height: '32px',
                            '& .MuiChip-deleteIcon': {
                                fontSize: '18px',
                            },
                        }}
                    />
                </Box>
            )}
        </Box>
    );
};

export default PartnerDetailsFiltersV2;

