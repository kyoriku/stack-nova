// New-post drafts live in localStorage, scoped per user so a shared browser
// never shows one account's draft to another.
export const draftKey = (userId) => `stacknova:new-post-draft:${userId ?? 'anon'}`;

export const readDraft = (key) => {
  try {
    const draft = JSON.parse(localStorage.getItem(key));
    if (draft && (draft.title || draft.content)) return draft;
  } catch {
    // Ignore unreadable drafts
  }
  return null;
};

export const saveDraft = (key, { title, content }) => {
  try {
    if (!title && !content) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify({ title, content }));
    }
  } catch {
    // Storage full or unavailable: drafts are best-effort
  }
};

export const clearDraft = (key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
};
