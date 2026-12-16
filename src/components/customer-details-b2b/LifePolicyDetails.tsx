import React from "react";
import { Paper, Typography, Divider, Box } from "@mui/material";
import "../../css/components/rnPolicyDetails.css";
import type { LifePolicyDetails as LifePolicy } from "../../types/customerDetails";
import {
    AUTO_DEBIT_LABEL,
    BUCKET_COLORS,
    BUCKET_LABEL,
    FREQUENCY_LABEL,
    POLICY_STATUS_LABEL,
    PRODUCT_LABEL,
    formatCover,
    formatDay,
    formatPremium,
    formatRupees,
    label,
} from "../../utils/lifeFormat";

interface Props {
    policy?: LifePolicy | null;
    loading?: boolean;
}

const Field: React.FC<{ name: string; value: React.ReactNode; strong?: boolean }> = ({ name, value, strong }) => (
    <Box className="policy-field">
        <span className="field-label">{name}</span>
        <span className="field-value" style={strong ? { fontWeight: 700 } : undefined}>
            {value === null || value === undefined || value === "" ? "--" : value}
        </span>
    </Box>
);

const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 2 } as const;

/** Life policy card on the customer details page: this premium first, then the policy itself. */
const LifePolicyDetails: React.FC<Props> = ({ policy, loading }) => {
    const p = policy;
    const autoDebitFailed = p?.auto_debit_status === "failed";

    return (
        <div className="policy-details-section">
            <Paper className="policy-container">
                <div className="section-bar">
                    <Typography className="section-title">Policy Details</Typography>
                </div>
                <Divider className="section-divider" sx={{ my: "16px" }} />

                {!p ? (
                    <Typography sx={{ color: "#666", fontSize: 14 }}>
                        {loading ? "Loading policy details…" : "Policy details not available."}
                    </Typography>
                ) : (
                    <>
                        <Paper className="policy-card" variant="outlined">
                            <div className="policy-header" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                <Typography className="policy-title">
                                    Premium {p.installment_no ? `#${p.installment_no}` : ""}
                                </Typography>
                                {p.bucket && (
                                    <span
                                        style={{
                                            padding: "2px 10px",
                                            borderRadius: 12,
                                            fontSize: 12,
                                            fontWeight: 600,
                                            background: BUCKET_COLORS[p.bucket]?.bg ?? "#eee",
                                            color: BUCKET_COLORS[p.bucket]?.fg ?? "#333",
                                        }}
                                    >
                                        {label(BUCKET_LABEL, p.bucket)}
                                    </span>
                                )}
                                <span style={{ fontSize: 13, color: "#444" }}>{p.status_text}</span>
                            </div>
                            <Box sx={grid}>
                                <Field name="Amount due" value={formatPremium(p.installment_premium, p.premium_frequency)} strong />
                                <Field name="Due date" value={formatDay(p.premium_due_date)} strong />
                                <Field name="Grace ends" value={formatDay(p.grace_end_date)} />
                                <Field name="Paid till" value={formatDay(p.paid_till_date)} />
                                <Field name="Payment frequency" value={label(FREQUENCY_LABEL, p.premium_frequency)} />
                                <Field
                                    name="Auto-debit"
                                    value={
                                        <span style={autoDebitFailed ? { color: "#a1121f", fontWeight: 700 } : undefined}>
                                            {label(AUTO_DEBIT_LABEL, p.auto_debit_status)}
                                        </span>
                                    }
                                />
                                <Field name="Policy status" value={label(POLICY_STATUS_LABEL, p.policy_status)} />
                            </Box>
                        </Paper>

                        <Paper className="policy-card" variant="outlined" sx={{ mt: 2 }}>
                            <div className="policy-header">
                                <Typography className="policy-title">Policy</Typography>
                            </div>
                            <Box sx={grid}>
                                <Field name="Insurer" value={p.insurer_name} />
                                <Field name="Plan" value={p.plan_name} />
                                <Field name="Product" value={label(PRODUCT_LABEL, p.product_type)} />
                                <Field name="Policy number" value={p.policy_no} />
                                <Field name="Request ID" value={p.request_id} />
                                <Field name="Sum assured" value={formatCover(p.sum_assured)} />
                                {p.product_type === "ulip" && <Field name="Fund value" value={formatRupees(p.fund_value)} />}
                                <Field name="Issued on" value={formatDay(p.policy_issue_date)} />
                                <Field name="Policy term" value={p.policy_term ? `${p.policy_term} years` : null} />
                                <Field name="Premium paying term" value={p.premium_paying_term ? `${p.premium_paying_term} years` : null} />
                                <Field name="Life assured" value={p.life_assured_name} />
                                <Field
                                    name="Nominee"
                                    value={p.nominee_name ? `${p.nominee_name}${p.nominee_relation ? ` (${p.nominee_relation})` : ""}` : null}
                                />
                            </Box>
                        </Paper>
                    </>
                )}
            </Paper>
        </div>
    );
};

export default LifePolicyDetails;
