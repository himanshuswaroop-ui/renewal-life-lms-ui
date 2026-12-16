import React, { useState, useEffect, useRef, useCallback } from "react";
import { Calendar } from "lucide-react";
import { DateRange, type RangeKeyDict } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import dayjs from "dayjs";
import '../../css/pages/partner-details-v2.css';

interface DateRangePickerV2Props {
  onDateRangeChange: (from: string, to: string) => void;
  expiryDateFrom: string;
  expiryDateTo: string;
}

const DateRangePickerV2: React.FC<DateRangePickerV2Props> = ({
  onDateRangeChange,
  expiryDateFrom,
  expiryDateTo,
}) => {
  const [showExpiryDateRange, setShowExpiryDateRange] = useState(false);
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: "selection",
    },
  ]);
  const [isSelectingStart, setIsSelectingStart] = useState(true);

  const dateRangeRef = useRef<HTMLDivElement>(null);

  // Sync prop values to local state
  useEffect(() => {
    if (expiryDateFrom && expiryDateTo) {
      try {
        const fromDate = dayjs(expiryDateFrom).toDate();
        const toDate = dayjs(expiryDateTo).toDate();
        
        // Validate dates
        if (dayjs(fromDate).isValid() && dayjs(toDate).isValid()) {
          setDateRange([
            {
              startDate: fromDate,
              endDate: toDate,
              key: "selection",
            },
          ]);
        }
      } catch (err) {
        console.error('Failed to parse date range:', err);
      }
    }
  }, [expiryDateFrom, expiryDateTo]);

  // Handle outside clicks for date range picker
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (
      dateRangeRef.current &&
      !dateRangeRef.current.contains(event.target as Node)
    ) {
      setShowExpiryDateRange(false);
      setIsSelectingStart(true);
    }
  }, []);

  useEffect(() => {
    if (showExpiryDateRange) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showExpiryDateRange, handleClickOutside]);

  // Handle date range selection
  const handleDateRangeChange = useCallback((ranges: RangeKeyDict) => {
    try {
      const selection = ranges.selection;
      const startDate = selection.startDate;
      const endDate = selection.endDate;
      
      if (!startDate || !endDate) {
        return;
      }

      // Ensure dates are defined before setting state
      setDateRange([
        {
          startDate,
          endDate,
          key: selection.key || "selection",
        },
      ]);

      // Use dayjs for date formatting
      const fromDate = dayjs(startDate).format('YYYY-MM-DD');
      const toDate = dayjs(endDate).format('YYYY-MM-DD');

      // Validate formatted dates
      if (dayjs(fromDate).isValid() && dayjs(toDate).isValid()) {
        onDateRangeChange(fromDate, toDate);
      }

      // Close only after both dates selected
      if (isSelectingStart) {
        setIsSelectingStart(false);
      } else {
        setShowExpiryDateRange(false);
        setIsSelectingStart(true);
      }
    } catch (err) {
      console.error('Failed to handle date range change:', err);
    }
  }, [onDateRangeChange, isSelectingStart]);

  // Handle toggle date range picker
  const handleToggleDateRange = useCallback(() => {
    setShowExpiryDateRange((prev) => !prev);
  }, []);

  // Handle overlay click to close
  const handleOverlayClick = useCallback(() => {
    setShowExpiryDateRange(false);
    setIsSelectingStart(true);
  }, []);

  return (
    <div className="date-range-picker-v2-container" ref={dateRangeRef}>
      {/* Date Range Button */}
      <button
        className={`date-range-picker-v2-btn ${expiryDateFrom && expiryDateTo ? "selected" : ""}`}
        onClick={handleToggleDateRange}
      >
        <span>Date Range</span>
        <Calendar size={16} />
      </button>

      {showExpiryDateRange && (
        <>
          {/* Overlay */}
          <div
            className="date-range-overlay-v2"
            onClick={handleOverlayClick}
          />

          {/* Calendar Container */}
          <div className="ulms-date-range-picker-v2">
            <DateRange
              editableDateInputs={false}
              onChange={handleDateRangeChange}
              moveRangeOnFirstSelection={false}
              ranges={dateRange}
              className="react-date-range-picker"
              months={2}
              direction="horizontal"
            />
          </div>
        </>
      )}
    </div>
  );
};

export default DateRangePickerV2;

