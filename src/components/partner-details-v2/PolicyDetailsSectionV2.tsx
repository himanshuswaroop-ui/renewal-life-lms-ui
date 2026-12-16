import React, { useState, useEffect, useRef } from 'react';
import {
    Paper,
    Box,
    Typography,
    Checkbox,
    IconButton,
    Tooltip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import PolicyCardV2 from './PolicyCardV2';
import type { LeadRow } from '../../types/partnerDetails';
import { CustomerCallSegmentedFilter, type CustomerCallFilter } from '../customer-call/CustomerCallControls';
import '../../css/pages/partner-details-v2.css';

interface PolicyDetailsSectionV2Props {
    leadRows: LeadRow[];
    leadTotal: number;
    hasMore: boolean;
    isLoading: boolean;
    onLoadMore: () => void;
    selectedLeads: number[];
    onSelectAll: (checked: boolean) => void;
    onSelectLead: (leadId: number, checked: boolean) => void;
    onCardClick: (lead: LeadRow) => void;
    onViewActivity: (leadId: number, policyNo: string) => void;
    onViewQuote: (url: string) => void;
    onViewPypDoc: (visitId: string) => void;
    onViewRenewalNotice: (visitId: string) => void;
    resetKey: string;
    // Customer calling (partner -> customer)
    customerCallFilter: CustomerCallFilter;
    onCustomerCallFilterChange: (value: CustomerCallFilter) => void;
    callbackDueCount?: number | null;
    loggedInUserId?: number;
    onCallCustomer: (lead: LeadRow) => void;
}

const PolicyDetailsSectionV2: React.FC<PolicyDetailsSectionV2Props> = ({
    leadRows,
    leadTotal,
    hasMore,
    isLoading,
    onLoadMore,
    selectedLeads,
    onSelectAll,
    onSelectLead,
    onCardClick,
    onViewActivity,
    onViewQuote,
    onViewPypDoc,
    onViewRenewalNotice,
    resetKey,
    customerCallFilter,
    onCustomerCallFilterChange,
    callbackDueCount,
    loggedInUserId,
    onCallCustomer,
}) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const loadMoreRef = useRef<HTMLDivElement | null>(null);
    const lastTriggerLengthRef = useRef<number>(-1);

    const allSelected = leadRows.length > 0 && selectedLeads.length === leadRows.length;
    const someSelected = selectedLeads.length > 0 && selectedLeads.length < leadRows.length;

    const handleSelectAll = (checked: boolean) => {
        onSelectAll(checked);
    };

    const handleToggleExpand = () => {
        setIsExpanded(!isExpanded);
    };
    useEffect(() => {
        lastTriggerLengthRef.current = -1;
    }, [resetKey]);
    useEffect(() => {
        lastTriggerLengthRef.current = -1;
    }, [resetKey]);

    useEffect(() => {
        if (!hasMore || isLoading) {
            return;
        }

        const node = loadMoreRef.current;
        if (!node) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const [entry] = entries;
                if (!entry?.isIntersecting) return;
                if (isLoading || !hasMore) return;
                if (lastTriggerLengthRef.current === leadRows.length) return;
                lastTriggerLengthRef.current = leadRows.length;
                onLoadMore();
            },
            { rootMargin: '200px 0px', threshold: 0.1 }
        );

        observer.observe(node);

        return () => {
            observer.disconnect();
        };
    }, [hasMore, isLoading, onLoadMore, leadRows.length]);

    return (
        <Paper
            className="policy-details-section-v2"
            sx={{
                borderRadius: '12px',
                backgroundColor: '#FFFFFF',
                boxShadow: '0px 2px 12px rgba(36, 40, 44, 0.08)',
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px 16px',
                    flexWrap: 'wrap',
                    padding: '16px',
                    borderBottom: isExpanded ? '1px solid #E0E0E0' : 'none',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Tooltip
                        arrow 
                        title={allSelected ? 'Deselect' : 'Select all leads'}
                        slotProps={{
                            popper: {
                                modifiers: [
                                  {
                                      name: 'offset',
                                      options: {
                                        offset: [20, -10],
                                      },
                                  },
                                ],
                            },
                        }}
                    >
                    <Checkbox
                        checked={allSelected}
                        indeterminate={someSelected}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        sx={{ padding: 0 }}
                    />
                    </Tooltip>
                    <Typography
                        sx={{
                            fontFamily: 'Poppins',
                            fontSize: '17px',
                            fontWeight: 600,
                            color: '#333846',
                        }}
                    >
                        Number of Policies - {leadTotal.toString().padStart(2, '0')}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginLeft: 'auto' }}>
                <CustomerCallSegmentedFilter
                    value={customerCallFilter}
                    onChange={onCustomerCallFilterChange}
                    callbackDueCount={callbackDueCount}
                />
                <IconButton
                    onClick={handleToggleExpand}
                    size="small"
                    sx={{
                        padding: '4px',
                    }}
                >
                    {isExpanded ? (
                        <ExpandLessIcon sx={{ fontSize: '24px', color: '#000000' }} />
                    ) : (
                        <ExpandMoreIcon sx={{ fontSize: '24px', color: '#000000' }} />
                    )}
                </IconButton>
                </Box>
            </Box>

            {/* Policy Cards List */}
            {isExpanded && (
                <Box>
                    {leadRows.length === 0 ? (
                        <Typography
                            sx={{
                                fontFamily: 'Poppins',
                                fontSize: '14px',
                                color: '#666666',
                                textAlign: 'center',
                                padding: '32px',
                            }}
                        >
                            No policies found
                        </Typography>
                    ) : (
                        <>
                            {leadRows.map((policy) => (
                                <PolicyCardV2
                                    key={policy.lead_id}
                                    policy={policy}
                                    isSelected={selectedLeads.includes(policy.lead_id)}
                                    onSelect={(checked) => onSelectLead(policy.lead_id, checked)}
                                    onCardClick={() => onCardClick(policy)}
                                    loggedInUserId={loggedInUserId}
                                    onCallCustomer={() => onCallCustomer(policy)}
                                    onViewActivity={() => onViewActivity(policy.lead_id, policy.policy_no || '')}
                                    onViewQuote={() => {
                                        if (policy.lead_step_url) {
                                            onViewQuote(policy.lead_step_url);
                                        }
                                    }}
                                    onViewPypDoc={() => {
                                        if (policy.visit_id) {
                                            onViewPypDoc(policy.visit_id.toString());
                                        }
                                    }}
                                    onViewRenewalNotice={() => {
                                        if (policy.visit_id) {
                                            onViewRenewalNotice(policy.visit_id.toString());
                                        }
                                    }}
                                />
                            ))}
                            {(hasMore || isLoading) && (
                                <Box className="policy-load-more">
                                    <Typography
                                        sx={{
                                            fontFamily: 'Poppins',
                                            fontSize: '12px',
                                            fontWeight: 500,
                                            color: '#007fff',
                                            textDecoration: 'underline',
                                        }}
                                    >
                                        {isLoading ? 'Loading more policies...' : 'Scroll to load more'}
                                    </Typography>
                                </Box>
                            )}
                            <Box ref={loadMoreRef} className="policy-load-more-sentinel" />
                        </>
                    )}
                </Box>
            )}
        </Paper>
    );
};

export default PolicyDetailsSectionV2;


