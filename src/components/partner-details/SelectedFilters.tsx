import React from 'react';
import { Chip, Stack } from '@mui/material';
import dayjs from 'dayjs';
import type { SelectedFiltersProps } from '../../types/partnerDetails';

const SelectedFilters: React.FC<SelectedFiltersProps> = ({ filters, onRemoveFilter, onClearAll }) => {
    const getFilterLabel = (key: string, value: any): string => {
        switch (key) {
            case 'upcomingFilter':
                return `Bucket: ${value}`;
            case 'todayFilter':
                return `Today: ${value}`;
            case 'dateRange':
                if (value[0] && value[1]) {
                    return `Date Range: ${dayjs(value[0]).format('DD MMM')} - ${dayjs(value[1]).format('DD MMM')}`;
                }
                return '';
            default:
                return `${key}: ${value}`;
        }
    };

    const activeFilters = Object.entries(filters).filter(([key, value]) => {
        if (key === 'dateRange') return value[0] && value[1];
        return value !== '';
    });

    if (activeFilters.length === 0) return null;

    return (
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ marginBlock: 2, marginInline: 3 }}>
            {activeFilters.map(([key, value]) => (
                <Chip
                    key={key}
                    label={getFilterLabel(key, value)}
                    onDelete={() => onRemoveFilter(key)}
                    variant="outlined"
                    sx={{ mb: 1 }}
                />
            ))}
            <Chip
                label="Clear All"
                onDelete={onClearAll}
                variant="outlined"
                sx={{ mb: 1, color: 'red', background: '#fff' }}
            />
        </Stack>
    );
};

export default SelectedFilters;
