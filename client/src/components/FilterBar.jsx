// Search, status filter and sort order for the applications list.
import { useEffect, useState } from 'react';
import { SORT_OPTIONS, STATUSES } from '../utils/constants.js';
import FormField from './FormField.jsx';

const SEARCH_DELAY_MS = 300;

/**
 * @param {object} props
 * @param {{ search: string, status: string, sort: string }} props.filters
 * @param {(changes: object) => void} props.onChange receives only the filter that changed
 */
export default function FilterBar({ filters, onChange }) {
  const [searchText, setSearchText] = useState(filters.search);

  // Wait until typing pauses, so there is one request per search and not one per letter.
  useEffect(() => {
    if (searchText === filters.search) return undefined;

    const timer = setTimeout(() => onChange({ search: searchText }), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [searchText, filters.search, onChange]);

  return (
    <search className="filter-bar">
      <FormField
        label="Search"
        type="search"
        placeholder="Company or role"
        maxLength={100}
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />
      <FormField
        label="Status"
        as="select"
        value={filters.status}
        onChange={(event) => onChange({ status: event.target.value })}
      >
        <option value="">All statuses</option>
        {STATUSES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </FormField>
      <FormField
        label="Sort by"
        as="select"
        value={filters.sort}
        onChange={(event) => onChange({ sort: event.target.value })}
      >
        {SORT_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </FormField>
    </search>
  );
}
