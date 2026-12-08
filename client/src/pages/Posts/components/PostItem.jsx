import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { ResponsiveDate } from '../../../components/ResponsiveDate';

export const PostItem = ({ post, prefetchPost }) => {
  const commentCount = post.comments?.length || post.commentCount || 0;
  const unanswered = commentCount === 0;
  const countLabel = unanswered
    ? 'No comments yet'
    : `${commentCount} ${commentCount === 1 ? 'comment' : 'comments'}`;

  return (
    <article>
      <Link
        to={`/post/${post.slug}`}
        onMouseEnter={() => prefetchPost(post.slug)}
        aria-labelledby={`post-title-${post.slug}`}
        className="group flex items-start gap-6 px-4 py-4 sm:px-5 transition-colors
                 hover:bg-gray-50 dark:hover:bg-gray-800/40"
      >
        <div className="min-w-0 flex-1">
          <h2
            id={`post-title-${post.slug}`}
            className="font-semibold leading-snug text-gray-900 dark:text-gray-100
                     group-hover:text-blue-600 dark:group-hover:text-blue-400"
          >
            {post.title}
          </h2>

          <p className="mt-1 text-[15px] line-clamp-2 sm:line-clamp-1 text-gray-600 dark:text-gray-400">
            {post.excerpt}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 meta">
            <span className="font-medium text-gray-700 dark:text-gray-300">{post.user.username}</span>
            <span aria-hidden="true">·</span>
            <ResponsiveDate date={post.createdAt} />
            <span aria-hidden="true" className="sm:hidden">·</span>
            <span className={`sm:hidden inline-flex items-center gap-1 ${unanswered ? 'text-amber-700 dark:text-amber-400' : ''}`}>
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              {countLabel}
            </span>
          </div>
        </div>

        {/* Count column on wider screens; the meta line carries it on mobile. */}
        <span
          className={`hidden sm:inline-flex mt-0.5 min-w-[3rem] items-center justify-end gap-1.5 text-sm tabular-nums
            ${unanswered ? 'text-amber-700 dark:text-amber-400' : 'text-gray-500 dark:text-gray-400'}`}
          title={countLabel}
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          {commentCount}
          <span className="sr-only">{commentCount === 1 ? ' comment' : ' comments'}</span>
        </span>
      </Link>
    </article>
  );
};
