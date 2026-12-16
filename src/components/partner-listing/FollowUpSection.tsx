import { useEffect, useRef, useState, useCallback } from "react";
import { usePartner } from "../../hooks/usePartner";
import { fetchLocalStorage } from "../../utils";
import phoneWarning from "../../images/Phone-Warning.svg";
import phoneOutgoing from "../../images/Phone-Outgoing.svg";
import Alarm from "../../images/alarm.svg";
import Clock from "../../images/clock.svg";
import ChevronLeft from "../../images/chevron-left.svg";
import ChevronRight from "../../images/chevron-right.svg";
import type { PartnerData } from "../../services/partnerService";
import { useNavigate } from "react-router-dom";
// Follow Up Data Interface (for display)
interface FollowUpData {
  id: string;
  name: string;
  status: string;
  subStatus: string;
  time: string;
  priority: string;
  dealerId?: number;
  gcdCode?  : string;
  dealerName?: string;
  afterMinutes?: string;
  followUpDayDifference?: number;
  followUpTime?: string;
}

// Props interface
interface FollowUpSectionProps {
  onPartnerSelect: (partner: PartnerData) => void;
  refreshTrigger?: number; // Optional prop to trigger refresh
}

const formatAfterMinutes = (afterMinutes?: string) => {
  if (!afterMinutes) return "";
  let [hours, minutes] = afterMinutes.includes(":") ? afterMinutes.split(":") : ["", ""];
  hours = hours !== "" ? hours : "0";
  minutes = minutes ? minutes.split(" ")[0] : "0";
  return Number(hours) > 0 ? `In ${hours}+ hrs` : Number(minutes) > 0 ? `In ${minutes} mins` : "";
};


export default function FollowUpSection({
  onPartnerSelect,
  refreshTrigger
}: FollowUpSectionProps) {
  // Get follow-up data from partner hook
  const navigate = useNavigate();
  const { followUps, followUpsLoading, followUpsError, getFollowUpList } =
    usePartner();

  // Fetch follow-up data on component mount and when refreshTrigger changes
  useEffect(() => {
    // Get user data from localStorage using utility function
    const userData = fetchLocalStorage("user");

    if (userData) {
      const userId = userData?.userId || userData?.id;

      if (userId) {
        getFollowUpList(parseInt(userId));
      }
    }
  }, [getFollowUpList, refreshTrigger]);

    // Transform API data to display format
    const transformedFollowUpData: FollowUpData[] = followUps.map(followUp => {
      const isOverdue = followUp.afterMinutes?.includes("-");
      return{
        id: followUp.gcdCode || '',
        name: followUp.dealerName || '',
        status: followUp.statusName || '',
        subStatus: followUp.subStatusName || '',
        time: isOverdue ? followUp.followUpTime || "" : formatAfterMinutes(followUp.afterMinutes),
        priority: isOverdue ? "overdue" : "normal",
        dealerId: followUp.dealerId,
        gcdCode: followUp.gcdCode,
        dealerName: followUp.dealerName,
        afterMinutes: followUp.afterMinutes,
        followUpDayDifference: followUp.followUpDayDifference,
        followUpTime: followUp.followUpTime,
      }
    });

  // Helper function to get status color class
  const getStatusClass = (statusType: string) => {
    switch (statusType.toLowerCase()) {
      case "interested":
        return "interested";
      case "fresh":
        return "fresh";
      case "callback":
        return "callback";
      case "followup":
        return "followup";
      case "not connected":
        return "not-connected";
      case "payment done":
        return "payment-done";
      default:
        return "fresh";
    }
  };

  // Controlled horizontal scroll: ref + arrow state
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isLeftDisabled, setIsLeftDisabled] = useState(true);
  const [isRightDisabled, setIsRightDisabled] = useState(false);
  const [showArrows, setShowArrows] = useState(false);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (el) {
      const hasOverflow = el.scrollWidth > el.clientWidth;
      setShowArrows(hasOverflow);
      setIsLeftDisabled(el.scrollLeft <= 0);
      setIsRightDisabled(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1);
    }
  }, []);

  useEffect(() => {
    handleScroll();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", handleScroll);
    const ro = new ResizeObserver(handleScroll);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", handleScroll);
      ro.disconnect();
    };
  }, [handleScroll, transformedFollowUpData.length]);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -300, behavior: "smooth" });
    }
  };
  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  // Show loading state
  if (followUpsLoading) {
    return (
      <div className="follow-up-section">
        <div className="follow-up-header">
          <h2 className="follow-up-title">Follow Ups (Loading...)</h2>
        </div>
        <div className="loading-state">
          <p>Loading follow-up data...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (followUpsError) {
    return (
      <div className="follow-up-section">
        <div className="follow-up-header">
          <h2 className="follow-up-title">Follow Ups (Error)</h2>
        </div>
        <div className="error-state">
          <p>Error loading follow-up data: {followUpsError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="follow-up-section">
      <div className="follow-up-header">
        <h2 className="follow-up-title">
          Follow Ups ({transformedFollowUpData.length})
        </h2>
      </div>

      <div className="follow-up-wrapper">
        <div className="follow-up-carousel-arrow-wrap">
          {showArrows && (
            <>
              <button
                type="button"
                className={`follow-up-carousel-btn follow-up-carousel-btn--left ${isLeftDisabled ? "follow-up-carousel-btn--disabled" : ""}`}
                aria-label="Scroll follow-ups left"
                onClick={scrollLeft}
                disabled={isLeftDisabled}
              >
                <img src={ChevronLeft} alt="" className="follow-up-carousel-btn__icon" />
              </button>
              <button
                type="button"
                className={`follow-up-carousel-btn follow-up-carousel-btn--right ${isRightDisabled ? "follow-up-carousel-btn--disabled" : ""}`}
                aria-label="Scroll follow-ups right"
                onClick={scrollRight}
                disabled={isRightDisabled}
              >
                <img src={ChevronRight} alt="" className="follow-up-carousel-btn__icon" />
              </button>
            </>
          )}
          <div
            className="follow-up-cards"
            ref={scrollRef}
            onScroll={handleScroll}
          >
        {transformedFollowUpData.map((followUp) => (
          <div
            key={followUp.id}
            className={`follow-up-card ${getStatusClass(followUp.status)} ${
              followUp.priority === "overdue" ? "overdue" : ""
            }`}

            onClick={(e) => {
              e.preventDefault();
              const dealerData = {
                dealer_id: followUp?.dealerId,
                gcd_code: followUp?.gcdCode,
                name: followUp?.dealerName,
              }
              onPartnerSelect(dealerData);
              navigate("/partner-details");
            }}
          >
            <div className="card-content">
              <div className="customer-info">
                <span className="customer-name">
                  {followUp.name} ({followUp.id})
                </span>
                <span className="card-status">
                  {followUp.status}&nbsp;:&nbsp;{followUp.subStatus}
                </span>
              </div>
              <div className="card-actions">
                <button
                  className={`action-btn ${
                    followUp.priority === "overdue" ? "overdue" : "normal"
                  }`}
                >
                  {followUp.priority === "overdue" ? (
                    <span>
                      <img
                        src={phoneWarning}
                        alt="warning"
                        width="16"
                        height="16"
                      />{" "}
                     Overdue {followUp.followUpDayDifference && followUp.followUpDayDifference < 0
                        ? `(${Math.abs(followUp.followUpDayDifference)} d)`
                        : ""}
                    </span>
                  ) : (
                    <span>
                      <img
                        src={phoneOutgoing}
                        alt="phone"
                        width="16"
                        height="16"
                      />{" "}
                      {followUp.time}
                    </span>
                  )}
                </button>

                <div
                  className={`action-btn ${
                    followUp.priority === "overdue" ? "overdue" : "normal"
                  }`}
                >
                  {followUp.priority === "overdue" ? (
                    <span>
                      <img
                        src={Alarm}
                        alt="warning"
                        width="16"
                        height="16"
                      />{" "}
                      {followUp.time}
                    </span>
                  ) : (
                    <span>
                      <img
                        src={Clock}
                        alt="phone"
                        width="16"
                        height="16"
                      />{" "}
                      {followUp.followUpTime}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
          </div>
        </div>
      </div>
    </div>
  );
}
