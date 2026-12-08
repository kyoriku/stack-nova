import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, X } from 'lucide-react';
import MarkdownEditor from './MarkdownEditor';
import { POST_LIMITS } from '../pages/NewPost/constants';
import { readDraft, saveDraft, clearDraft } from '../utils/postDraft';

const Counter = ({ current, max, warnAt }) => {
  const remaining = max - current;
  const color = remaining < 0
    ? 'text-red-600 dark:text-red-400'
    : remaining < warnAt ? 'text-amber-600 dark:text-amber-400' : 'text-gray-500 dark:text-gray-400';

  return (
    <span className={`text-sm tabular-nums ${color}`}>
      {current} / {max}
      {remaining < 0 && ' (over limit)'}
    </span>
  );
};

/**
 * Shared create/edit post form. Pass draftKey to autosave a draft to
 * localStorage (used for new posts only).
 */
export const PostForm = ({
  initialTitle = '',
  initialContent = '',
  onSubmit,
  isSubmitting,
  error,
  submitText,
  cancelTo,
  draftKey,
}) => {
  const navigate = useNavigate();
  const [initialDraft] = useState(() => (draftKey ? readDraft(draftKey) : null));
  const [title, setTitle] = useState(initialDraft?.title ?? initialTitle);
  const [content, setContent] = useState(initialDraft?.content ?? initialContent);
  const [showRestored, setShowRestored] = useState(!!initialDraft);

  // Autosave shortly after typing stops; skip while a submit is in flight
  useEffect(() => {
    if (!draftKey || isSubmitting) return;
    const timer = setTimeout(() => saveDraft(draftKey, { title, content }), 400);
    return () => clearTimeout(timer);
  }, [title, content, draftKey, isSubmitting]);

  const discardDraft = () => {
    clearDraft(draftKey);
    setTitle(initialTitle);
    setContent(initialContent);
    setShowRestored(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title, content });
  };

  const overLimit = title.length > POST_LIMITS.TITLE_MAX || content.length > POST_LIMITS.CONTENT_MAX;

  return (
    <form onSubmit={handleSubmit} className="card p-5 sm:p-6 space-y-6">
      {showRestored && (
        <div role="status" className="alert-info flex items-center justify-between gap-3 py-2">
          <span>Draft restored.</span>
          <span className="flex items-center gap-1">
            <button type="button" onClick={discardDraft} className="font-semibold underline underline-offset-2 cursor-pointer px-1">
              Discard draft
            </button>
            <button
              type="button"
              onClick={() => setShowRestored(false)}
              className="p-1 rounded cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/50"
              aria-label="Dismiss draft notice"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </span>
        </div>
      )}

      {error && <div role="alert" className="alert-error">{error}</div>}

      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="title" className="label">Title</label>
          <Counter current={title.length} max={POST_LIMITS.TITLE_MAX} warnAt={20} />
        </div>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input py-2.5"
          placeholder="What's your question or topic?"
          disabled={isSubmitting}
          required
          aria-required="true"
        />
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="content" className="label">Content</label>
          <a
            href="/post/formatting-guide"
            target="_blank"
            rel="noopener noreferrer"
            className="link text-sm inline-flex items-center gap-1"
          >
            Formatting help
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
        <MarkdownEditor id="content" content={content} onChange={setContent} disabled={isSubmitting} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Counter current={content.length} max={POST_LIMITS.CONTENT_MAX} warnAt={500} />
        <div className="flex gap-2">
          <button type="button" onClick={() => navigate(cancelTo)} disabled={isSubmitting} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting || overLimit} className="btn btn-primary min-w-[120px]">
            {isSubmitting ? <span className="spinner" aria-label="Saving" /> : submitText}
          </button>
        </div>
      </div>
    </form>
  );
};
