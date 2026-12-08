// Each placeholder line sits in a box with the same height as the real text line
// (title 22px, excerpt 22.5px, meta 20px, same gaps and padding as PostItem), so the
// skeleton and the loaded list are the same height and nothing shifts on load.
const Bar = ({ className }) => (
  <div className={`rounded bg-gray-200 dark:bg-gray-800 ${className}`} />
);

const PostSkeleton = () => (
  <li className="flex items-start gap-6 px-4 py-4 sm:px-5 animate-pulse">
    <div className="min-w-0 flex-1">
      {/* Most titles wrap to two lines on mobile and fit on one from sm up */}
      <div className="h-[44px] sm:h-[22px] flex flex-col justify-around sm:justify-center">
        <Bar className="h-4 w-full sm:w-3/4" />
        <Bar className="h-4 w-1/2 sm:hidden" />
      </div>

      {/* The excerpt shows two lines on mobile and one from sm up */}
      <div className="mt-1 h-[45px] sm:h-[22.5px] flex flex-col justify-around sm:justify-center">
        <Bar className="h-3.5 w-full opacity-70" />
        <Bar className="h-3.5 w-2/3 opacity-70 sm:hidden" />
      </div>

      <div className="mt-2 h-5 flex items-center">
        <Bar className="h-3 w-40 opacity-70" />
      </div>
    </div>

    <div className="hidden sm:flex mt-0.5 min-w-[3rem] h-5 items-center justify-end">
      <Bar className="h-3.5 w-8 opacity-70" />
    </div>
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
