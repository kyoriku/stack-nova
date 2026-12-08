import { useParams } from 'react-router-dom';
import { usePostData } from './hooks/usePostData';
import { useUpdatePost } from './hooks/useUpdatePost';
import { PostForm } from '../../components/PostForm';
import LoadingSpinner from '../../components/LoadingSpinner';
import NotFound from '../NotFound';
import { SEO } from '../../components/SEO';

const EditPost = () => {
  const { slug } = useParams();
  const { post, isLoading } = usePostData(slug);
  const { error, isUpdating, updatePost } = useUpdatePost(slug);

  const seo = (
    <SEO
      title={post ? `Edit: ${post.title}` : "Edit post"}
      description="Update your content on StackNova."
      canonicalPath={`/edit-post/${slug}`}
      noIndex={true}
    />
  );

  if (isLoading) {
    return (
      <>
        {seo}
        <LoadingSpinner text="Loading post..." />
      </>
    );
  }

  if (!post) {
    return <NotFound title="Post not found" message="This post doesn't exist or was deleted." />;
  }

  return (
    <>
      {seo}
      <section className="max-w-3xl mx-auto pb-12">
        <header className="mb-6">
          <h1 className="page-title">Edit post</h1>
        </header>

        <PostForm
          key={post.id}
          initialTitle={post.title}
          initialContent={post.content}
          onSubmit={updatePost}
          isSubmitting={isUpdating}
          error={error}
          submitText="Save changes"
          cancelTo={`/post/${slug}`}
        />
      </section>
    </>
  );
};

export default EditPost;
