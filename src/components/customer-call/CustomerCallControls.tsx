import React, { useState } from "react";
import { Popover } from "@mui/material";
import partnerService from "../../services/partnerService";
import type { CustomerCallSummary } from "../../services/partnerService";
import type { CustomerCallInfo } from "../../types/partnerDetails";
import "../../css/components/customerCall.css";

/**
 * Partner -> customer calling CTAs. Markup / classes follow the approved design artifact.
 */

// ---------- Icons (same stroke icons as the design) ----------
type IconName = "phone" | "lock" | "check" | "bot" | "chev-r";

const ICON_PATHS: Record<IconName, React.ReactNode> = {
  phone: (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
  ),
  lock: (
    <>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </>
  ),
  check: <path d="M20 6 9 17l-5-5" />,
  bot: (
    <>
      <rect x="3" y="8" width="18" height="12" rx="3" />
      <path d="M12 8V4" />
      <circle cx="9" cy="14" r="1" />
      <circle cx="15" cy="14" r="1" />
    </>
  ),
  "chev-r": <path d="m9 18 6-6-6-6" />,
};

export const CcIcon: React.FC<{ name: IconName }> = ({ name }) => (
  <svg className="pcc-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {ICON_PATHS[name]}
  </svg>
);

// ---------- #1 "My customer follow-ups today (N)" pill ----------
export const CustomerFollowupsPill: React.FC<{ count?: number | null; onClick?: () => void }> = ({
  count,
  onClick,
}) => (
  <button type="button" className="pcc-hchip pcc-fu" onClick={onClick}>
    <CcIcon name="phone" />
    <span>
      My customer follow-ups today{count !== null && count !== undefined ? <> <b>({count})</b></> : null}
    </span>
    <CcIcon name="chev-r" />
  </button>
);

// ---------- #2 Customer-call segmented filter ----------
export type CustomerCallFilter = "all" | "not_called" | "callback_due" | "called";

export const CustomerCallSegmentedFilter: React.FC<{
  value: CustomerCallFilter;
  onChange: (value: CustomerCallFilter) => void;
  callbackDueCount?: number | null;
  disabled?: boolean;
}> = ({ value, onChange, callbackDueCount, disabled }) => {
  const options: { key: CustomerCallFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "not_called", label: "Not called" },
    {
      key: "callback_due",
      label:
        callbackDueCount !== null && callbackDueCount !== undefined
          ? `My callbacks due (${callbackDueCount})`
          : "My callbacks due",
    },
    { key: "called", label: "Called" },
  ];
  return (
    <div className="pcc-seg" role="group" aria-label="Customer call filter">
      <span className="pcc-seg-l">Customer call</span>
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          aria-pressed={value === o.key}
          disabled={disabled}
          onClick={() => value !== o.key && onChange(o.key)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
};

// ---------- #3 / #4 chip (popover on click) + call button ----------
export const CustomerCallLine: React.FC<{
  leadId: number;
  customerCall?: CustomerCallInfo;
  userId?: number;
  onCallCustomer?: () => void;
}> = ({ leadId, customerCall, userId, onCallCustomer }) => {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [summary, setSummary] = useState<CustomerCallSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  if (!customerCall) return null;

  const { state, tooltip, chip_text, chip_color } = customerCall;
  const isDisabled = state === "locked" || state === "blocked";

  // Call details are fetched only when the chip is clicked (not at listing time)
  const openDetails = async (el: HTMLElement) => {
    setAnchorEl(el);
    setLoading(true);
    setError(false);
    try {
      setSummary(await partnerService.getCustomerCallSummary(leadId, userId));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    // Clicks here must not trigger the policy card click
    <div className="pcc-cc-line" onClick={(e) => e.stopPropagation()}>
      <span
        className={`pcc-cc-chip ${chip_color}`}
        role="button"
        tabIndex={0}
        aria-label={`Customer call details: ${chip_text}`}
        onClick={(e) => openDetails(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openDetails(e.currentTarget);
          }
        }}
      >
        <span className="pcc-lbl">{chip_text}</span>
      </span>
      <button
        type="button"
        className={`pcc-cc-btn pcc-tip ${state}`}
        data-tip={tooltip}
        data-pos="right"
        aria-label={tooltip}
        aria-disabled={isDisabled ? "true" : undefined}
        onClick={() => {
          if (!isDisabled) onCallCustomer?.();
        }}
      >
        <CcIcon name={state === "locked" ? "lock" : "phone"} />
        {state === "called" && (
          <span className="pcc-tick">
            <CcIcon name="check" />
          </span>
        )}
      </button>

      <Popover
        open={!!anchorEl}
        anchorEl={anchorEl}
        onClose={() => setAnchorEl(null)}
        onClick={(e) => e.stopPropagation()}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        slotProps={{ paper: { className: "pcc-ccpop", sx: { mt: 1 } } }}
      >
        <div className="pcc-pp-h">
          <CcIcon name="phone" />
          Customer call details
        </div>
        {loading ? (
          <div className="pcc-pp-note">Loading...</div>
        ) : error || !summary ? (
          <div className="pcc-pp-note">Unable to load call details</div>
        ) : (
          <>
            <div className="pcc-pp-r">
              <span>Total attempts</span>
              <span>{summary.total_attempts}</span>
            </div>
            <div className="pcc-pp-r">
              <span>Connection rate</span>
              <span>{summary.connection_rate}</span>
            </div>
            <div className="pcc-pp-r">
              <span>Latest disposition</span>
              <span>{summary.latest_disposition}</span>
            </div>
            <div className="pcc-pp-r">
              <span>Current owner</span>
              <span>{summary.current_owner}</span>
            </div>
          </>
        )}
      </Popover>
    </div>
  );
};

// ---------- #5 bot flag ----------
export const BotCallFlag: React.FC<{ text?: string | null }> = ({ text }) =>
  text ? (
    <div>
      <span className="pcc-flag">
        <CcIcon name="bot" />
        {text}
      </span>
    </div>
  ) : null;

// ---------- #6 / #10 breadcrumb: "Partner: <GCD>" > <current> ----------
export const PartnerBreadcrumb: React.FC<{
  partnerLabel: string;
  onPartnerClick: () => void;
  current: React.ReactNode;
}> = ({ partnerLabel, onPartnerClick, current }) => (
  <div className="pcc-crumb">
    <button type="button" onClick={onPartnerClick}>
      Partner: {partnerLabel}
    </button>
    <CcIcon name="chev-r" />
    <span>{current}</span>
  </div>
);

// ---------- #9 partner pill ----------
export const PartnerPill: React.FC<{ name?: string; gcdCode?: string; onClick: () => void }> = ({
  name,
  gcdCode,
  onClick,
}) => (
  <button
    type="button"
    className="pcc-pchip pcc-tip"
    data-tip="Open partner page"
    data-pos="below"
    aria-label="Open partner page"
    onClick={onClick}
  >
    Partner - {(name || "").toUpperCase()}
    {gcdCode ? ` (${gcdCode})` : ""}
  </button>
);
