import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import { MarkdownPreview } from '../../../components/MarkdownEditor';
import { usePrefetchUserProfile } from '../hooks/usePrefetchUserProfile';
import { ResponsiveDate } from '../../../components/ResponsiveDate';

export const PostContent = ({ post }) => {
  const prefetchUserProfile = usePrefetchUserProfile();

  return (
    <>
      <h1 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
        {post.title}
      </h1>

      <div className="relative bg-gradient-to-br from-white to-gray-50/50 
                    dark:from-gray-800 dark:to-gray-800/50
                    rounded-2xl p-4 sm:p-6 mb-8 
                    border border-gray-200/60 dark:border-gray-700/60
                    shadow-sm shadow-gray-900/5 dark:shadow-black/20
                    overflow-hidden">

        <div className="relative z-10">
          <div className="text-gray-900 dark:text-gray-100 mb-4">
            <MarkdownPreview content={post.content} showLineNumbers={false} />
          </div>

          <hr className='mb-4 border-gray-200/60 dark:border-gray-700/60' />

          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-2 
                          px-2.5 py-1 rounded-full
                          bg-gray-100 dark:bg-gray-700/50
                          transition-colors duration-300">
              <User className="w-3 h-3 text-gray-500 dark:text-gray-400" />
              <Link
                to={`/user/${post.user.username}`}
                className="font-semibold text-gray-700 dark:text-gray-200 text-sm
                         hover:text-blue-600 dark:hover:text-blue-400
                         transition-colors duration-200"
                onMouseEnter={() => prefetchUserProfile(post.user.username)}
              >
                {post.user.username}
              </Link>
            </div>

            <ResponsiveDate
              date={post.createdAt}
              className="text-gray-500 dark:text-gray-400 font-medium text-sm"
            />
          </div>
        </div>

      </div>
    </>
  );
};