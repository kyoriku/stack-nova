import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { SearchBar } from './components/SearchBar';
import { Pagination } from './components/Pagination';
import { PostsContainer } from './components/PostsContainer';
import { FeedControls } from './components/FeedControls';
import { usePosts } from './hooks/usePosts';
import { usePrefetchPost } from './hooks/usePrefetchPost';
import { SEO } from '../../components/SEO';

const ITEMS_PER_PAGE = 10;

const commentCountOf = (post) => post.comments?.length || post.commentCount || 0;

const Posts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [lastBrowsePage, setLastBrowsePage] = useState(1);
  const [localSearchTerm, setLocalSearchTerm] = useState('');

  // Get state from URL with basic validation
  const requestedPage = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const urlSearchTerm = searchParams.get('search') || '';
  const filter = searchParams.get('filter') === 'unanswered' ? 'unanswered' : 'all';
  const sort = searchParams.get('sort') === 'discussed' ? 'discussed' : 'newest';

  // Use local search term for instant results, URL term for initial load
  const { posts: searchedPosts, isLoading, error } = usePosts(localSearchTerm);
  const prefetchPost = usePrefetchPost();

  // Apply the unanswered filter and sort on top of search results
  const filteredPosts = useMemo(() => {
    const list = filter === 'unanswered'
      ? searchedPosts.filter((post) => commentCountOf(post) === 0)
      : [...searchedPosts];
    const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
    return list.sort(sort === 'discussed'
      ? (a, b) => commentCountOf(b) - commentCountOf(a) || byNewest(a, b)
      : byNewest);
  }, [searchedPosts, filter, sort]);

  // Calculate pagination and clamp page to valid range
  const totalPages = Math.ceil(filteredPosts.length / ITEMS_PER_PAGE);
  const currentPage = totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;

  // Helper function to build consistent URL params (search, filter, sort, then page)
  const buildURLParams = (searchTerm, page, overrides = {}) => {
    const nextFilter = overrides.filter ?? filter;
    const nextSort = overrides.sort ?? sort;
    const params = new URLSearchParams();
    if (searchTerm) {
      params.set('search', searchTerm);
    }
    if (nextFilter !== 'all') {
      params.set('filter', nextFilter);
    }
    if (nextSort !== 'newest') {
      params.set('sort', nextSort);
    }
    if (page && page !== 1) {
      params.set('page', page.toString());
    }
    return params;
  };

  // Initialize local search term from URL
  useEffect(() => {
    setLocalSearchTerm(urlSearchTerm);
  }, [urlSearchTerm]);

  // Redirect to valid page if URL page is out of bounds
  useEffect(() => {
    if (!isLoading && totalPages > 0 && requestedPage !== currentPage) {
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev);
        if (currentPage === 1) params.delete('page');
        else params.set('page', currentPage.toString());
        return params;
      }, { replace: true });
    }
  }, [isLoading, totalPages, requestedPage, currentPage, setSearchParams]);

  // Track last browse page when not searching
  useEffect(() => {
    if (!localSearchTerm) {
      setLastBrowsePage(currentPage);
    }
  }, [currentPage, localSearchTerm]);

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [currentPage]);

  // Handle page changes
  const handlePageChange = (page) => {
    const params = buildURLParams(localSearchTerm, page);
    setSearchParams(params);
  };

  // Debounced URL update so typing doesn't push a history entry per keystroke
  const urlTimerRef = useRef(null);
  useEffect(() => () => clearTimeout(urlTimerRef.current), []);

  const debouncedUpdateURL = (term) => {
    clearTimeout(urlTimerRef.current);
    urlTimerRef.current = setTimeout(() => {
      const params = term.trim()
        ? buildURLParams(term.trim(), 1)
        : buildURLParams('', lastBrowsePage);
      setSearchParams(params);
    }, 500);
  };

  // Handle search changes with instant results and debounced URL
  const handleSearchChange = (term) => {
    setLocalSearchTerm(term);
    debouncedUpdateURL(term);
  };

  // Filter and sort changes go back to page 1
  const handleFilterChange = (nextFilter) => {
    clearTimeout(urlTimerRef.current);
    setSearchParams(buildURLParams(localSearchTerm.trim(), 1, { filter: nextFilter }));
  };

  const handleSortChange = (nextSort) => {
    clearTimeout(urlTimerRef.current);
    setSearchParams(buildURLParams(localSearchTerm.trim(), 1, { sort: nextSort }));
  };

  // Handle clearing search
  const handleClearSearch = () => {
    clearTimeout(urlTimerRef.current);
    setLocalSearchTerm('');
    const params = buildURLParams('', lastBrowsePage);
    setSearchParams(params);
  };

  // Calculate pagination display
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedPosts = filteredPosts.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Generate JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "headline": "StackNova",
    "description": "Discover and engage with the latest programming insights, technical solutions, and developer discussions on StackNova. Share your knowledge and connect with a community of passionate developers.",
    "url": "https://stacknova.ca",
    "mainEntity": {
      "@type": "ItemList",
      "itemListElement": paginatedPosts.map((post, index) => ({
        "@type": "ListItem",
        "position": startIndex + index + 1,
        "item": {
          "@type": "BlogPosting",
          "headline": post.title,
          "description": post.excerpt,
          "url": `https://stacknova.ca/post/${post.slug}`,
          "datePublished": post.createdAt,
          "author": {
            "@type": "Person",
            "name": post.user.username
          },
          "commentCount": post.comments?.length || post.commentCount || 0
        }
      }))
    }
  };

  return (
    <>
      <SEO
        title={localSearchTerm ? `${localSearchTerm} - Search results` : ""}
        description="Discover and engage with the latest programming insights, technical solutions, and developer discussions on StackNova. Share your knowledge and connect with a community of passionate developers."
        canonicalPath=""
        jsonLd={jsonLd}
      />

      <section className="max-w-3xl mx-auto pb-8">
        <header className="mb-6 space-y-4">
          <div className="flex items-end justify-between gap-4">
            {/* No "Results for ..." line under the title: the search box already shows the
                term, and a line that appears while typing pushes the page down */}
            <h1 className="page-title">
              {localSearchTerm
                ? "Search results"
                : filter === 'unanswered'
                  ? "Unanswered posts"
                  : sort === 'discussed' ? "Most discussed posts" : "Latest posts"}
            </h1>
            <Link to="/new-post" className="btn btn-primary flex-shrink-0">
              <Plus size={16} aria-hidden="true" />
              New post
            </Link>
          </div>

          <SearchBar
            searchTerm={localSearchTerm}
            setSearchTerm={handleSearchChange}
            onClear={handleClearSearch}
            lastBrowsePage={localSearchTerm ? lastBrowsePage : null}
          />

          {/* Shown while loading too (with a placeholder count), so the list
              doesn't get pushed down when the posts arrive */}
          {!error && (
            <FeedControls
              filter={filter}
              sort={sort}
              onFilterChange={handleFilterChange}
              onSortChange={handleSortChange}
              count={isLoading ? null : filteredPosts.length}
            />
          )}
        </header>

        <PostsContainer
          isLoading={isLoading}
          error={error}
          posts={paginatedPosts}
          prefetchPost={prefetchPost}
          emptyState={
            localSearchTerm
              ? {
                title: filter === 'unanswered' ? 'No unanswered posts match your search' : 'No posts match your search',
                hint: 'Try different keywords',
              }
              : filter === 'unanswered'
                ? { title: 'No unanswered posts', hint: 'Every post has at least one comment.' }
                : { title: 'No posts yet' }
          }
        />

        {totalPages > 1 && (
          <nav aria-label="Pagination">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </nav>
        )}
      </section>
    </>
  );
};

export default Posts;