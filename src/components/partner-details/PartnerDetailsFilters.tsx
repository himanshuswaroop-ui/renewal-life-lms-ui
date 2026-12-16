import React from 'react';
import {
    Box,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
} from '@mui/material';
import DateRangePicker from '../partner-listing/DateRangePicker';
import ActiveFilters from '../partner-listing/ActiveFilters';
import { PARNTER_LEAD_STATUS_MAPPING, RENEWALS_PARTNER_PAGE_BUCKET } from '../../constants/appConfig';

interface PartnerDetailsFiltersProps {
    // Date range props
    onDateRangeChange: (from: string, to: string) => void;
    onDateSelect: (value: string) => void;
    selectedDate: string;
    expiryDateFrom: string;
    expiryDateTo: string;
    
    // Search props
    searchKey: string;
    searchValue: string;
    onSearchKeyChange: (value: string) => void;
    onSearchValueChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    
    // Filter props
    todayFilter: string;
    upcomingFilter: string;
    onTodayFilterChange: (value: string) => void;
    onUpcomingFilterChange: (value: string) => void;
    partnerLeadStatusFilter: string;
    onPartnerLeadStatusFilterChange: (value: string) => void;
    
    
    // Action props
    selectedLeads: number[];
    onSendRnBitly: () => void;
    onSendBase: () => void;
    
    // Active filters props
    activeFilters: { key: string; label: string; value: string }[];
    onRemoveFilter: (key: string) => void;
    onClearAllFilters: () => void;
}

const PartnerDetailsFilters: React.FC<PartnerDetailsFiltersProps> = ({
    onDateRangeChange,
    onDateSelect,
    selectedDate,
    expiryDateFrom,
    expiryDateTo,
    searchKey,
    searchValue,
    onSearchKeyChange,
    onSearchValueChange,
    //todayFilter,
    upcomingFilter,
    //onTodayFilterChange,
    onUpcomingFilterChange,
    partnerLeadStatusFilter,
    onPartnerLeadStatusFilterChange,
    selectedLeads,
    onSendRnBitly,
    onSendBase,
    activeFilters,
    onRemoveFilter,
    onClearAllFilters,
}) => {
    return (
        <>
            {/* Search Input */}
            <Box className="search-row" display="flex" alignItems="center" gap={2}>
                <FormControl size="small" sx={{ width: '20%' }}>
                    <InputLabel id="search-label" className="search-by-input" sx={{fontFamily:"Poppins"}}>Search By</InputLabel>
                    <Select
                        labelId="search-label"
                        value={searchKey}
                        label="Search By"
                        onChange={(e: any) => onSearchKeyChange(e.target.value)}
                        sx={{fontFamily:"Poppins"}}
                    >
                        <MenuItem value="customer_name">Customer Name</MenuItem>
                        <MenuItem value="policy_number">Policy No</MenuItem>
                        <MenuItem value="request_id">Request ID</MenuItem>
                    </Select>
                </FormControl>
                <TextField
                    placeholder={searchKey === 'request_id' ? 'Enter Request ID' : 'Enter Value'}
                    size="small"
                    disabled={!searchKey}
                    value={searchValue}
                    onChange={onSearchValueChange}
                    type={searchKey === 'request_id' ? 'number' : 'text'}
                    inputProps={searchKey === 'request_id' ? { min: 0 } : {}}
                />
            </Box>

            {/* Filter Toolbar and Active Filters */}
            <Box className="expiry-toolbar">
                <DateRangePicker
                    onDateRangeChange={onDateRangeChange}
                    onDateSelect={onDateSelect}
                    selectedDate={selectedDate}
                    expiryDateFrom={expiryDateFrom}
                    expiryDateTo={expiryDateTo}
                />
                {/* <FormControl size="small" className="expiry-dropdown" sx={{ minWidth: '7%' }}>
                    <InputLabel sx={{fontFamily:"Poppins"}}>Date</InputLabel>
                    <Select
                        value={todayFilter}
                        label="Today"
                        onChange={(e: any) => onTodayFilterChange(e.target.value)}
                        sx={{fontFamily:"Poppins"}}
                    >
                        <MenuItem value="">None</MenuItem>
                        <MenuItem value="Today">Today</MenuItem>
                        <MenuItem value="3 Days">3 Days</MenuItem>
                        <MenuItem value="7 Days">7 Days</MenuItem>
                    </Select>
                </FormControl> */}

                <FormControl size="small" className="expiry-dropdown" sx={{ minWidth: '150px' }}>
                    <InputLabel sx={{ fontFamily: "Poppins", background: "#fff", paddingRight: "28px" }}>Lead Status</InputLabel>
                    <Select
                        value={partnerLeadStatusFilter}
                        label={PARNTER_LEAD_STATUS_MAPPING.ALL}
                        onChange={(e: any) => onPartnerLeadStatusFilterChange(e.target.value)}
                        sx={{ fontFamily: "Poppins" }}
                    >
                        <MenuItem value={PARNTER_LEAD_STATUS_MAPPING.ALL}>All</MenuItem>
                        <MenuItem value={PARNTER_LEAD_STATUS_MAPPING.OPEN}>Open</MenuItem>
                        <MenuItem value={PARNTER_LEAD_STATUS_MAPPING.CLOSED}>Closed</MenuItem>
                        <MenuItem value={PARNTER_LEAD_STATUS_MAPPING.BOOKING_PENDING}>Booking Pending</MenuItem>
                    </Select>
                </FormControl>

                <FormControl size="small" className="expiry-dropdown" sx={{ minWidth: '7%' }}>
                    <InputLabel sx={{fontFamily:"Poppins"}}>Status</InputLabel>
                    <Select
                        value={upcomingFilter}
                        label={RENEWALS_PARTNER_PAGE_BUCKET.UPCOMING}
                        onChange={(e: any) => onUpcomingFilterChange(e.target.value)}
                        sx={{fontFamily:"Poppins"}}
                    >
                        <MenuItem value={RENEWALS_PARTNER_PAGE_BUCKET.ALL}>All</MenuItem>
                        <MenuItem value={RENEWALS_PARTNER_PAGE_BUCKET.UPCOMING}>Upcoming</MenuItem>
                        <MenuItem value={RENEWALS_PARTNER_PAGE_BUCKET.GRACE}>Grace</MenuItem>
                        <MenuItem value={RENEWALS_PARTNER_PAGE_BUCKET.LOST}>Lost</MenuItem>
                        <MenuItem value={RENEWALS_PARTNER_PAGE_BUCKET.RENEWED}>Renewed</MenuItem>
                    </Select>
                </FormControl>

                <Button
                    size="large"
                    variant="outlined"
                    disabled={!selectedLeads.length}
                    onClick={onSendRnBitly}
                    sx={{fontFamily:"Poppins",textTransform:"capitalize"}}
                >
                    Send RN / Bitly
                </Button>
                <Button size="large" variant="outlined" sx={{fontFamily:"Poppins",textTransform:"capitalize"}} onClick={onSendBase}>
                    Send Base
                </Button>
            </Box>

            {/* Active Filters - placed beneath toolbar */}
            <Box style={{ margin: '0 24px 16px' }}>
                <ActiveFilters
                    activeFilters={activeFilters}
                    onRemoveFilter={onRemoveFilter}
                    onClearAllFilters={onClearAllFilters}
                />
            </Box>
        </>
    );
};

export default PartnerDetailsFilters;
