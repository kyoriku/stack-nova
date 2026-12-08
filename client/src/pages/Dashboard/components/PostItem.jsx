import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { ResponsiveDate } from '../../../components/ResponsiveDate';

export const PostItem = ({ post, onDeleteClick, prefetchPost }) => {
  const commentCount = post.comments?.length ?? post.commentCount;

  return (
    <article className="flex items-start gap-3 px-4 py-4 sm:px-5" aria-labelledby={`post-title-${post.slug}`}>
      <div className="min-w-0 flex-1">
        <h2 id={`post-title-${post.slug}`} className="text-lg font-semibold leading-snug">
          <Link
            to={`/post/${post.slug}`}
            className="text-gray-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
            onMouseEnter={() => prefetchPost(post.slug)}
          >
            {post.title}
          </Link>
        </h2>
        <p className="mt-1 line-clamp-1 text-gray-600 dark:text-gray-400">{post.excerpt}</p>
        <div className="mt-2 flex items-center gap-2 meta">
          <ResponsiveDate date={post.createdAt} />
          {commentCount !== undefined && (
            <>
              <span aria-hidden="true">·</span>
              <span>{commentCount} {commentCount === 1 ? 'comment' : 'comments'}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex gap-1 flex-shrink-0">
        <Link
          to={`/edit-post/${post.slug}`}
          className="btn btn-ghost p-2"
          aria-label={`Edit post: ${post.title}`}
          onMouseEnter={() => prefetchPost(post.slug)}
        >
          <Pencil size={16} aria-hidden="true" />
        </Link>
        <button
          onClick={() => onDeleteClick(post)}
          className="btn btn-ghost p-2 hover:text-red-600 dark:hover:text-red-400"
          aria-label={`Delete post: ${post.title}`}
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
