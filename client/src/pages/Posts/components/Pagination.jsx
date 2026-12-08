import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-6 flex items-center justify-between gap-2">
      <button
        onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
        disabled={currentPage === 1}
        aria-label="Go to previous page"
        className="btn btn-secondary"
      >
        <ChevronLeft size={16} aria-hidden="true" />
        Previous
      </button>

      <p className="meta" aria-live="polite">
        Page <span className="font-semibold text-gray-900 dark:text-white">{currentPage}</span> of {totalPages}
      </p>

      <button
        onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
        disabled={currentPage === totalPages}
        aria-label="Go to next page"
        className="btn btn-secondary"
      >
        Next
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
};
