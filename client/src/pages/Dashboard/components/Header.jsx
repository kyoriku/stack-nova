import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';

export const Header = () => (
  <header className="mb-6 flex items-end justify-between gap-4">
    <div>
      <h1 className="page-title">Your posts</h1>
    </div>
    <Link to="/new-post" className="btn btn-primary flex-shrink-0">
      <Plus size={16} aria-hidden="true" />
      New post
    </Link>
  </header>
);
