import MarkdownEditor from '../../../components/MarkdownEditor';

export const CommentForm = ({
  commentText,
  setCommentText,
  isEditing,
  onSubmit,
  onCancelEdit,
  isSubmitting,
  error
}) => {
  const maxLength = 7500;
  const remaining = maxLength - commentText.length;
  const isOverLimit = remaining < 0;

  return (
    <section className="mt-10 scroll-mt-20" id="comment-form-section">
      <h2 id="comment-form" className="section-title mb-3 scroll-mt-20">
        {isEditing ? 'Edit your comment' : 'Add a comment'}
      </h2>

      <form onSubmit={onSubmit}>
        <MarkdownEditor
          ariaLabelledBy="comment-form"
          content={commentText}
          onChange={setCommentText}
          rows={6}
          preview={true}
          showLineNumbers={false}
          placeholder="Write your comment. Markdown and code blocks work."
          disabled={isSubmitting}
          minHeight="170px"
        />

        {error && <div role="alert" className="alert-error mt-3">{error}</div>}

        <div className="mt-3 flex items-center justify-between gap-3">
          <p
            className={`text-sm ${isOverLimit ? 'text-red-600 dark:text-red-400' :
              remaining < 500 ? 'text-amber-600 dark:text-amber-400' : 'meta'}`}
            aria-label="Character count"
          >
            {commentText.length} / {maxLength}
            {isOverLimit && ' (over limit)'}
          </p>

          <div className="flex gap-2">
            {isEditing && (
              <button type="button" onClick={onCancelEdit} className="btn btn-secondary">
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary min-w-[130px]"
              disabled={isSubmitting || isOverLimit}
            >
              {isSubmitting
                ? <span className="spinner" aria-label="Saving" />
                : isEditing ? 'Save changes' : 'Post comment'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};
