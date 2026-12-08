import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { MarkdownPreview } from '../../../components/MarkdownEditor';
import { usePrefetchUserProfile } from '../hooks/usePrefetchUserProfile';
import { ResponsiveDate } from '../../../components/ResponsiveDate';
import { Avatar } from '../../../components/Avatar';

export const CommentItem = ({ comment, currentUserId, onEdit, onDelete, isEditingAny, highlighted = false }) => {
  const prefetchUserProfile = usePrefetchUserProfile();

  return (
    <article
      id={`comment-${comment.id}`}
      className={`scroll-mt-20 px-5 py-5 sm:px-6 transition-[background-color,box-shadow] duration-700
        ${highlighted ? 'bg-blue-50 shadow-[inset_3px_0_0_var(--color-blue-500)] dark:bg-blue-950/40' : ''}`}
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2 meta">
          <Avatar name={comment.user.username} />
          <Link
            to={`/user/${comment.user.username}`}
            className="font-medium text-gray-900 hover:text-blue-600 dark:text-gray-100 dark:hover:text-blue-400"
            onMouseEnter={() => prefetchUserProfile(comment.user.username)}
          >
            {comment.user.username}
          </Link>
          <span aria-hidden="true">·</span>
          <ResponsiveDate date={comment.createdAt} />
        </div>

        {comment.user_id === currentUserId && (
          <div className="flex gap-1">
            <button
              onClick={() => onEdit(comment)}
              className="btn btn-ghost p-1.5"
              disabled={isEditingAny}
              aria-label="Edit comment"
            >
              <Pencil size={15} aria-hidden="true" />
            </button>
            <button
              onClick={() => onDelete(comment)}
              className="btn btn-ghost p-1.5 hover:text-red-600 dark:hover:text-red-400"
              aria-label="Delete comment"
            >
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="leading-7 text-gray-800 dark:text-gray-200">
        <MarkdownPreview content={comment.comment_text} showLineNumbers={false} />
      </div>
    </article>
  );
};
