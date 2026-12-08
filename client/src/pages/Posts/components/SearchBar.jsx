import { Search, X } from 'lucide-react';

export const SearchBar = ({
  searchTerm,
  setSearchTerm,
  onClear,
  lastBrowsePage
}) => {
  const clearSearch = () => {
    if (onClear) {
      onClear();
    } else {
      setSearchTerm('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  const clearButtonTitle = lastBrowsePage
    ? `Clear search and return to page ${lastBrowsePage}`
    : 'Clear search';

  return (
    <div role="search" className="relative">
      <label htmlFor="search-input" className="sr-only">Search posts</label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-gray-400 dark:text-gray-500"
        aria-hidden="true"
      />
      <input
        id="search-input"
        type="search"
        placeholder="Search posts, code, authors..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onKeyDown={handleKeyDown}
        className="input pl-10 pr-10 py-2.5 [&::-webkit-search-cancel-button]:hidden"
      />
      {searchTerm && (
        <button
          type="button"
          onClick={clearSearch}
          title={clearButtonTitle}
          aria-label={clearButtonTitle}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md cursor-pointer
                   text-gray-400 hover:text-gray-700 hover:bg-gray-100
                   dark:text-gray-500 dark:hover:text-gray-200 dark:hover:bg-gray-800"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
