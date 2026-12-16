import { useState, useEffect, useRef } from "react";
import { Calendar } from "lucide-react";
import ArrowDown from "../../images/DropdownArrow.svg";
import { EXPIRY_DATE_TYPES_MAPPING } from "../../constants/appConfig";
import { DateRange } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

interface DateRangePickerProps {
  onDateRangeChange: (from: string, to: string) => void;
  onDateSelect: (dateValue: string) => void;
  selectedDate: string;
  expiryDateFrom: string;
  expiryDateTo: string;
}

export default function DateRangePicker({
  onDateRangeChange,
  onDateSelect,
  selectedDate,
  expiryDateFrom,
  expiryDateTo,
}: DateRangePickerProps) {
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [showExpiryDateRange, setShowExpiryDateRange] = useState(false);
  const [dateRange, setDateRange] = useState([
    {
      startDate: new Date(),
      endDate: new Date(),
      key: "selection",
    },
  ]);
  const [isSelectingStart, setIsSelectingStart] = useState(true);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const dateRangeRef = useRef<HTMLDivElement>(null);

  const dateOptions = EXPIRY_DATE_TYPES_MAPPING;

  // Sync prop values to local state
  useEffect(() => {
    if (expiryDateFrom && expiryDateTo) {
      setDateRange([
        {
          startDate: new Date(expiryDateFrom),
          endDate: new Date(expiryDateTo),
          key: "selection",
        },
      ]);
    }
  }, [expiryDateFrom, expiryDateTo]);

  // Handle outside clicks for dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDateDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle date dropdown selection
  const handleDateSelect = (dateValue: string) => {
    setShowDateDropdown(false);
    onDateSelect(dateValue);
  };

  // Handle date range selection
  const handleDateRangeChange = (ranges: any) => {
    const selection = ranges.selection;
    setDateRange([selection]);

    const fromDate =
      selection.startDate.getFullYear() +
      "-" +
      String(selection.startDate.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(selection.startDate.getDate()).padStart(2, "0");

    const toDate =
      selection.endDate.getFullYear() +
      "-" +
      String(selection.endDate.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(selection.endDate.getDate()).padStart(2, "0");

    onDateRangeChange(fromDate, toDate);

    // 👇 Close only after both dates selected
    if (isSelectingStart) {
      setIsSelectingStart(false);
    } else {
      setShowExpiryDateRange(false);
      setIsSelectingStart(true);
    }
  };

  return (
    <div className="filter-group" ref={dateRangeRef}>
      {/* Due Date Range Picker */}
      <button
        className={`filter-btn ${expiryDateFrom && expiryDateTo ? "selected" : ""}`}
        onClick={() => setShowExpiryDateRange(!showExpiryDateRange)}
      >
        <span>Due Date Range</span>
        <Calendar size={16} />
      </button>

      {showExpiryDateRange && (
        <>
          {/* Overlay */}
          <div
            className="date-range-overlay"
            onClick={() => setShowExpiryDateRange(false)}
          />

          {/* Calendar Container */}
          <div className="ulms-date-range-picker">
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

      {/* Date Type Dropdown */}
      <div className="date-dropdown-container" ref={dropdownRef}>
        <button
          className={`filter-btn date-filter ${
            selectedDate !== "Due Date" ? "selected" : ""
          }`}
          onClick={() => setShowDateDropdown(!showDateDropdown)}
        >
          <span>{selectedDate}</span>
          <img src={ArrowDown} alt="arrow" width="16" height="16" />
        </button>

        {showDateDropdown && (
          <div className="date-dropdown-menu">
            {dateOptions.map((option) => (
              <button
                key={option.value}
                className={`dropdown-item ${
                  selectedDate === option.value ? "active" : ""
                }`}
                onClick={() => handleDateSelect(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
