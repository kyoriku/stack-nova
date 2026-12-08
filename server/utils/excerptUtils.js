const generateExcerpt = (content, maxLength = 100) => {
  if (!content) return '';

  // Split into paragraphs and take the first one
  const firstParagraph = content.split(/\n\n/)[0] || content;

  // Set inline code aside so the markdown cleanup below can't mangle it
  // (e.g. underscores in snake_case read as italics), then put its text back
  const codeSpans = [];

  // Remove all markdown formatting
  const cleanedText = firstParagraph
    .replace(/```[\s\S]*?(```|$)/g, '') // Remove fenced code, including a block cut off at the paragraph break
    .replace(/`([^`\n]+)`/g, (match, code) => `\u0000${codeSpans.push(code) - 1}\u0000`)
    .replace(/!\[.*?\]\(.*?\)/g, '') // Remove images
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove links but keep text
    .replace(/(\*{1,3})(?=\S)(.+?)(?<=\S)\1/g, '$2') // Remove * bold and italic
    .replace(/(^|\W)(_{1,3})(?=\S)(.+?)(?<=\S)\2(?=\W|$)/g, '$1$3') // Remove _ bold and italic, not snake_case
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/^>\s*/gm, '') // Remove blockquotes
    .replace(/^#{1,6}\s+/gm, '') // Remove heading marks
    .replace(/~~(.*?)~~/g, '$1') // Remove strikethrough
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '') // Remove list markers
    .replace(/\u0000(\d+)\u0000/g, (match, i) => codeSpans[i]) // Restore inline code text
    .replace(/\s+/g, ' ') // Clean up whitespace
    .trim();

  if (cleanedText.length <= maxLength) {
    return cleanedText;
  }

  // Cut at the last complete sentence or word
  const truncated = cleanedText.slice(0, maxLength);
  const lastPeriod = truncated.lastIndexOf('.');
  const lastSpace = truncated.lastIndexOf(' ');

  // A cut at the end of a sentence reads as complete, so it gets no ellipsis
  // (adding one gave "they are....")
  if (lastPeriod > maxLength * 0.5) {
    return truncated.slice(0, lastPeriod + 1).trim();
  }

  // Otherwise cut at the last word, dropping trailing punctuation before the ellipsis
  const cut = lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated;
  return cut.trim().replace(/[.,;:!?]+$/, '') + '...';
};

module.exports = { generateExcerpt };
