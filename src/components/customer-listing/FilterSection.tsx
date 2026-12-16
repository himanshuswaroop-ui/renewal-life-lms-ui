import { useState, useEffect, useRef } from "react";
import { Search, Filter } from "lucide-react";
import DateRangePicker from "./DateRangePicker";
import FilterDropdown from "./FilterDropdown";
import ActiveFilters from "./ActiveFilters";
import { useCustomerB2B } from "../../hooks/useCustomerB2B";
import { DISPOSITION_TYPES_MAPPING } from "../../constants/appConfig";
import { saveCustomerListingFilters, loadCustomerListingFilters, clearCustomerListingFilters, isNavigatingBackFromCustomerDetails, fetchLocalStorage } from "../../utils";
import { getDefaultDueDateRange } from "../../utils/lifeFormat";

// Active Filter Interface
interface ActiveFilter {
  key: string;
  label: string;
  value: string;
}

// Filter Section Props
interface FilterSectionProps {
  onFiltersChange: (filters: {
    expiryDateFrom: string;
    expiryDateTo: string;
    assignedTo: string;
    disposition: string;
    subDisposition: string;
    status: string;
    ragFilter: string;
    followupDateFrom: string;
    followupDateTo: string;
    updatedDateFrom: string;
    updatedDateTo: string;
    searchTerm: string;
  }) => void;
  onShowAllFiltersModal: () => void;
  // Overrides the current-month default expiry range (e.g. range carried over from the partner details page)
  defaultExpiryRange?: { from: string; to: string };
  callAttempts?: string;
  callGap?: string;
  leadSource?: string;
  botQualifiedOutcome?: number[];
  onCallFiltersChange?: (filters: { callAttempts: string; callGap: string; leadSource?: string; botQualifiedOutcome?: number[] }) => void;
  onLeadSourceFiltersChange?: (filters: { leadSource: string; botQualifiedOutcome: number[] }) => void;
}

export default function FilterSection({
  onFiltersChange,
  onShowAllFiltersModal,
  defaultExpiryRange,
  callAttempts = "",
  callGap = "",
  leadSource = "",
  botQualifiedOutcome = [],
  onCallFiltersChange,
  onLeadSourceFiltersChange,
}: FilterSectionProps) {
    // Helper function to get default date range
    const getDefaultDateRange = () => {
      if (defaultExpiryRange) return defaultExpiryRange;
      return getDefaultDueDateRange();
    };

    // Check if saved filters exist before initializing state
    // Note: We check the flag directly without calling isNavigatingBackFromCustomerDetails()
    // because that function clears the flag, and we need to check it during initialization
    const getInitialFilters = () => {
      const customerListingFiltersSaved = fetchLocalStorage('customerListingFiltersSaved', false);
      const navigatingToCustomerDetails = fetchLocalStorage('navigatingToCustomerDetails', false);
      if (customerListingFiltersSaved && navigatingToCustomerDetails) {
        const savedFilters = loadCustomerListingFilters();
        if (savedFilters) {
          return savedFilters;
        }
      }
      // Return null if no saved filters, will use defaults
      return null;
    };

    const savedFilters = getInitialFilters();
    const defaultDates = getDefaultDateRange();

    // Skip first notification if filters were restored on mount
    const skipFirstNotification = useRef<boolean>(!!savedFilters);

    // Filter states - Initialize with saved filters if available, otherwise use defaults
    const [selectedDate, setSelectedDate] = useState(savedFilters?.selectedDate || "Due Date");
    const [assignedTo, setAssignedTo] = useState(savedFilters?.assignedTo || "");
    const [disposition, setDisposition] = useState(savedFilters?.disposition || "");
    const [subDisposition, setSubDisposition] = useState(savedFilters?.subDisposition || "");
    const [status, setStatus] = useState(savedFilters?.status || "");
    const [ragFilter, setRagFilter] = useState(savedFilters?.ragFilter || "");
    const [expiryDateFrom, setExpiryDateFrom] = useState(savedFilters?.expiryDateFrom || defaultDates.from);
    const [expiryDateTo, setExpiryDateTo] = useState(savedFilters?.expiryDateTo || defaultDates.to);
    const [followupDateFrom, setFollowupDateFrom] = useState(savedFilters?.followupDateFrom || "");
    const [followupDateTo, setFollowupDateTo] = useState(savedFilters?.followupDateTo || "");
    const [updatedDateFrom, setUpdatedDateFrom] = useState(savedFilters?.updatedDateFrom || "");
    const [updatedDateTo, setUpdatedDateTo] = useState(savedFilters?.updatedDateTo || "");
    const [searchTerm, setSearchTerm] = useState(savedFilters?.searchTerm || "");
    const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>(() => {
      if (savedFilters?.activeFilters) {
        let filtersToSet: ActiveFilter[] = savedFilters.activeFilters;
        // Ensure expiry date range filter is in active filters if dates are present
        if (savedFilters.expiryDateFrom && savedFilters.expiryDateTo) {
          const expiryFilterExists = filtersToSet.some(
            (filter: ActiveFilter) => filter.key === "expiry_date_range"
          );
          if (!expiryFilterExists) {
            filtersToSet = [
              ...filtersToSet.filter((filter) => filter.key !== "expiry_date_range"),
              {
                key: "expiry_date_range",
                label: `Due Date: ${savedFilters.expiryDateFrom} to ${savedFilters.expiryDateTo}`,
                value: `${savedFilters.expiryDateFrom} to ${savedFilters.expiryDateTo}`,
              },
            ];
          } else {
            filtersToSet = filtersToSet.map((filter) =>
              filter.key === "expiry_date_range"
                ? {
                    key: "expiry_date_range",
                    label: `Due Date: ${savedFilters.expiryDateFrom} to ${savedFilters.expiryDateTo}`,
                    value: `${savedFilters.expiryDateFrom} to ${savedFilters.expiryDateTo}`,
                  }
                : filter
            );
          }
        }
        return filtersToSet;
      }
      return [];
    });
    
    // Get disposition data from customer hook
  const { dispositions, subDispositions, users, getDispositionList, getSubDispositionList, getUserList } = useCustomerB2B();
    
    // Fetch disposition data on component mount
    useEffect(() => {
      getDispositionList(DISPOSITION_TYPES_MAPPING.CUSTOMER_LEVEL);
    }, [getDispositionList]);

  // Fetch user data on component mount
  useEffect(() => {
    getUserList();
  }, [getUserList]);

  // Clear the navigation flag after initialization if saved filters were used
  useEffect(() => {
    if (savedFilters) {
      // Clear the navigation flag since we've already used the saved filters
      // This prevents reusing saved filters on subsequent mounts
      isNavigatingBackFromCustomerDetails(); // This will clear the flag
    }
  }, []);

  // Restore call filters from saved state into parent
  useEffect(() => {
    if (!savedFilters || !onCallFiltersChange) return;
    const savedCallAttempts = savedFilters.callAttempts || "";
    const savedCallGap = savedFilters.callGap || "";
    if (savedCallAttempts || savedCallGap) {
      onCallFiltersChange({
        callAttempts: savedCallAttempts,
        callGap: savedCallGap,
      });
    }
  }, []);

  // Transform disposition data to dropdown options
  const dispositionOptions = [
    ...dispositions
      .map((disposition) => ({
        value: disposition.dialerStatusId?.toString() || "",
        label: disposition.dialerStatusName || "",
      }))
      .filter((opt) => opt.value && opt.label),
  ];

  // Transform sub-disposition data to dropdown options
  const subDispositionOptions = [
    ...subDispositions
      .map((subDisposition) => ({
        value: subDisposition.dialerSubStatusId?.toString() || "",
        label: subDisposition.dialerSubStatusName || "",
      }))
      .filter((opt) => opt.value && opt.label),
  ];

  // Transform user data to dropdown options
  const assignedToOptions = [
    ...(users?.map((user) => ({
      value: user.user_id?.toString() || "",
      label: `${user.first_name || ""} ${user.last_name || ""}`.trim(),
    })) || []),
  ];

  // Status filter options
  const statusOptions = [
    { value: "open", label: "Open" },
    { value: "close", label: "Close" },
    { value: "booking_pending", label: "Paid, awaiting confirmation" },
  ];

  // Helper function to format date for API
  const formatDateForAPI = (date: Date): string => {
    // Use local timezone to avoid date shifting issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Helper function to get start and end of day
  const getStartOfDay = (date: Date): Date => {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    return start;
  };

  const getEndOfDay = (date: Date): Date => {
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    return end;
  };

  // Handle date selection for Expiry In Days
  const handleDateSelect = (dateValue: string) => {
    setSelectedDate(dateValue);

    const today = new Date();
    let fromDate: Date;
    let toDate: Date;

    switch (dateValue) {
      case "Today":
        fromDate = getStartOfDay(today);
        toDate = getEndOfDay(today);
        break;
      case "In 3 Days":
        fromDate = getStartOfDay(today);
        toDate = new Date(today);
        toDate.setDate(today.getDate() + 3);
        toDate = getEndOfDay(toDate);
        break;
      case "In 7 Days":
        fromDate = getStartOfDay(today);
        toDate = new Date(today);
        toDate.setDate(today.getDate() + 7);
        toDate = getEndOfDay(toDate);
        break;
      default:
        return;
    }

    setExpiryDateFrom(formatDateForAPI(fromDate));
    setExpiryDateTo(formatDateForAPI(toDate));

    // Update active filters with proper labels
    updateActiveFilters(
      "expiry_date_range",
      `Due Date: ${formatDateForAPI(fromDate)} to ${formatDateForAPI(
        toDate
      )}`,
      `${formatDateForAPI(fromDate)} to ${formatDateForAPI(toDate)}`
    );
  };

  // Update active filters
  const updateActiveFilters = (key: string, label: string, value?: string) => {
    setActiveFilters((prev) => {
      const filtered = prev.filter((filter) => filter.key !== key);
      if (value && value !== "All" && value !== "") {
        return [...filtered, { key, label, value: value || label }];
      }
      return filtered;
    });
  };

  // Sync call attempt/gap filters from parent
  useEffect(() => {
    setActiveFilters((prev) => {
      const filtered = prev.filter((filter) => filter.key !== "call_attempts");
      if (callAttempts && callAttempts !== "All") {
        return [
          ...filtered,
          {
            key: "call_attempts",
            label: `Call Attempts: ${callAttempts}`,
            value: callAttempts,
          },
        ];
      }
      return filtered;
    });
  }, [callAttempts]);

  useEffect(() => {
    setActiveFilters((prev) => {
      const filtered = prev.filter((filter) => filter.key !== "call_gap");
      if (callGap && callGap !== "All") {
        return [
          ...filtered,
          {
            key: "call_gap",
            label: `Call Gap: ${callGap}`,
            value: callGap,
          },
        ];
      }
      return filtered;
    });
  }, [callGap]);

  // Sync lead source filter from parent
  useEffect(() => {
    setActiveFilters((prev) => {
      const filtered = prev.filter((filter) => filter.key !== "lead_source");
      if (leadSource && leadSource !== "All") {
        const label =
          leadSource === "advisor"
            ? "Advisor"
            : leadSource === "bot_owned"
            ? "Bot-owned"
            : leadSource === "bot_qualified"
            ? "Bot-Qualified"
            : leadSource;
        return [
          ...filtered,
          {
            key: "lead_source",
            label: `Lead Source: ${label}`,
            value: leadSource,
          },
        ];
      }
      return filtered;
    });
  }, [leadSource]);

  // Sync bot-qualified outcome filter from parent (multi-select → single pill)
  useEffect(() => {
    setActiveFilters((prev) => {
      const filtered = prev.filter((filter) => filter.key !== "bot_qualified_outcome");
      if (botQualifiedOutcome && botQualifiedOutcome.length > 0) {
        const outcomeLabelMap: Record<number, string> = {
          3: "Urgent",
          2: "High",
          1: "Medium",
          0: "Low",
        };
        // Keep a stable, priority-descending order for the pill text
        const labels = [...botQualifiedOutcome]
          .sort((a, b) => b - a)
          .map((value) => outcomeLabelMap[value] ?? String(value));
        return [
          ...filtered,
          {
            key: "bot_qualified_outcome",
            label: `Bot-Qualified Outcome: ${labels.join(", ")}`,
            value: botQualifiedOutcome.join(","),
          },
        ];
      }
      return filtered;
    });
  }, [botQualifiedOutcome]);

  // Remove active filter
  const removeActiveFilter = (key: string) => {
    setActiveFilters((prev) => prev.filter((filter) => filter.key !== key));

    // Reset the corresponding state
    switch (key) {
      case "expiry_date_range":
        setExpiryDateFrom(defaultDates.from);
        setExpiryDateTo(defaultDates.to);
        setSelectedDate("Due Date");
        // Re-add the default expiry date range filter
        setTimeout(() => {
          updateActiveFilters(
            "expiry_date_range",
            `Due Date: ${defaultDates.from} to ${defaultDates.to}`,
            `${defaultDates.from} to ${defaultDates.to}`
          );
        }, 0);
        break;
      case "assign_to":
        setAssignedTo("");
        break;
      case "call_disposition":
        setDisposition("");
        break;
      case "call_sub_disposition":
        setSubDisposition("");
        break;
      case "status":
        setStatus("");
        break;
      case "rag_filter":
        setRagFilter("");
        break;
      case "followup_date":
      case "followup_date_to":
        setFollowupDateFrom("");
        setFollowupDateTo("");
        break;
      case "updated_date":
      case "updated_date_to":
        setUpdatedDateFrom("");
        setUpdatedDateTo("");
        break;
      case "call_attempts":
        if (onCallFiltersChange) {
          onCallFiltersChange({ callAttempts: "", callGap });
        }
        break;
      case "call_gap":
        if (onCallFiltersChange) {
          onCallFiltersChange({ callAttempts, callGap: "", leadSource, botQualifiedOutcome });
        }
        break;
      case "lead_source":
        // Removing the lead source also clears the (now disabled) outcome selection
        if (onLeadSourceFiltersChange) {
          onLeadSourceFiltersChange({ leadSource: "", botQualifiedOutcome: [] });
        }
        setActiveFilters((prev) =>
          prev.filter((filter) => filter.key !== "bot_qualified_outcome")
        );
        break;
      case "bot_qualified_outcome":
        if (onLeadSourceFiltersChange) {
          onLeadSourceFiltersChange({ leadSource, botQualifiedOutcome: [] });
        }
        break;
    }
  };

  // Clear all filters
  const clearAllFilters = () => {
    setActiveFilters([]);
    // Reset to default month range
    setExpiryDateFrom(defaultDates.from);
    setExpiryDateTo(defaultDates.to);
    setSelectedDate("Due Date");
    setAssignedTo("");
    setDisposition("");
    setSubDisposition("");
    setStatus("");
    setRagFilter("");
    setFollowupDateFrom("");
    setFollowupDateTo("");
    setUpdatedDateFrom("");
    setUpdatedDateTo("");
    setSearchTerm("");
    if (onCallFiltersChange) {
      onCallFiltersChange({ callAttempts: "", callGap: "", leadSource: "", botQualifiedOutcome: [] });
    }
    if (onLeadSourceFiltersChange) {
      onLeadSourceFiltersChange({ leadSource: "", botQualifiedOutcome: [] });
    }

    // Clear saved filters from localStorage
    clearCustomerListingFilters();

    // Re-add the default expiry date range filter
    setTimeout(() => {
      updateActiveFilters(
        "expiry_date_range",
        `Due Date: ${defaultDates.from} to ${defaultDates.to}`,
        `${defaultDates.from} to ${defaultDates.to}`
      );
    }, 0);
  };

  // Handle filter changes
  const handleAssignedToChange = (value: string) => {
    setAssignedTo(value);
    if (value !== "All" && value !== "") {
      const option = assignedToOptions.find((opt) => opt.value === value);
      updateActiveFilters(
        "assign_to",
        `Assigned To: ${option?.label || value}`,
        value
      );
    } else {
      removeActiveFilter("assign_to");
    }
  };

  const handleDispositionChange = (value: string) => {
    setDisposition(value);

    // Reset sub-disposition when disposition changes
    setSubDisposition("");
    removeActiveFilter("call_sub_disposition");

    if (value !== "All" && value !== "") {
      const option = dispositionOptions.find((opt) => opt.value === value);
      updateActiveFilters(
        "call_disposition",
        `Disposition: ${option?.label || value}`,
        value
      );

      // Find the selected disposition to get dialerId and dialerStatusId
      const selectedDisposition = dispositions.find(
        (d) => d.dialerStatusId?.toString() === value
      );
      if (
        selectedDisposition &&
        selectedDisposition.dialerId &&
        selectedDisposition.dialerStatusId
      ) {
        // Fetch sub-dispositions for the selected disposition
        getSubDispositionList(
          selectedDisposition.dialerId,
          selectedDisposition.dialerStatusId
        );
      }
    } else {
      removeActiveFilter("call_disposition");
    }
  };

  const handleSubDispositionChange = (value: string) => {
    setSubDisposition(value);
    if (value !== "All" && value !== "") {
      const option = subDispositionOptions.find((opt) => opt.value === value);
      updateActiveFilters(
        "call_sub_disposition",
        `Sub Disposition: ${option?.label || value}`,
        value
      );
    } else {
      removeActiveFilter("call_sub_disposition");
    }
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    if (value !== "All" && value !== "") {
      const option = statusOptions.find((opt) => opt.value === value);
      updateActiveFilters(
        "status",
        `Status: ${option?.label || value}`,
        value
      );
    } else {
      removeActiveFilter("status");
    }
  };

  // Handle expiry date range selection
  const handleExpiryDateRangeChange = (from: string, to: string) => {
    setExpiryDateFrom(from);
    setExpiryDateTo(to);
    // Reset dropdown to default when custom date range is selected
    setSelectedDate("Due Date");

    if (from && to) {
      updateActiveFilters(
        "expiry_date_range",
        `Due Date: ${from} to ${to}`,
        `${from} to ${to}`
      );
    }
  };

  // Update active filters with expiry date range whenever dates change
  // This ensures the date range filter is always in sync with the date values
  useEffect(() => {
    if (expiryDateFrom && expiryDateTo) {
      setActiveFilters((prev) => {
        const hasExpiryFilter = prev.some((filter) => filter.key === "expiry_date_range");
        const expiryFilterValue = `${expiryDateFrom} to ${expiryDateTo}`;
        
        if (!hasExpiryFilter) {
          // Add the expiry date range filter if it doesn't exist
          return [
            ...prev,
            {
              key: "expiry_date_range",
              label: `Due Date: ${expiryDateFrom} to ${expiryDateTo}`,
              value: expiryFilterValue,
            },
          ];
        } else {
          // Update existing filter if dates changed
          return prev.map((filter) =>
            filter.key === "expiry_date_range"
              ? {
                  key: "expiry_date_range",
                  label: `Due Date: ${expiryDateFrom} to ${expiryDateTo}`,
                  value: expiryFilterValue,
                }
              : filter
          );
        }
      });
    }
  }, [expiryDateFrom, expiryDateTo]); // Run when dates change

  // Notify parent component of filter changes
  useEffect(() => {
    // When filters were restored on mount, notify parent once and skip subsequent notifications
    // This updates parent's filter state without resetting the page
    if (skipFirstNotification.current) {
      skipFirstNotification.current = false;
      if (savedFilters) {
        // Notify parent with restored filters
        onFiltersChange({
          expiryDateFrom,
          expiryDateTo,
          assignedTo,
          disposition,
          subDisposition,
          status,
          ragFilter,
          followupDateFrom,
          followupDateTo,
          updatedDateFrom,
          updatedDateTo,
          searchTerm,
        });
      }
      return;
    }

    // Always notify parent with current filter values
    // This handles default filters on initial mount (when no saved filters exist)
    // and subsequent filter changes
    onFiltersChange({
      expiryDateFrom,
      expiryDateTo,
      assignedTo,
      disposition,
      subDisposition,
      status,
      ragFilter,
      followupDateFrom,
      followupDateTo,
      updatedDateFrom,
      updatedDateTo,
      searchTerm,
    });
  }, [
    expiryDateFrom,
    expiryDateTo,
    assignedTo,
    disposition,
    subDisposition,
    status,
    ragFilter,
    followupDateFrom,
    followupDateTo,
    updatedDateFrom,
    updatedDateTo,
    searchTerm,
    onFiltersChange,
  ]);

  // Function to save current filters for navigation
  const saveCurrentFilters = () => {
    const filtersToSave = {
      expiryDateFrom,
      expiryDateTo,
      selectedDate,
      assignedTo,
      disposition,
      subDisposition,
      status,
      ragFilter,
      followupDateFrom,
      followupDateTo,
      updatedDateFrom,
      updatedDateTo,
      searchTerm,
      callAttempts,
      callGap,
      activeFilters,
    };
    saveCustomerListingFilters(filtersToSave);
  };

  // Expose save function globally for navigation
  useEffect(() => {
    (window as any).saveCustomerListingFiltersForNavigation = saveCurrentFilters;
  }, [expiryDateFrom, expiryDateTo, selectedDate, assignedTo, disposition, subDisposition, status, ragFilter, followupDateFrom, followupDateTo, updatedDateFrom, updatedDateTo, searchTerm, callAttempts, callGap, activeFilters]);

  return (
    <div className="filters-section">
      <div className="filters-row-wrapper">

        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search by Customer Name or Policy No"
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filters-row">
          {/* Date Filter */}
          <DateRangePicker
            onDateRangeChange={handleExpiryDateRangeChange}
            onDateSelect={handleDateSelect}
            selectedDate={selectedDate}
            expiryDateFrom={expiryDateFrom}
            expiryDateTo={expiryDateTo}
          />

          {/* Dropdown Filters */}
          <div className="filter-group">
            <FilterDropdown
              value={assignedTo}
              onChange={handleAssignedToChange}
              placeholder="Assigned To"
              options={assignedToOptions}
            />
            <FilterDropdown
              value={disposition}
              onChange={handleDispositionChange}
              placeholder="Disposition"
              options={dispositionOptions}
            />
            <FilterDropdown
              value={subDisposition}
              onChange={handleSubDispositionChange}
              placeholder="Sub Disposition"
              options={subDispositionOptions}
            />
            <FilterDropdown
              value={status}
              onChange={handleStatusChange}
              placeholder="Status"
              options={statusOptions}
            />
            {/* <FilterDropdown
              value={ragFilter}
              onChange={handleRagFilterChange}
              placeholder="RAG"
              options={ragFilterOptions}
            /> */}
          </div>
          <button className="filter-btn" onClick={onShowAllFiltersModal}>
            <Filter size={16} />
            <span>All Filter</span>
          </button>
        </div>
      </div>

      {/* Active Filters Display */}
      <ActiveFilters
        activeFilters={activeFilters}
        onRemoveFilter={removeActiveFilter}
        onClearAllFilters={clearAllFilters}
      />
    </div>
  );
}
