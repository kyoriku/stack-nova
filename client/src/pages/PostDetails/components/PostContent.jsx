import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { MarkdownPreview } from '../../../components/MarkdownEditor';
import { usePrefetchUserProfile } from '../hooks/usePrefetchUserProfile';
import { ResponsiveDate } from '../../../components/ResponsiveDate';
import { Avatar } from '../../../components/Avatar';

export const PostContent = ({ post, isOwner }) => {
  const prefetchUserProfile = usePrefetchUserProfile();
  const commentCount = post.comments?.length || 0;

  return (
    <article>
      <header className="mb-8">
        <h1 className="text-[1.75rem] sm:text-4xl font-semibold tracking-tight leading-tight text-balance text-gray-900 dark:text-white">
          {post.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 meta">
          <Avatar name={post.user.username} />
          <Link
            to={`/user/${post.user.username}`}
            className="font-medium text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400"
            onMouseEnter={() => prefetchUserProfile(post.user.username)}
          >
            {post.user.username}
          </Link>
          <span aria-hidden="true">·</span>
          <ResponsiveDate date={post.createdAt} />
          <span aria-hidden="true">·</span>
          <a href="#comments" className="hover:text-blue-600 dark:hover:text-blue-400">
            {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
          </a>
          {isOwner && (
            <Link
              to={`/edit-post/${post.slug}`}
              className="ml-auto inline-flex items-center gap-1 font-medium hover:text-blue-600 dark:hover:text-blue-400"
            >
              <Pencil size={14} aria-hidden="true" />
              Edit
            </Link>
          )}
        </div>
      </header>

      <div className="card px-5 py-6 sm:px-8 sm:py-8">
        <div className="leading-7 text-gray-800 dark:text-gray-200">
          <MarkdownPreview content={post.content} showLineNumbers={false} />
        </div>
      </div>
    </article>
  );
};
