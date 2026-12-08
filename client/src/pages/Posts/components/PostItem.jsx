import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import { ResponsiveDate } from '../../../components/ResponsiveDate';

export const PostItem = ({ post, prefetchPost }) => {
  const commentCount = post.comments?.length || post.commentCount || 0;

  return (
    <article>
      <Link
        to={`/post/${post.slug}`}
        onMouseEnter={() => prefetchPost(post.slug)}
        aria-labelledby={`post-title-${post.slug}`}
        className="group block px-4 py-4 sm:px-5 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
      >
        <h2
          id={`post-title-${post.slug}`}
          className="text-lg font-semibold leading-snug text-gray-900 dark:text-white
                   group-hover:text-blue-600 dark:group-hover:text-blue-400"
        >
          {post.title}
        </h2>

        <p className="mt-1 line-clamp-2 sm:line-clamp-1 text-gray-600 dark:text-gray-400">
          {post.excerpt}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 meta">
          <span className="font-medium text-gray-700 dark:text-gray-300">{post.user.username}</span>
          <span aria-hidden="true">·</span>
          <ResponsiveDate date={post.createdAt} />
          <span aria-hidden="true">·</span>
          <span className={`inline-flex items-center gap-1 ${commentCount === 0 ? 'text-amber-700 dark:text-amber-400' : ''}`}>
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
            {commentCount === 0 ? 'No comments yet' : `${commentCount} ${commentCount === 1 ? 'comment' : 'comments'}`}
          </span>
        </div>
      </Link>
    </article>
  );
};
