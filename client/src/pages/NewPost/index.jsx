import { PostForm } from '../../components/PostForm';
import { useCreatePost } from './hooks/useCreatePost';
import { useAuth } from '../../context/AuthContext';
import { draftKey } from '../../utils/postDraft';
import { SEO } from '../../components/SEO';

const NewPost = () => {
  const { error, isCreating, createPost } = useCreatePost();
  const { user } = useAuth();

  return (
    <>
      <SEO
        title="New post"
        description="Share your programming knowledge and questions with the StackNova community."
        canonicalPath="/new-post"
        noIndex={true}
      />

      <section className="max-w-3xl mx-auto pb-12">
        <header className="mb-6">
          <h1 className="page-title">New post</h1>
          <p className="page-subtitle">Ask a question or share something you learned.</p>
        </header>

        <PostForm
          onSubmit={createPost}
          isSubmitting={isCreating}
          error={error}
          submitText="Publish"
          cancelTo="/dashboard"
          draftKey={draftKey(user?.id)}
        />
      </section>
    </>
  );
};

export default NewPost;
