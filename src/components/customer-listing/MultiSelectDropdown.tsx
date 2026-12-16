import { useState, useRef, useEffect } from "react";
import ArrowDown from "../../images/DropdownArrow.svg";

interface MultiSelectDropdownProps {
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
  disabled?: boolean;
  /** Show a leading "All" checkbox that toggles the full set on/off. */
  includeAll?: boolean;
}

export default function MultiSelectDropdown({
  values,
  onChange,
  placeholder,
  options,
  disabled = false,
  includeAll = false,
}: MultiSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Build the toggle label from the selected options (preserving option order)
  const selectedLabels = options
    .filter((option) => values.includes(option.value))
    .map((option) => option.label);
  const displayText =
    selectedLabels.length > 0 ? selectedLabels.join(", ") : placeholder;

  const allSelected =
    options.length > 0 && options.every((option) => values.includes(option.value));

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Collapse the menu if the field becomes disabled
  useEffect(() => {
    if (disabled) {
      setIsOpen(false);
    }
  }, [disabled]);

  const toggleOption = (value: string) => {
    if (values.includes(value)) {
      onChange(values.filter((v) => v !== value));
    } else {
      onChange([...values, value]);
    }
  };

  const toggleAll = () => {
    if (allSelected) {
      onChange([]);
    } else {
      onChange(options.map((option) => option.value));
    }
  };

  return (
    <div
      className={`custom-dropdown all-filter multi-select${disabled ? " disabled" : ""}`}
      ref={dropdownRef}
    >
      <button
        type="button"
        className={`dropdown-toggle ${isOpen ? "open" : ""}`}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        disabled={disabled}
      >
        <span className="dropdown-toggle-text">{displayText}</span>
        <img src={ArrowDown} alt="arrow" width="16" height="16" />
      </button>

      {isOpen && !disabled && (
        <ul className="dropdown-menu">
          {includeAll && (
            <li
              className={`dropdown-item checkbox-item ${allSelected ? "selected" : ""}`}
              onClick={toggleAll}
            >
              <input type="checkbox" readOnly checked={allSelected} />
              <span>All</span>
            </li>
          )}
          {options.length > 0 ? (
            options.map((option) => {
              const checked = values.includes(option.value);
              return (
                <li
                  key={option.value}
                  className={`dropdown-item checkbox-item ${checked ? "selected" : ""}`}
                  onClick={() => toggleOption(option.value)}
                >
                  <input type="checkbox" readOnly checked={checked} />
                  <span>{option.label}</span>
                </li>
              );
            })
          ) : (
            <li className="dropdown-item no-options">No options</li>
          )}
        </ul>
      )}
    </div>
  );
}
