const PostSkeleton = () => (
  <li className="px-4 py-4 sm:px-5 space-y-2.5 animate-pulse">
    <div className="h-5 w-3/4 rounded bg-gray-200 dark:bg-gray-800" />
    <div className="h-4 w-full rounded bg-gray-100 dark:bg-gray-800/70" />
    <div className="h-3.5 w-48 rounded bg-gray-100 dark:bg-gray-800/70" />
  </li>
);

export const PostsSkeletonLoader = ({ count = 10 }) => (
  <div role="status" aria-label="Loading posts">
    <ul className="card divide-y divide-gray-200 dark:divide-gray-800 overflow-hidden" aria-hidden="true">
      {[...Array(count)].map((_, index) => (
        <PostSkeleton key={index} />
      ))}
    </ul>
    <span className="sr-only">Loading posts...</span>
  </div>
);
