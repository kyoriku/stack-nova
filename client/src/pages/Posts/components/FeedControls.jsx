const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'unanswered', label: 'Unanswered' },
];

export const FeedControls = ({ filter, sort, onFilterChange, onSortChange, count }) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div className="flex items-center gap-3">
      <div role="group" aria-label="Filter posts" className="inline-flex p-0.5 rounded-lg bg-gray-100 dark:bg-gray-800">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => onFilterChange(value)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium cursor-pointer transition-colors
              ${filter === value
                ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-white'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <p role="status" aria-live="polite" className="meta">
        {count == null
          ? <span className="inline-block h-3.5 w-14 align-middle rounded bg-gray-200 dark:bg-gray-800 animate-pulse" aria-label="Loading" />
          : `${count} ${count === 1 ? 'post' : 'posts'}`}
      </p>
    </div>

    <label className="flex items-center gap-2 meta">
      Sort by
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        className="input w-auto py-1.5 text-sm cursor-pointer"
      >
        <option value="newest">Newest</option>
        <option value="discussed">Most discussed</option>
      </select>
    </label>
  </div>
);
