import { X } from "lucide-react";

// Active Filter Interface
interface ActiveFilter {
    key: string;
    label: string;
    value: string;
}

// ActiveFilters Props
interface ActiveFiltersProps {
    activeFilters: ActiveFilter[];
    onRemoveFilter: (key: string) => void;
    onClearAllFilters: () => void;
}

export default function ActiveFilters({ 
    activeFilters, 
    onRemoveFilter, 
    onClearAllFilters 
}: ActiveFiltersProps) {
    if (activeFilters.length === 0) {
        return null;
    }

    return (
        <div className="active-filters">
            <div className="active-filters-content">
                {activeFilters.map((filter) => (
                    <div key={filter.key} className="filter-tag">
                        <span>{filter.label}</span>
                        <button 
                            className="remove-filter"
                            onClick={() => onRemoveFilter(filter.key)}
                        >
                            <X size={14} color="#007fff" />
                        </button>
                    </div>
                ))}
            </div>

                <button className="clear-all-filters" onClick={onClearAllFilters}>
                    <X size={14} color="#B00020" />
                    Clear All Filters
                </button>
        </div>
    );
}
