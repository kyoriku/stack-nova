import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import NotFound from '../NotFound';
import { usePost } from './hooks/usePost';
import { useComments } from './hooks/useComments';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { PostContent } from './components/PostContent';
import { CommentForm } from './components/CommentForm';
import { CommentsList } from './components/CommentsList';
import { SEO } from '../../components/SEO';
import { useQueryClient } from '@tanstack/react-query';

const PostDetails = () => {
  const { slug } = useParams();
  const queryClient = useQueryClient();
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  const { data: post, isLoading, error, isError } = usePost(slug);
  const {
    editingCommentId,
    setEditingCommentId,
    deleteModalOpen,
    setDeleteModalOpen,
    commentToDelete,
    addCommentMutation,
    editCommentMutation,
    deleteCommentMutation,
    handleEditClick,
    handleDeleteClick
  } = useComments(slug);

  // Effect to handle body scroll lock when modal is open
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

  useEffect(() => {
    const isFromEdit = location.state?.fromEdit;
    if (isFromEdit) {
      queryClient.invalidateQueries({ queryKey: ['post', slug] });
    }
  }, [slug, location.state, queryClient]);

  // Deep links like /post/slug#comment-<id> (from profile pages). Comments
  // arrive with the post, after the browser's own hash scroll would have run,
  // so scroll once the post is loaded. Handled once per navigation so
  // refetches after commenting don't jump the page again.
  const [highlightedCommentId, setHighlightedCommentId] = useState(null);
  const handledHashRef = useRef(null);

  useEffect(() => {
    const match = /^#comment-([\w-]+)$/.exec(location.hash);
    if (!post || !match) return;

    const navKey = `${location.key}${location.hash}`;
    if (handledHashRef.current === navKey) return;

    const commentId = match[1];
    if (!post.comments?.some((c) => String(c.id) === commentId)) {
      // Comment was deleted: land at the top of the post.
      handledHashRef.current = navKey;
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    const el = document.getElementById(`comment-${commentId}`);
    if (!el) return;
    handledHashRef.current = navKey;
    el.scrollIntoView({ block: 'start', behavior: 'instant' });
    setHighlightedCommentId(commentId);
  }, [post, location.hash, location.key]);

  useEffect(() => {
    if (highlightedCommentId === null) return;
    const timer = setTimeout(() => setHighlightedCommentId(null), 2500);
    return () => clearTimeout(timer);
  }, [highlightedCommentId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setCommentError(''); // Clear previous errors

    // Client-side validation
    if (commentText.trim().length < 2) {
      setCommentError('Comment must be at least 2 characters');
      return;
    }

    if (commentText.length > 7500) {
      setCommentError('Comment must be less than 7500 characters');
      return;
    }

    if (editingCommentId) {
      editCommentMutation.mutate({
        commentId: editingCommentId,
        updatedText: commentText
      }, {
        onSuccess: () => {
          setCommentText('');
          setCommentError('');
        },
        onError: (error) => {
          const message = error.response?.data?.errors?.[0]?.msg ||
            'Failed to update comment. Please try again.';
          setCommentError(message);
        }
      });
    } else {
      addCommentMutation.mutate({
        comment_text: commentText,
        post_id: post.id
      }, {
        onSuccess: () => {
          setCommentText('');
          setCommentError('');
        },
        onError: (error) => {
          const message = error.response?.data?.errors?.[0]?.msg ||
            'Failed to post comment. Please try again.';
          setCommentError(message);
        }
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setCommentText('');
    setCommentError('');
  };

  const handleCommentEdit = (comment) => {
    handleEditClick(comment);
    setCommentText(comment.comment_text);
    setCommentError('');
  };

  // Generate enhanced JSON-LD for the blog post
  const generateJsonLd = (post) => {
    if (!post) return null;

    return {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      "headline": post.title,
      "description": post.excerpt,
      "image": "https://stacknova.ca/screenshots/2-StackNova-Question.jpg",
      "datePublished": post.createdAt,
      "dateModified": post.updatedAt || post.createdAt,
      "author": {
        "@type": "Person",
        "name": post.user.username,
        "url": `https://stacknova.ca/user/${post.user.username}`,
      },
      "publisher": {
        "@type": "Organization",
        "name": "StackNova",
        "logo": {
          "@type": "ImageObject",
          "url": "https://stacknova.ca/favicon.svg"
        }
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": `https://stacknova.ca/post/${post.slug}`
      },
      "commentCount": post.comments?.length || 0,
      "comment": post.comments?.map(comment => ({
        "@type": "Comment",
        "text": comment.comment_text,
        "dateCreated": comment.createdAt,
        "author": {
          "@type": "Person",
          "name": comment.user.username
        }
      })) || []
    };
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading post..." />;
  }

  if (isError || !post) {
    return (
      <NotFound
        title="Post not found"
        message={`The post "${slug}" does not exist or could not be found.`}
        linkText="Browse all posts"
        linkTo="/"
      />
    );
  }

  return (
    <div className="max-w-[44rem] mx-auto pb-12">
      <SEO
        title={post.title}
        description={post.excerpt || `A question by ${post.user.username} on StackNova`}
        canonicalPath={`/post/${post.slug}`}
        type="article"
        image="https://stacknova.ca/screenshots/2-StackNova-Question.jpg"
        jsonLd={generateJsonLd(post)}
      />

      <ConfirmDialog
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={() => deleteCommentMutation.mutate(commentToDelete?.id)}
        isPending={deleteCommentMutation.isPending}
        title="Delete comment"
        message="This comment will be removed. It can't be undone."
      />

      <PostContent post={post} isOwner={!!user && post.user_id === user.id} />

      <CommentsList
        comments={post.comments}
        currentUserId={user?.id}
        onEditComment={handleCommentEdit}
        onDeleteComment={handleDeleteClick}
        isEditingComment={editingCommentId}
        highlightedId={highlightedCommentId}
      />

      {isAuthenticated ? (
        <CommentForm
          commentText={commentText}
          setCommentText={setCommentText}
          isEditing={!!editingCommentId}
          onSubmit={handleSubmit}
          onCancelEdit={handleCancelEdit}
          isSubmitting={addCommentMutation.isPending || editCommentMutation.isPending}
          error={commentError}
        />
      ) : (
        <div className="card mt-10 px-5 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-700 dark:text-gray-300">Log in to join the discussion.</p>
          <div className="flex gap-2">
            <Link to="/login" state={{ from: location.pathname }} className="btn btn-secondary">
              Log in
            </Link>
            <Link to="/signup" state={{ from: location.pathname }} className="btn btn-primary">
              Sign up
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostDetails;