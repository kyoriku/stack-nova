import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';

export const Header = () => (
  <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
    <div className="text-left w-full sm:w-auto">
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-1">
        Your posts
      </h1>
    </div>
    <Link
      to="/new-post"
      className="flex items-center gap-2 px-5 py-2.5 rounded-xl
               bg-gradient-to-r from-blue-500 to-purple-500
               dark:from-blue-600 dark:to-purple-600
               text-white font-semibold text-sm
               hover:shadow-lg hover:shadow-blue-500/30 dark:hover:shadow-blue-500/40
               w-full sm:w-auto justify-center
               transition-all duration-200"
      aria-label="Create a new post"
    >
      <PlusCircle size={18} aria-hidden="true" />
      New post
    </Link>
  </header>
);