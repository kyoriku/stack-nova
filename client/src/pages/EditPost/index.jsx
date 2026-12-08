import { useParams } from 'react-router-dom';
import { usePostData } from './hooks/usePostData';
import { useUpdatePost } from './hooks/useUpdatePost';
import { EditPostForm } from './components/EditPostForm';
import LoadingSpinner from '../../components/LoadingSpinner';
import { SEO } from '../../components/SEO';

const EditPost = () => {
  const { slug } = useParams();
  const { post, isLoading, error: fetchError } = usePostData(slug);
  const { error: updateError, isUpdating, updatePost } = useUpdatePost(slug);

  const error = fetchError || updateError;

  if (isLoading) {
    return (
      <>
        <SEO
          title="Edit post"
          description="Update your content on StackNova."
          canonicalPath={`/edit-post/${slug}`}
          noIndex={true}
        />
        <LoadingSpinner text="Loading post..." />
      </>
    );
  }

  return (
    <>
      <SEO
        title={post ? `Edit: ${post.title}` : "Edit post"}
        description="Update your content on StackNova."
        canonicalPath={`/edit-post/${slug}`}
        noIndex={true}
      />

      <section className="max-w-4xl mx-auto pb-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-1">
            Edit post
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Update your content
          </p>
        </div>

        <EditPostForm
          post={post}
          onSubmit={updatePost}
          isSubmitting={isUpdating}
          error={error}
        />
      </section>
    </>
  );
};

export default EditPost;