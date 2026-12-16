import { useState, useRef, useEffect } from "react";
import ArrowDown from "../../images/DropdownArrow.svg";

interface CallFilterDropdownProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
}

export default function CallFilterDropdown({
  value,
  onChange,
  placeholder,
  options,
}: CallFilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Find the selected option's label
  const selectedOption = options.find((option) => option.value === value);
  const displayText = selectedOption ? selectedOption.label : placeholder;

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

  return (
    <div className="custom-dropdown all-filter" ref={dropdownRef}>
      <button
        type="button"
        className={`dropdown-toggle ${isOpen ? "open" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {displayText}
        <img src={ArrowDown} alt="arrow" width="16" height="16" />
      </button>

      {isOpen && (
        <ul className="dropdown-menu">
          {options.length > 0 ? (
            options.map((option) => (
              <li
                key={option.value}
                className={`dropdown-item ${value === option.value ? "selected" : ""}`}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                {option.label}
              </li>
            ))
          ) : (
            <li className="dropdown-item no-options">No options</li>
          )}
        </ul>
      )}
    </div>
  );
}

