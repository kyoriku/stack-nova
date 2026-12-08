import { NewPostForm } from './components/NewPostForm';
import { useCreatePost } from './hooks/useCreatePost';
import { SEO } from '../../components/SEO';
import { POST_LIMITS } from './constants';

const NewPost = () => {
  const { error, isCreating, createPost } = useCreatePost();

  return (
    <>
      <SEO
        title="New post"
        description="Share your programming knowledge and questions with the StackNova community."
        canonicalPath="/new-post"
        noIndex={true}
      />

      <section className="max-w-4xl mx-auto pb-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-1">
            New post
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Share your knowledge with the community
          </p>
        </div>

        <NewPostForm
          onSubmit={createPost}
          isSubmitting={isCreating}
          error={error}
          limits={POST_LIMITS}
        />
      </section>
    </>
  );
};

export default NewPost;