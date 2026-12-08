import { Link } from 'react-router-dom';
import { Plus, FileText } from 'lucide-react';
import { PostItem } from './PostItem';

export const PostsList = ({ posts, onDeleteClick, prefetchPost }) => {
  if (!posts) {
    return (
      <div className="py-12 text-center text-blue-600 dark:text-blue-400" role="status">
        <span className="spinner h-6 w-6" aria-hidden="true" />
        <p className="mt-3 meta">Loading posts...</p>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <section className="card px-6 py-14 text-center" aria-labelledby="empty-state">
        <FileText className="mx-auto mb-3 w-8 h-8 text-gray-400 dark:text-gray-600" aria-hidden="true" />
        <h2 id="empty-state" className="font-semibold text-gray-900 dark:text-white">No posts yet</h2>
        <p className="mt-1 mb-5 meta">Ask a question or share something you learned.</p>
        <Link to="/new-post" className="btn btn-primary">
          <Plus size={16} aria-hidden="true" />
          Write your first post
        </Link>
      </section>
    );
  }

  return (
    <ul className="card divide-y divide-gray-200 dark:divide-gray-800">
      {posts.map((post) => (
        <li key={post.id}>
          <PostItem post={post} onDeleteClick={onDeleteClick} prefetchPost={prefetchPost} />
        </li>
      ))}
    </ul>
  );
};
