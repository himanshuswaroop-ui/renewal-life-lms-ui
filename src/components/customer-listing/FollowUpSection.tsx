import { useEffect, useRef, useState, useCallback } from "react";
import { useCustomerB2B } from "../../hooks/useCustomerB2B";
import { fetchLocalStorage } from "../../utils";
import { useFollowupsSocketOptional } from "../../contexts/FollowupsSocketContext";
import { FOLLOW_TYPE_MAPPING, BUSINESS_MAPPING } from "../../constants/appConfig";
import phoneWarning from "../../images/Phone-Warning.svg";
import phoneOutgoing from "../../images/Phone-Outgoing.svg";
import Alarm from "../../images/alarm.svg";
import Clock from "../../images/clock.svg";
import ChevronLeft from "../../images/chevron-left.svg";
import ChevronRight from "../../images/chevron-right.svg";
import botOwnedIcon from "../../images/bot-owned.svg";
import botQualifiedIcon from "../../images/bot-qualified.svg";
import advisorScheduledIcon from "../../images/advisor-scheduled.svg";
import urgentIcon from "../../images/urgent.svg";
import highIcon from "../../images/high.svg";
import mediumIcon from "../../images/medium.svg";
import type { LeadData } from "../../types/customerListing";
import { useNavigate } from "react-router-dom";
// Follow Up Data Interface (for display)
interface FollowUpData {
  id: string;
  name: string;
  lead_id?: number;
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
  voicebotStatus?: number; // 0: advisor-scheduled, 1: "Bot Owned", 2: "Bot Qualified"
  voicebotPriorityStatus?: number; // 1: "Medium", 2: "High", 3: "Urgent"
}

// Props interface
interface FollowUpSectionProps {
  onLeadSelect: (lead: LeadData) => void;
  refreshTrigger?: number; // Optional prop to trigger refresh
  businessType?: string; // Optional business type (B2B or B2C)
  dealerId?: number; // Optional partner filter - only this partner's customer followups
}

const formatAfterMinutes = (afterMinutes?: string) => {
  if (!afterMinutes) return "";
  let [hours, minutes] = afterMinutes.includes(":") ? afterMinutes.split(":") : ["", ""];
  hours = hours !== "" ? hours : "0";
  minutes = minutes ? minutes.split(" ")[0] : "0";
  return Number(hours) > 0 ? `In ${hours}+ hrs` : Number(minutes) > 0 ? `In ${minutes} mins` : "";
};


export default function FollowUpSection({
  onLeadSelect,
  refreshTrigger,
  businessType,
  dealerId
}: FollowUpSectionProps) {
  // Get follow-up data from customer hook
  const navigate = useNavigate();
  const { followUps, followUpsLoading, followUpsError, getFollowUpList } = useCustomerB2B();
  const followupsSocket = useFollowupsSocketOptional();

  // Fetch follow-up data on component mount and when refreshTrigger changes
  useEffect(() => {
    // Get user data from localStorage using utility function
    const userData = fetchLocalStorage("user");

    if (userData) {
      const userId = userData?.userId || userData?.id;

      if (userId) {
        getFollowUpList(parseInt(userId), businessType, dealerId);
      }
    }
  }, [getFollowUpList, refreshTrigger, businessType, dealerId]);

  // Register real-time refetch based on business type:
  // - B2C pages register for ("customer", "B2C")
  // - B2B pages register for ("customer", "B2B")
  // If `businessType` isn't passed, `getFollowUpList` defaults to B2B, so we also default the socket refetch key to B2B.
  useEffect(() => {
    if (!followupsSocket) return;

    const targetBusinessType =
      businessType === BUSINESS_MAPPING.name.B2C
        ? BUSINESS_MAPPING.name.B2C
        : BUSINESS_MAPPING.name.B2B;

    const userData = fetchLocalStorage("user");
    const userId = userData?.userId ?? userData?.id;
    if (!userId) return;

    const refetch = () =>
      getFollowUpList(
        parseInt(String(userId), 10),
        targetBusinessType,
        dealerId
      );

    followupsSocket.registerRefetch(
      FOLLOW_TYPE_MAPPING.CUSTOMER,
      targetBusinessType,
      refetch
    );
    return () => {
      followupsSocket.unregisterRefetch(
        FOLLOW_TYPE_MAPPING.CUSTOMER,
        targetBusinessType
      );
    };
  }, [businessType, followupsSocket, getFollowUpList, dealerId]);

    // Transform API data to display format
    const transformedFollowUpData: FollowUpData[] = followUps.map(followUp => {
      const isOverdue = followUp.afterMinutes?.includes("-");
      return{
        id: followUp.policyNo || '',
        lead_id: followUp.leadId || 0,
        name: followUp.customerName || '',
        status: followUp.statusName || '',
        subStatus: followUp.subStatusName || '',
        time: isOverdue ? followUp.followUpTime || "" : formatAfterMinutes(followUp.afterMinutes),
        priority: isOverdue ? "overdue" : "normal",
        afterMinutes: followUp.afterMinutes,
        followUpDayDifference: followUp.followUpDayDifference,
        followUpTime: followUp.followUpTime,
        voicebotStatus: followUp.voicebotStatus,
        voicebotPriorityStatus: followUp.voicebotPriorityStatus,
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

  // Get voicebot status icon
  const getVoicebotStatusIcon = (status: number | undefined): string | null => {
    if (status === 0) return advisorScheduledIcon;
    if (status === 1) return botOwnedIcon;
    if (status === 2) return botQualifiedIcon;
    return null;
  };

  // Get priority status icon
  const getPriorityStatusIcon = (priority: number | undefined): string | null => {
    if (priority === 1) return mediumIcon;
    if (priority === 2) return highIcon;
    if (priority === 3) return urgentIcon;
    return null;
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
              // Create a minimal LeadData object for navigation
              const leadData: LeadData = {
                lead_id: followUp.lead_id || 0,
                proposer_name: followUp?.name || "",
                policy_number: followUp?.id || "",
                premium_due_date: "",
                status_category: "",
                status_name: followUp?.status || "",
                sub_status_name: followUp?.subStatus || "",
                last_call_datetime: "",
                followup_datetime: followUp?.time || "",
                call_attempts: 0,
                call_gap: 0,
                assign_to: followUp?.dealerId || 0,
                insurer_name: "",
              };
              onLeadSelect(leadData);
              // Navigate based on business type
              const detailsRoute = businessType === "B2C" ? "/customer-details-b2c" : "/customer-details-b2b";
              navigate(detailsRoute);
            }}
          >
            <div className="card-content">
              <div className="customer-info">
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <span className="customer-name">
                    {followUp.name} ({followUp.id})
                  </span>
                  <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "100px", marginTop: "4px" }}>
                    {followUp.voicebotStatus !== undefined && (() => {
                      const voicebotIcon = getVoicebotStatusIcon(followUp.voicebotStatus);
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
                    {followUp.voicebotPriorityStatus !== undefined && (() => {
                      const priorityIcon = getPriorityStatusIcon(followUp.voicebotPriorityStatus);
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
