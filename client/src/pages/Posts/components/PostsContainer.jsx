import { PostsSkeletonLoader } from './PostsSkeletonLoader';
import { PostsList } from './PostsList';
import { AlertCircle, Inbox } from 'lucide-react';

export const PostsContainer = ({ isLoading, error, posts, prefetchPost, emptyState }) => {
  if (isLoading) return <PostsSkeletonLoader />;

  if (error) return (
    <div role="alert" className="alert-error flex items-start gap-3">
      <AlertCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">Couldn&apos;t load posts</p>
        <p className="mt-0.5">{error.message}</p>
      </div>
    </div>
  );

  if (posts.length === 0) return (
    <div className="card px-6 py-14 text-center">
      <Inbox className="mx-auto mb-3 w-8 h-8 text-gray-400 dark:text-gray-600" aria-hidden="true" />
      <p className="font-semibold text-gray-900 dark:text-white">{emptyState.title}</p>
      {emptyState.hint && <p className="mt-1 meta">{emptyState.hint}</p>}
    </div>
  );

  return <PostsList posts={posts} prefetchPost={prefetchPost} />;
};
