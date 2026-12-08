import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { usePrefetchPost } from '../Posts/hooks/usePrefetchPost';
import { useDashboardPosts } from './hooks/useDashboardPosts';
import { useDeletePost } from './hooks/useDeletePost';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Header } from './components/Header';
import { PostsList } from './components/PostsList';
import { Pagination } from '../Posts/components/Pagination';
import { SEO } from '../../components/SEO';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';

const ITEMS_PER_PAGE = 10;

const Dashboard = () => {
  const { user } = useAuth();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const prefetchPost = usePrefetchPost();
  const queryClient = useQueryClient();

  const prefetchedData = queryClient.getQueryData(['userPosts', user?.id]);

  const { data: posts, error, refetch } = useDashboardPosts(user?.id, {
    suspense: !prefetchedData
  });

  const { deletePostMutation } = useDeletePost({
    userId: user?.id,
    onSuccess: () => {
      const newTotalItems = posts.length - 1;
      const newTotalPages = Math.ceil(newTotalItems / ITEMS_PER_PAGE);

      if (currentPage > newTotalPages && newTotalPages > 0) {
        setCurrentPage(newTotalPages);
      } else if (newTotalPages === 0) {
        setCurrentPage(1);
      }

      refetch();
      setDeleteModalOpen(false);
      setPostToDelete(null);
    }
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [user?.id]);

  useEffect(() => {
    if (deleteModalOpen) {
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      window.scrollTo(0, parseInt(scrollY || '0', 10) * -1);
    }
  }, [deleteModalOpen]);

  const handleDeleteClick = (post) => {
    setPostToDelete(post);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (postToDelete) {
      deletePostMutation.mutate(postToDelete.slug);
    }
  };

  const totalPages = posts ? Math.ceil(posts.length / ITEMS_PER_PAGE) : 0;
  const paginatedPosts = posts ? posts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  ) : null;

  if (error) {
    return (
      <div className="max-w-3xl mx-auto">
        <div role="alert" className="alert-error flex items-start gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Couldn&apos;t load your posts</p>
            <p className="mt-0.5">{error.message}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <SEO
        title="Dashboard"
        description="Manage your posts and activity on StackNova."
        canonicalPath="/dashboard"
        noIndex={true}
      />

      <div className="max-w-3xl mx-auto pb-12" id="dashboard-content">
        <ConfirmDialog
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={handleConfirmDelete}
          isPending={deletePostMutation.isPending}
          title="Delete post"
          message="This deletes the post and its comments. It can't be undone."
        />

        <Header />

        <PostsList
          posts={paginatedPosts}
          onDeleteClick={handleDeleteClick}
          prefetchPost={prefetchPost}
        />

        {posts && posts.length > ITEMS_PER_PAGE && (
          <nav aria-label="Pagination">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </nav>
        )}
      </div>
    </>
  );
};

export default Dashboard;