import React, { useState } from "react";
import {
    Paper,
    Typography,
    Divider,
    Box,
    IconButton,
    Collapse,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import "../../css/components/rnPolicyDetails.css";
// import { useCustomerDetailsB2B } from "../../hooks/useCustomerDetailsB2B"; // TODO: Implement when API is available

interface PolicyDetailsProps {
    policies?: PolicyDetailsType[];
    leadId?: string;
}

interface PolicyDetailsType {
    requestId: string;
    preRequestId: string | null;
    policyStartDate: string;
    policyEndDate: string;
    sumAssured: string;
    insurerName: string;
    planName: string;
    planType: string;
    policy_tenure: number;
    policyType: string;
    new_premium: string;
    members: string;
    eldest_member_age: number;
    city: string;
    state: string;
    pincode: string;
    membersArray: string[];
    old_premium: string;
}

const PolicyDetails: React.FC<PolicyDetailsProps> = ({ policies = [], leadId = "" }) => {
    const [open, setOpen] = useState(false);
    // const { fetchNewPremium } = useCustomerDetailsB2B(); // TODO: Implement when API is available
    
    const nv = (v: any) => (v || v === 0 ? v : "N/A");

    const currentYear = new Date().getFullYear();

    let p1: PolicyDetailsType | null = null, p2: PolicyDetailsType | null = null, p3: PolicyDetailsType | null = null;

    if (policies.length > 0) {
        const firstPolicyStartDate = parseDate(policies[0].policyStartDate);
        const startYear = firstPolicyStartDate?.getFullYear() || NaN;
        if (startYear === currentYear) {
            p1 = policies[0] || null;
            p2 = policies[1] || null;
            p3 = policies[2] || null;
        } else {
            p1 = null;
            p2 = policies[0] || null;
            p3 = policies[1] || null;
        }
    }

    return (
        <div className="policy-details-section">
            <Paper className="policy-container">
                <div className="section-bar">
                    <Typography className="section-title">Policy Details</Typography>
                    <IconButton
                        size="small"
                        className={`expand-btn ${open ? "open" : ""}`}
                        onClick={() => setOpen((prev) => !prev)}
                        aria-label={open ? "Collapse" : "Expand"}
                    >
                        <ExpandMoreIcon fontSize="small" />
                    </IconButton>
                </div>

                <Divider className="section-divider" sx={{my:"16px"}} />

                {/* Always show at least one row */}
                {p1 ? (
                    <PolicyRowP1 p={p1} nv={nv} />
                ) : (
                        p2 && <PolicyRowP2P3 p={p2} nv={nv} isP2={true} leadId={leadId} />
                )}

                {/* Expand shows remaining */}
                <Collapse in={open} timeout="auto" unmountOnExit>
                    {p1 ? (
                        <>
                            {p2 && <PolicyRowP2P3 p={p2} nv={nv} isP2={true} leadId={leadId} />}
                            {p3 && <PolicyRowP2P3 p={p3} nv={nv} isP2={false} leadId={leadId} />}
                        </>
                    ) : (
                            p3 && <PolicyRowP2P3 p={p3} nv={nv} isP2={false} leadId={leadId} />
                    )}
                </Collapse>
            </Paper>
        </div>
    );
};

const parseDate = (dateStr: string): Date | null => {
    if (!dateStr) return null;

    // Handle DD/MM/YY format
    if (dateStr.includes('/')) {
        const parts = dateStr.split('/');
        if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
            let year = parseInt(parts[2], 10);

            // Convert YY to YYYY
            if (year < 100) {
                year += 2000;
            }

            const date = new Date(year, month, day);
            if (!isNaN(date.getTime())) {
                return date;
            }
        }
    }

    // Try standard Date parsing as fallback
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? null : d;
};

const formatDate = (dateStr: string): string => {
    const d = parseDate(dateStr);
    if (!d) return "N/A";

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
};

const formatNumberWithCommas = (value: any): string => {
    if (!value && value !== 0) return "N/A";
    
    // Convert to number if it's a string
    const numValue = typeof value === "string" ? parseFloat(value.replace(/,/g, "")) : value;
    
    // Check if it's a valid number
    if (isNaN(numValue)) return value;
    
    // Format with commas
    return numValue.toLocaleString("en-IN");
};

const calculateCurrentAge = (ageAtPolicyStart: number, policyStartDate: string): number | null => {
    if (!ageAtPolicyStart && ageAtPolicyStart !== 0) return null;
    
    const startDate = parseDate(policyStartDate);
    if (!startDate) return null;
    
    const today = new Date();
    const yearsElapsed = today.getFullYear() - startDate.getFullYear();
    const monthDiff = today.getMonth() - startDate.getMonth();
    const dayDiff = today.getDate() - startDate.getDate();
    
    // Calculate age increment
    // If more than 6 months have passed since policy start, increment age by 1
    // This accounts for leads appearing ~60 days before expiry (almost a year after policy start)
    let ageIncrement = 0;
    
    if (yearsElapsed > 0) {
        // We're in a different calendar year
        // Check if we've passed the month/day threshold
        if (monthDiff > 0 || (monthDiff === 0 && dayDiff >= 0)) {
            ageIncrement = yearsElapsed;
        } else {
            // We're in a different year but haven't reached the same month/day yet
            // Still increment by yearsElapsed - 1 if we're past 6 months threshold
            if (monthDiff >= -6) {
                ageIncrement = yearsElapsed;
            } else {
                ageIncrement = yearsElapsed - 1;
            }
        }
    } else if (yearsElapsed === 0 && monthDiff >= 6) {
        // Same year but 6+ months have passed - birthday likely occurred
        ageIncrement = 1;
    } else if (yearsElapsed === 0 && monthDiff === 5 && dayDiff >= 0) {
        // Exactly 5 months and past the day - approaching 6 months threshold
        // For leads appearing 60 days before expiry, this covers the case
        ageIncrement = 1;
    }
    
    // Ensure ageIncrement is not negative
    if (ageIncrement < 0) {
        ageIncrement = 0;
    }
    
    return ageAtPolicyStart + ageIncrement;
};

// --- Current Year Policy (P1, 10 fields) ---
interface PolicyRowP1Props {
    p: PolicyDetailsType;
    nv: (v: any) => any;
}

const PolicyRowP1: React.FC<PolicyRowP1Props> = ({ p, nv }) => {
    const startDate = parseDate(p.policyStartDate);
    const endDate = parseDate(p.policyEndDate);
    const startYear = startDate?.getFullYear() || NaN;
    const endYear = endDate?.getFullYear() || NaN;
    
    return (
        <Paper className="policy-card" variant="outlined">
            <div className="policy-header">
                <Typography className="policy-title">
                    Policy {startYear}-{endYear}
                </Typography>
            </div>

            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
                <Box className="policy-field">
                    <span className="field-label">Insurer</span>
                    <span className="field-value">
                        {nv(p.insurerName)}
                    </span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Request ID</span>
                    <span className="field-value">{nv(p.requestId)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Plan Name</span>
                    <span className="field-value">
                        {nv(p.planName)}
                    </span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Plan Type</span>
                    <span className="field-value">{nv(p.planType)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Policy Start Date</span>
                    <span className="field-value">
                        {nv(formatDate(p.policyStartDate))}
                    </span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Policy End Date</span>
                    <span className="field-value">
                        {nv(formatDate(p.policyEndDate))}
                    </span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Sum Assured</span>
                    <span className="field-value">{formatNumberWithCommas(p.sumAssured)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Policy Tenure</span>
                    <span className="field-value">{nv(p.policy_tenure)} years</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Policy Type</span>
                    <span className="field-value">{nv(p.policyType)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">New Premium</span>
                    <span className="field-value">{formatNumberWithCommas(p.new_premium)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Previous Premium</span>
                    <span className="field-value">{formatNumberWithCommas(p.old_premium)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Members</span>
                    <span className="field-value">{nv(p.membersArray?.join(", "))}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Eldest Member Age</span>
                    <span className="field-value">
                        {nv(calculateCurrentAge(p.eldest_member_age, p.policyStartDate))} years
                    </span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">City</span>
                    <span className="field-value">{nv(p.city)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">State</span>
                    <span className="field-value">{nv(p.state)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Pincode</span>
                    <span className="field-value">{nv(p.pincode)}</span>
                </Box>
            </Box>
        </Paper>
    );
};

interface PolicyRowP2P3Props {
    p: PolicyDetailsType;
    nv: (v: any) => any;
    isP2: boolean;
    leadId: string;
}

const PolicyRowP2P3: React.FC<PolicyRowP2P3Props> = ({ p, nv, isP2: _isP2 = false, leadId: _leadId = "" }) => {
// const [newPremium, setNewPremium] = useState<number | null>(null); // TODO: Implement when API is available

    // Fetch New Premium only for P2
    // useEffect(() => {
    //     if (isP2) {
    //         callNewPremiumApi(p.requestId);
    //     }
    // }, [isP2, p?.requestId]);

    // const callNewPremiumApi = async (requestId: string) => {
    //     try {
    //         const requestParams = {
    //             leadId: leadId,
    //             prevRequestId: requestId
    //         };
    //         const premiumResponse = await fetchNewPremium(requestParams);
    //         const premiumValue = premiumResponse?.payload?.premium;
    //         setNewPremium(premiumValue);
    //     } catch (err) {
    //         console.error("Failed to fetch new premium", err);
    //     }
    // };

    const startDate = parseDate(p.policyStartDate);
    const endDate = parseDate(p.policyEndDate);
    const startYear = startDate?.getFullYear() || NaN;
    const endYear = endDate?.getFullYear() || NaN;

    return (
        <Paper className="policy-card" variant="outlined">
            <div className="policy-header">
                <Typography className="policy-title">
                    Policy {startYear}–{endYear}
                </Typography>
            </div>

            <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 2 }}>
                <Box className="policy-field">
                    <span className="field-label">Insurer</span>
                    <span className="field-value">
                        {nv(p.insurerName)}
                    </span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Request ID</span>
                    <span className="field-value">{nv(p.requestId)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Plan Name</span>
                    <span className="field-value">
                        {nv(p.planName)}
                    </span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Plan Type</span>
                    <span className="field-value">{nv(p.planType)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Policy End Date</span>
                    <span className="field-value">
                        {nv(formatDate(p.policyEndDate))}
                    </span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Sum Assured</span>
                    <span className="field-value">{formatNumberWithCommas(p.sumAssured)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Policy Tenure</span>
                    <span className="field-value">{nv(p.policy_tenure)} years</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Policy Type</span>
                    <span className="field-value">{nv(p.policyType)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">New Premium</span>
                    <span className="field-value">{formatNumberWithCommas(p.new_premium)}</span>
                </Box>
                {p.old_premium && <Box className="policy-field">
                    <span className="field-label">Previous Premium</span>
                    <span className="field-value">{formatNumberWithCommas(p.old_premium)}</span>
                </Box>}

                {/* Show New Premium only for P2 - TODO: Implement when API is available */}
                {/* {isP2 && (
                    <Box className="policy-field">
                        <span className="field-label">New Premium</span>
                        <span className="field-value">
                            {newPremium !== null ? nv(newPremium) : "Loading..."}
                        </span>
                    </Box>
                )} */}
                <Box className="policy-field">
                    <span className="field-label">Members</span>
                    <span className="field-value">{nv(p.membersArray?.join(", "))}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Eldest Member Age</span>
                    <span className="field-value">
                        {nv(calculateCurrentAge(p.eldest_member_age, p.policyStartDate))} years
                    </span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">City</span>
                    <span className="field-value">{nv(p.city)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">State</span>
                    <span className="field-value">{nv(p.state)}</span>
                </Box>
                <Box className="policy-field">
                    <span className="field-label">Pincode</span>
                    <span className="field-value">{nv(p.pincode)}</span>
                </Box>
            </Box>
        </Paper>
    );
};

export default PolicyDetails;
