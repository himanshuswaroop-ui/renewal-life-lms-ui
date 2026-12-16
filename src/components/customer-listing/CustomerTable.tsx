import { useNavigate } from "react-router-dom";
import type { LeadData } from "../../types/customerListing";
import { setNavigatingToCustomerDetails } from "../../utils";
import dayjs from "dayjs";
import botOwnedIcon from "../../images/bot-owned.svg";
import botQualifiedIcon from "../../images/bot-qualified.svg";
import urgentIcon from "../../images/urgent.svg";
import highIcon from "../../images/high.svg";
import mediumIcon from "../../images/medium.svg";
import lowIcon from "../../images/low.svg";
import { BUCKET_COLORS, BUCKET_LABEL, FREQUENCY_LABEL, PRODUCT_LABEL, formatDay, formatRupees, label } from "../../utils/lifeFormat";

interface CustomerTableProps {
  leads: LeadData[] | undefined;
  loading: boolean;
  error: string | null;
  onLeadSelect: (lead: LeadData) => void;
  onRetry: () => void;
  detailsRoute?: string; // Optional route for navigation, defaults to B2B
}

export default function CustomerTable({
  leads,
  loading,
  error,
  onLeadSelect,
  onRetry,
  detailsRoute = "/customer-details-b2b",
}: CustomerTableProps) {
  const navigate = useNavigate();

   // Function to format date/time as DD MMM YYYY, hh:mm A (e.g., "27 Oct 2025, 09:30 PM")
   const formatDateTime = (dateTime: string | null | undefined): string => {
    if (!dateTime) return "--";
    try {
      // Parse the date and format it
      const naiveDate = dateTime.replace(/Z$/, "");
      return dayjs(naiveDate).format("DD MMM YYYY, hh:mm A");
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateTime; // Return original if parsing fails
    }
  };

  // Get voicebot status icon
  const getVoicebotStatusIcon = (status: number | undefined): string | null => {
    if (status === 1) return botOwnedIcon;
    if (status === 2) return botQualifiedIcon;
    return null;
  };

  // Get priority status icon
  const getPriorityStatusIcon = (priority: number | undefined): string | null => {
    if (priority === 0) return lowIcon;
    if (priority === 1) return mediumIcon;
    if (priority === 2) return highIcon;
    if (priority === 3) return urgentIcon;
    return null;
  };

  if (error) {
    return (
      <div className="table-container">
        <div className="error-state">
          <p>Error: {error}</p>
          <button onClick={onRetry} className="retry-btn">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const renderSkeletonRows = () => {
    const columnCount =
      document.querySelectorAll(".customer-table thead th").length || 10;

    return Array.from({ length: 5 }).map((_, i) => (
      <tr key={`skeleton-row-${i}`}>
        {Array.from({ length: columnCount }).map((_, j) => (
          <td key={`skeleton-col-${j}`}>
            <div className="skeleton shimmer"></div>
          </td>
        ))}
      </tr>
    ));
  };

  return (
    <div className="table-container customerLeads">
      <table className="customer-table">
        <thead>
          <tr>
            <th>Request ID</th>
            <th>Customer</th>
            <th>Stage</th>
            <th>Due Date</th>
            <th>Premium</th>
            <th>Call Outcome</th>
            <th>Sub Outcome</th>
            <th>Insurer / Product</th>
            <th>Last Call D/T</th>
            <th>Follow Up Date</th>
            <th>No. of Attempts</th>
            <th>Call Gap</th>
          </tr>
        </thead>
        <tbody>
          {loading
            ? renderSkeletonRows()
            : leads?.map((lead: LeadData, index: number) => (
                <tr
                  key={
                    lead?.lead_id?.toString()
                    || lead?.request_id
                    || lead?.policy_number
                    || `${lead?.proposer_name || "lead"}-${index}`
                  }
                >
                  <td>
                    <a
                      href="#"
                      className="gcd-link"
                      onClick={(e) => {
                        e.preventDefault();
                        if ((window as any).saveCustomerListingFiltersForNavigation) {
                          (window as any).saveCustomerListingFiltersForNavigation();
                        }
                        setNavigatingToCustomerDetails();
                        onLeadSelect(lead);
                        navigate(detailsRoute);
                      }}
                    >
                      {lead?.request_id ?? "--"}
                    </a>
                  </td>
                  <td className="name-cell">
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <span>{lead?.proposer_name ?? "--"}</span>
                      <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "2px", marginTop: "4px" }}>
                        {lead?.voicebot_status !== undefined && lead.voicebot_status !== 0 && (() => {
                          const voicebotIcon = getVoicebotStatusIcon(lead.voicebot_status);
                          if (!voicebotIcon) return null;
                          return (
                            <img
                              src={voicebotIcon}
                              alt=""
                              style={{
                                height: "20px",
                                width: "auto",
                                display: "inline-block",
                                flexShrink: 0,
                              }}
                            />
                          );
                        })()}
                        {lead?.voicebot_priority_status !== undefined && (() => {
                          const priorityIcon = getPriorityStatusIcon(lead.voicebot_priority_status);
                          if (!priorityIcon) return null;
                          return (
                            <img
                              src={priorityIcon}
                              alt=""
                              style={{
                                height: "20px",
                                width: "auto",
                                display: "inline-block",
                                flexShrink: 0,
                              }}
                            />
                          );
                        })()}
                      </div>
                    </div>
                  </td>
                  <td>
                    {lead?.status_category ? (
                      <span
                        style={{
                          display: "inline-block",
                          padding: "2px 10px",
                          borderRadius: 12,
                          fontSize: 13,
                          fontWeight: 600,
                          whiteSpace: "nowrap",
                          background: BUCKET_COLORS[lead.status_category]?.bg ?? "#eee",
                          color: BUCKET_COLORS[lead.status_category]?.fg ?? "#333",
                        }}
                      >
                        {label(BUCKET_LABEL, lead.status_category)}
                      </span>
                    ) : "--"}
                  </td>
                  <td className="date-column">{formatDay(lead?.premium_due_date)}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {formatRupees(lead?.installment_premium)}
                    <div style={{ fontSize: 12, color: "#666" }}>{label(FREQUENCY_LABEL, lead?.premium_frequency)}</div>
                  </td>
                  <td>{lead?.status_name === "NYC" ? "Not yet called" : lead?.status_name ?? "--"}</td>
                  <td>{lead?.sub_status_name ?? "--"}</td>
                  <td>
                    {lead?.insurer_name ?? "--"}
                    <div style={{ fontSize: 12, color: "#666" }}>{label(PRODUCT_LABEL, lead?.product_type)}</div>
                  </td>
                <td className="date-column">{formatDateTime(lead?.last_call_datetime)}</td>
                <td className="date-column">{formatDateTime(lead?.followup_datetime)}</td>
                  <td>{lead?.call_attempts ?? "--"}</td>
                  <td>{lead?.call_gap ?? "--"}</td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
