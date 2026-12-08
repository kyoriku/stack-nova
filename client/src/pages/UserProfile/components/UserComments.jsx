import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MarkdownPreview } from '../../../components/MarkdownEditor';
import { Pagination } from '../../../pages/Posts/components/Pagination';
import { ResponsiveDate } from '../../../components/ResponsiveDate';

export const UserComments = ({ comments, prefetchPost }) => {
  const ITEMS_PER_PAGE = 5;
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('newest');
  const [expandedComments, setExpandedComments] = useState(new Set());
  const headerRef = useRef(null);
  const prevPage = useRef(1);

  useEffect(() => {
    if (prevPage.current === currentPage) {
      prevPage.current = currentPage;
      return;
    }

    prevPage.current = currentPage;

    if (!headerRef.current) return;

    const NAV_HEIGHT = document.querySelector('nav')?.offsetHeight ?? 64;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const y = headerRef.current.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
        window.scrollTo({ top: y, behavior: 'instant' });
      })
    });
  }, [currentPage]);

  const toggleComment = (commentId) => {
    setExpandedComments((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
  };

  const sortedComments = [...comments].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    return 0;
  });

  const paginatedComments = sortedComments.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  if (!comments?.length) {
    return (
      <section>
        <h2 className="section-title mb-3">Comments</h2>
        <p className="card px-5 py-8 text-center meta">No comments yet.</p>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 ref={headerRef} className="section-title scroll-mt-20">Comments</h2>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="input w-auto py-1.5 text-sm cursor-pointer"
          aria-label="Sort comments"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>

      <ul className="card divide-y divide-gray-200 dark:divide-gray-800">
        {paginatedComments.map((comment) => {
          const expanded = expandedComments.has(comment.id);
          const truncated = comment.comment_text.length > comment.excerpt.length;

          return (
            <li key={comment.id} className="px-4 py-4 sm:px-5">
              <div className="flex flex-wrap items-center gap-x-2 meta mb-2">
                <span>On</span>
                <Link
                  to={`/post/${comment.post.slug}`}
                  className="font-medium text-gray-900 hover:text-blue-600 dark:text-gray-100 dark:hover:text-blue-400"
                  onMouseEnter={() => prefetchPost(comment.post.slug)}
                  onFocus={() => prefetchPost(comment.post.slug)}
                >
                  {comment.post.title}
                </Link>
                <span aria-hidden="true">·</span>
                <ResponsiveDate date={comment.createdAt} />
              </div>

              <div className="leading-7 text-gray-800 dark:text-gray-200">
                {expanded
                  ? <MarkdownPreview content={comment.comment_text} showLineNumbers={false} />
                  : <p className="text-gray-600 dark:text-gray-400">{comment.excerpt}</p>}
              </div>

              {truncated && (
                <button
                  onClick={() => toggleComment(comment.id)}
                  aria-expanded={expanded}
                  className="link mt-1 text-sm font-medium cursor-pointer"
                >
                  {expanded ? 'Show less' : 'Read more'}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {comments.length > ITEMS_PER_PAGE && (
        <Pagination
          currentPage={currentPage}
          totalPages={Math.ceil(comments.length / ITEMS_PER_PAGE)}
          onPageChange={setCurrentPage}
        />
      )}
    </section>
  );
};
