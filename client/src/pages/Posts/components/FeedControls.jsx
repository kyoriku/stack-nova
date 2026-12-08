const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'unanswered', label: 'Unanswered' },
];

export const FeedControls = ({ filter, sort, onFilterChange, onSortChange, count }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
    <div className="flex items-center gap-3">
      <div
        role="group"
        aria-label="Filter posts"
        className="inline-flex p-1 rounded-xl bg-gray-200/70 dark:bg-gray-800"
      >
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => onFilterChange(value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors
              ${filter === value
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <p role="status" aria-live="polite" className="text-sm text-gray-600 dark:text-gray-400">
        {count} {count === 1 ? 'post' : 'posts'}
      </p>
    </div>

    <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
      Sort by
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        className="rounded-xl px-3 py-1.5 text-sm font-medium cursor-pointer
                 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
                 border-2 border-gray-200 dark:border-gray-700"
      >
        <option value="newest">Newest</option>
        <option value="discussed">Most discussed</option>
      </select>
    </label>
  </div>
);
