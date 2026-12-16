import { useNavigate } from "react-router-dom";
import type { PartnerData } from "../../services/partnerService";
import { setNavigatingToPartnerDetails } from "../../utils";
import dayjs from "dayjs";

interface PartnerTableProps {
  partners: PartnerData[] | undefined;
  loading: boolean;
  error: string | null;
  onPartnerSelect: (partner: PartnerData) => void;
  onRetry: () => void;
}

export default function PartnerTable({
  partners,
  loading,
  error,
  onPartnerSelect,
  onRetry,
}: PartnerTableProps) {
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

  // Function to get GCD color class based on rag_percentage
  const getGcdColorClass = (
    ragPercentage: string | number | null | undefined
  ): string => {
    if (
      ragPercentage === null ||
      ragPercentage === undefined ||
      ragPercentage === ""
    ) {
      return "";
    }

    const percentage =
      typeof ragPercentage === "string"
        ? parseFloat(ragPercentage)
        : ragPercentage;

    if (percentage <= 30) {
      return "gcd-red";
    } else if (percentage >= 31 && percentage <= 45) {
      return "gcd-amber";
    } else if (percentage >= 46 && percentage <= 100) {
      return "gcd-green";
    }

    return "";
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
    // dynamically get number of columns
    const columnCount =
      document.querySelectorAll(".partner-table thead th").length || 9;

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
    <div className="table-container">
      <table className="partner-table">
        <thead>
          <tr>
            <th>GCD</th>
            <th>Name</th>
            <th>No of Policy</th>
            <th>Renewed %</th>
            <th>Disposition</th>
            <th>Last Call Date</th>
            <th>Call Back</th>
            <th>No of Attempts</th>
            <th>Call Gap</th>
          </tr>
        </thead>
        <tbody>
          {loading
            ? renderSkeletonRows()
            : partners?.map((partner: PartnerData) => (
                <tr key={partner?.gcd_code ?? Math.random()}>
                  <td>
                    <a
                      href="#"
                      className={`gcd-link ${getGcdColorClass(
                        partner?.rag_percentage
                      )}`}
                      onClick={(e) => {
                        e.preventDefault();
                        if ((window as any).savePartnerListingFiltersForNavigation) {
                          (window as any).savePartnerListingFiltersForNavigation();
                        }
                        setNavigatingToPartnerDetails();
                        onPartnerSelect(partner);
                        navigate("/partner-details");
                        console.log("Selected partner:", partner);
                      }}
                    >
                      {partner?.gcd_code ?? "--"}
                    </a>
                  </td>
                  <td className="name-cell">{partner?.name ?? "--"}</td>
                <td>{partner?.nop ?? "--"}</td>
                <td>
                  <div className="renewed-cell">
                    <span className="renewed-percent">
                      {partner?.rag_percentage !== null &&
                        partner?.rag_percentage !== undefined
                        ? `${parseInt(partner.rag_percentage)}%`
                        : "--"}
                    </span>
                    <span>Renewed: {partner?.renewed_policy ?? "--"}</span>
                  </div>
                </td>
                <td>{partner?.sub_status_name ?? "--"}</td>
                <td>{formatDateTime(partner?.last_call_date_time)}</td>
                <td>{formatDateTime(partner?.followup_datetime)}</td>
                  <td>{partner?.call_attempts ?? "--"}</td>
                  <td>{partner?.call_gap ?? "--"}</td>
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
