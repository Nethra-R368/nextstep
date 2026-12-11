import { STATUSES, capitalise } from '../format.js';

export default function Filters({ counts, status, onStatus, search, onSearch }) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const options = [{ value: '', label: 'All', count: total }].concat(
    STATUSES.map((value) => ({ value, label: capitalise(value), count: counts[value] }))
  );

  return (
    <div className="filters">
      <div className="tabs" role="group" aria-label="Filter by status">
        {options.map(({ value, label, count }) => (
          <button key={label} aria-pressed={status === value} onClick={() => onStatus(value)}>
            {label} <span>{count}</span>
          </button>
        ))}
      </div>
      <input
        type="search"
        aria-label="Search by company or role"
        placeholder="Search company or role"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />
    </div>
  );
}
