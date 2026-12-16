import React from 'react';
import type { CaseDetails, CallDetails, LeadRow } from '../../types/partnerDetails';
import RenewalCaseDetails from './RenewalCaseDetails';
import PartnerDetailsFiltersV2 from './PartnerDetailsFiltersV2';
import PolicyDetailsSectionV2 from './PolicyDetailsSectionV2';
import type { CustomerCallFilter } from '../customer-call/CustomerCallControls';
import '../../css/pages/partner-details-v2.css';

interface PartnerDetailsPanelProps {
    dealerName: string;
    gcdCode: string;
    caseDetails: CaseDetails;
    callDetails: CallDetails;
    mtdRagColor: string;
    threeMonthColor: string;
    onCallClick: () => void;
    onWhatsAppClick: () => void;
    isPartnerAdvisor: boolean;
    // Filter props
    searchValue: string;
    onSearchChange: (value: string) => void;
    leadStatusFilter: string;
    onLeadStatusChange: (value: string) => void;
    upcomingFilter: string;
    onUpcomingChange: (value: string) => void;
    expiryDateFrom: string;
    expiryDateTo: string;
    onDateRangeChange: (from: string, to: string) => void;
    onClearDateRange: () => void;
    // Policy Details props
    leadRows: LeadRow[];
    leadTotal: number;
    hasMoreLeads: boolean;
    leadsLoading: boolean;
    onLoadMoreLeads: () => void;
    infiniteScrollResetKey: string;
    selectedLeads: number[];
    onSelectAllLeads: (checked: boolean) => void;
    onSelectLead: (leadId: number, checked: boolean) => void;
    onCardClick: (lead: LeadRow) => void;
    onViewActivity: (leadId: number, policyNo: string) => void;
    onViewQuote: (url: string) => void;
    onViewPypDoc: (visitId: string) => void;
    onViewRenewalNotice: (visitId: string) => void;
    // Customer calling (partner -> customer)
    customerCallFilter: CustomerCallFilter;
    onCustomerCallFilterChange: (value: CustomerCallFilter) => void;
    callbackDueCount?: number | null;
    loggedInUserId?: number;
    onCallCustomer: (lead: LeadRow) => void;
}

const PartnerDetailsPanel: React.FC<PartnerDetailsPanelProps> = ({
    dealerName: _dealerName,
    gcdCode: _gcdCode,
    caseDetails,
    callDetails,
    mtdRagColor: _mtdRagColor,
    threeMonthColor: _threeMonthColor,
    onCallClick: _onCallClick,
    onWhatsAppClick: _onWhatsAppClick,
    isPartnerAdvisor: _isPartnerAdvisor,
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
    leadRows,
    leadTotal,
    hasMoreLeads,
    leadsLoading,
    onLoadMoreLeads,
    infiniteScrollResetKey,
    selectedLeads,
    onSelectAllLeads,
    onSelectLead,
    onCardClick,
    onViewActivity,
    onViewQuote,
    onViewPypDoc,
    onViewRenewalNotice,
    customerCallFilter,
    onCustomerCallFilterChange,
    callbackDueCount,
    loggedInUserId,
    onCallCustomer,
}) => {
    return (
        <div className="left-section-inner">
            {/* Section 1: Renewal Case Details */}
            <RenewalCaseDetails
                caseDetails={caseDetails}
                callDetails={callDetails}
            />
            {/* Section 2: Filter Section */}
            <PartnerDetailsFiltersV2
                searchValue={searchValue}
                onSearchChange={onSearchChange}
                leadStatusFilter={leadStatusFilter}
                onLeadStatusChange={onLeadStatusChange}
                upcomingFilter={upcomingFilter}
                onUpcomingChange={onUpcomingChange}
                expiryDateFrom={expiryDateFrom}
                expiryDateTo={expiryDateTo}
                onDateRangeChange={onDateRangeChange}
                onClearDateRange={onClearDateRange}
            />
            {/* Section 3: Policy Details */}
            <PolicyDetailsSectionV2
                leadRows={leadRows}
                leadTotal={leadTotal}
                hasMore={hasMoreLeads}
                isLoading={leadsLoading}
                onLoadMore={onLoadMoreLeads}
                resetKey={infiniteScrollResetKey}
                selectedLeads={selectedLeads}
                onSelectAll={onSelectAllLeads}
                onSelectLead={onSelectLead}
                onCardClick={onCardClick}
                onViewActivity={onViewActivity}
                onViewQuote={onViewQuote}
                onViewPypDoc={onViewPypDoc}
                onViewRenewalNotice={onViewRenewalNotice}
                customerCallFilter={customerCallFilter}
                onCustomerCallFilterChange={onCustomerCallFilterChange}
                callbackDueCount={callbackDueCount}
                loggedInUserId={loggedInUserId}
                onCallCustomer={onCallCustomer}
            />
        </div>
    );
};

export default PartnerDetailsPanel;

