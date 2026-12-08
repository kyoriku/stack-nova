import { useState, useEffect, useRef } from 'react';
import { PostItem } from '../../../pages/Posts/components/PostItem';
import { Pagination } from '../../../pages/Posts/components/Pagination';

export const UserPosts = ({ posts, prefetchPost }) => {
  const ITEMS_PER_PAGE = 5;
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('newest');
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

  const sortedPosts = [...posts].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    return 0;
  });

  const paginatedPosts = sortedPosts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  if (!posts?.length) {
    return (
      <section className="mb-10">
        <h2 className="section-title mb-3">Posts</h2>
        <p className="card px-5 py-8 text-center meta">No posts yet.</p>
      </section>
    );
  }

  return (
    <section className="mb-10">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 ref={headerRef} className="section-title scroll-mt-20">Posts</h2>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="input w-auto py-1.5 text-sm cursor-pointer"
          aria-label="Sort posts"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>

      <ul className="card divide-y divide-gray-200 dark:divide-gray-800 overflow-hidden">
        {paginatedPosts.map((post) => (
          <li key={post.id}>
            <PostItem post={post} prefetchPost={prefetchPost} />
          </li>
        ))}
      </ul>

      {posts.length > ITEMS_PER_PAGE && (
        <Pagination
          currentPage={currentPage}
          totalPages={Math.ceil(posts.length / ITEMS_PER_PAGE)}
          onPageChange={setCurrentPage}
        />
      )}
    </section>
  );
};
