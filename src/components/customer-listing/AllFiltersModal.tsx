import { useEffect, useState } from "react";
import { X } from "lucide-react";
import CallFilterDropdown from "./CallFilterDropdown";
import MultiSelectDropdown from "./MultiSelectDropdown";

// AllFiltersModal Props
interface AllFiltersModalProps {
    isOpen: boolean;
    onClose: () => void;
    onApplyFilters: (filters: {
        followupDateFrom: string;
        followupDateTo: string;
        updatedDateFrom: string;
        updatedDateTo: string;
        ragFilter: string;
        callAttempts: string;
        callGap: string;
        leadSource: string;
        botQualifiedOutcome: number[];
    }) => void;
    callAttempts?: string;
    callGap?: string;
}

// Lead-source value that unlocks the Bot-Qualified Outcome field
const BOT_QUALIFIED_LEAD_SOURCE = "bot_qualified";

export default function AllFiltersModal({ 
    isOpen, 
    onClose, 
    onApplyFilters,
    callAttempts: callAttemptsProp = "",
    callGap: callGapProp = "",
}: AllFiltersModalProps) {
    // Tab state
    const [activeTab, setActiveTab] = useState<"dates" | "others">("dates");
    
    // Modal state
    const [followupDateFrom, setFollowupDateFrom] = useState("");
    const [followupDateTo, setFollowupDateTo] = useState("");
    const [updatedDateFrom, setUpdatedDateFrom] = useState("");
    const [updatedDateTo, setUpdatedDateTo] = useState("");
    const [ragFilter, setRagFilter] = useState("");
    const [callAttempts, setCallAttempts] = useState("");
    const [callGap, setCallGap] = useState("");
    const [leadSource, setLeadSource] = useState("");
    const [botQualifiedOutcome, setBotQualifiedOutcome] = useState<string[]>([]);

    // Bot-Qualified Outcome is enabled only when Lead-Source = Bot-Qualified
    const isOutcomeEnabled = leadSource === BOT_QUALIFIED_LEAD_SOURCE;

    useEffect(() => {
        if (isOpen) {
            setCallAttempts(callAttemptsProp);
            setCallGap(callGapProp);
        }
    }, [isOpen, callAttemptsProp, callGapProp]);

    // Dropdown options for Call-Attempt and Call-Gap
    const callAttemptsOptions = [
        { value: "0", label: "0" },
        { value: "1", label: "1" },
        { value: "2", label: "2" },
        { value: "3", label: "3" },
        { value: "4", label: "4" },
        { value: "5-7", label: "5-7" },
        { value: "8-10", label: "8-10" },
        { value: "Above 10", label: "Above 10" },
    ];

    const callGapOptions = [
        { value: "0", label: "0" },
        { value: "1", label: "1" },
        { value: "2", label: "2" },
        { value: "3", label: "3" },
        { value: "4-5", label: "4-5" },
        { value: "6-7", label: "6-7" },
        { value: "8-10", label: "8-10" },
        { value: "Above 10", label: "Above 10" },
    ];

    const leadSourceOptions = [
        { value: "advisor", label: "Advisor" },
        { value: "bot_owned", label: "Bot-owned" },
        { value: BOT_QUALIFIED_LEAD_SOURCE, label: "Bot-Qualified" },
    ];

    const botQualifiedOutcomeOptions = [
        { value: "3", label: "Urgent" },
        { value: "2", label: "High" },
        { value: "1", label: "Medium" },
        { value: "0", label: "Low" },
    ];

    // Switching Lead-Source away from Bot-Qualified clears the outcome selection
    const handleLeadSourceChange = (value: string) => {
        setLeadSource(value);
        if (value !== BOT_QUALIFIED_LEAD_SOURCE) {
            setBotQualifiedOutcome([]);
        }
    };

    // Handle apply filters
    const handleApplyFilters = () => {
        // Only send the outcome when it is actually enabled (Lead-Source = Bot-Qualified)
        const parsedOutcome = isOutcomeEnabled
            ? botQualifiedOutcome.map((value) => Number(value))
            : [];

        onApplyFilters({
            followupDateFrom,
            followupDateTo,
            updatedDateFrom,
            updatedDateTo,
            ragFilter,
            callAttempts,
            callGap,
            leadSource,
            botQualifiedOutcome: parsedOutcome,
        });
        onClose();
    };

    // Handle reset filters
    const handleResetFilters = () => {
        setFollowupDateFrom("");
        setFollowupDateTo("");
        setUpdatedDateFrom("");
        setUpdatedDateTo("");
        setRagFilter("");
        setCallAttempts("");
        setCallGap("");
        setLeadSource("");
        setBotQualifiedOutcome([]);
    };

    if (!isOpen) {
        return null;
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>All Filter</h3>
                    <button 
                        className="close-modal"
                        onClick={onClose}
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="modal-body">
                    <div className="filter-tabs">
                        <button 
                            className={`tab-button ${activeTab === "dates" ? "active" : ""}`}
                            onClick={() => setActiveTab("dates")}
                        >
                            Dates
                        </button>
                        <button 
                            className={`tab-button ${activeTab === "others" ? "active" : ""}`}
                            onClick={() => setActiveTab("others")}
                        >
                            Others
                        </button>
                    </div>
                    <div className="filter-content">
                        {activeTab === "dates" && (
                            <div className="date-filters">
                                <div className="filter-row">
                                    <div className="filter-input-group">
                                        <label>Followup date from</label>
                                        <input
                                            type="date"
                                            value={followupDateFrom}
                                            onChange={(e) => setFollowupDateFrom(e.target.value)}
                                        />
                                    </div>
                                    <div className="filter-input-group">
                                        <label>Followup date to</label>
                                        <input
                                            type="date"
                                            value={followupDateTo}
                                            onChange={(e) => setFollowupDateTo(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="filter-row">
                                    <div className="filter-input-group">
                                        <label>Updated date from</label>
                                        <input
                                            type="date"
                                            value={updatedDateFrom}
                                            onChange={(e) => setUpdatedDateFrom(e.target.value)}
                                        />
                                    </div>
                                    <div className="filter-input-group">
                                        <label>Updated date to</label>
                                        <input
                                            type="date"
                                            value={updatedDateTo}
                                            onChange={(e) => setUpdatedDateTo(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                        {activeTab === "others" && (
                            <div className="date-filters">
                                <div className="filter-row">
                                    <div className="filter-input-group">
                                        <label>Call-Attempt</label>
                                        <CallFilterDropdown
                                            value={callAttempts}
                                            onChange={setCallAttempts}
                                            placeholder="Call-Attempt"
                                            options={callAttemptsOptions}
                                        />
                                    </div>
                                    <div className="filter-input-group">
                                        <label>Call-Gap</label>
                                        <CallFilterDropdown
                                            value={callGap}
                                            onChange={setCallGap}
                                            placeholder="Call-Gap"
                                            options={callGapOptions}
                                        />
                                    </div>
                                </div>
                                <div className="filter-row">
                                    <div className="filter-input-group">
                                        <label>Lead-Source</label>
                                        <CallFilterDropdown
                                            value={leadSource}
                                            onChange={handleLeadSourceChange}
                                            placeholder="Lead-Source"
                                            options={leadSourceOptions}
                                        />
                                    </div>
                                    <div className="filter-input-group">
                                        <label className={!isOutcomeEnabled ? "disabled-label" : ""}>
                                            Bot-Qualified Outcome
                                        </label>
                                        <MultiSelectDropdown
                                            values={botQualifiedOutcome}
                                            onChange={setBotQualifiedOutcome}
                                            placeholder="Bot-Qualified Outcome"
                                            options={botQualifiedOutcomeOptions}
                                            includeAll
                                            disabled={!isOutcomeEnabled}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="reset-btn" onClick={handleResetFilters}>
                        Reset
                    </button>
                    <button className="apply-btn" onClick={handleApplyFilters}>
                        Apply
                    </button>
                </div>
            </div>
        </div>
    );
}
