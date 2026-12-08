import { useState } from 'react';
import { CommentItem } from './CommentItem';

export const CommentsList = ({
  comments = [],
  currentUserId,
  onEditComment,
  onDeleteComment,
  isEditingComment,
  highlightedId = null
}) => {
  const [sortBy, setSortBy] = useState('oldest');
  const count = comments.length;

  const sortedComments = [...comments].sort((a, b) =>
    sortBy === 'newest'
      ? new Date(b.createdAt) - new Date(a.createdAt)
      : new Date(a.createdAt) - new Date(b.createdAt)
  );

  return (
    <section id="comments" aria-labelledby="comments-heading" className="mt-10 scroll-mt-20">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="comments-heading" className="section-title">
          {count} {count === 1 ? 'comment' : 'comments'}
        </h2>

        {count > 1 && (
          <label className="flex items-center gap-2 meta">
            <span className="sr-only sm:not-sr-only">Sort by</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input w-auto py-1.5 text-sm cursor-pointer"
            >
              <option value="oldest">Oldest</option>
              <option value="newest">Newest</option>
            </select>
          </label>
        )}
      </div>

      {count === 0 ? (
        <p className="card px-5 py-8 text-center meta">
          No comments yet. If you know the answer, share it below.
        </p>
      ) : (
        <div className="card divide-y divide-gray-200 dark:divide-gray-800">
          {sortedComments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUserId={currentUserId}
              onEdit={onEditComment}
              onDelete={onDeleteComment}
              isEditingAny={isEditingComment !== null}
              highlighted={String(comment.id) === highlightedId}
            />
          ))}
        </div>
      )}
    </section>
  );
};
