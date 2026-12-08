const fs = require('fs');
const path = require('path');
const { Post, User } = require('../models');

// Crawlers and link previews (Slack, X, Discord) don't run JavaScript, so the tags
// react-helmet sets never reach them. This puts the same tags into the HTML the
// server sends. data-react-helmet lets react-helmet replace them once the app loads.

const SITE_URL = 'https://stacknova.ca';
const SITE_NAME = 'StackNova';
const DEFAULT_DESCRIPTION = 'Share your technical insights and get answers from the developer community on StackNova';
const DEFAULT_IMAGE = `${SITE_URL}/screenshots/og-home.jpg`;
const POST_IMAGE = `${SITE_URL}/screenshots/og-post.jpg`;

// Static pages with their own titles
const PAGE_META = {
  '/privacy': {
    title: 'Privacy Policy',
    description: 'What data StackNova collects, how it is used, and how to have it deleted.',
  },
  '/terms': {
    title: 'Terms of Use',
    description: 'The rules for using StackNova, what you agree to when you post, and the limits of the service.',
  },
};

const INDEX_PATH = path.join(__dirname, '../../client/dist/index.html');
let indexHtml = null;

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

// Post content is stored HTML-escaped, so excerpts can hold entities like &lt;
const decodeEntities = (value) => String(value)
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/&amp;/g, '&');

const buildTags = ({ title, description, canonicalPath, type, image }) => {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const url = `${SITE_URL}${canonicalPath}`;
  const tag = (attr, key, content) =>
    `<meta ${attr}="${key}" content="${escapeHtml(content)}" data-react-helmet="true">`;

  return [
    `<title>${escapeHtml(fullTitle)}</title>`,
    tag('name', 'description', description),
    `<link rel="canonical" href="${escapeHtml(url)}" data-react-helmet="true">`,
    tag('property', 'og:title', fullTitle),
    tag('property', 'og:description', description),
    tag('property', 'og:url', url),
    tag('property', 'og:type', type),
    tag('property', 'og:site_name', SITE_NAME),
    tag('property', 'og:image', image),
    tag('name', 'twitter:card', 'summary_large_image'),
    tag('name', 'twitter:title', fullTitle),
    tag('name', 'twitter:description', description),
    tag('name', 'twitter:image', image),
  ].join('\n  ');
};

// Returns { status, html } for an SPA route
async function renderIndex(reqPath) {
  if (!indexHtml) {
    indexHtml = fs.readFileSync(INDEX_PATH, 'utf8');
  }

  let status = 200;
  let meta = {
    title: null,
    description: DEFAULT_DESCRIPTION,
    canonicalPath: reqPath === '/' ? '' : reqPath,
    type: 'website',
    image: DEFAULT_IMAGE,
  };

  const pageMeta = PAGE_META[reqPath.replace(/\/$/, '')];
  if (pageMeta) {
    meta = { ...meta, ...pageMeta, canonicalPath: reqPath.replace(/\/$/, '') };
  }

  const postMatch = reqPath.match(/^\/post\/([a-z0-9-]+)\/?$/);
  if (postMatch) {
    try {
      const post = await Post.findOne({
        where: { slug: postMatch[1] },
        attributes: ['title', 'excerpt', 'slug'],
        include: [{ model: User, attributes: ['username'] }],
      });

      if (post) {
        meta = {
          title: post.title,
          description: post.excerpt ? decodeEntities(post.excerpt) : `A post by ${post.user.username} on ${SITE_NAME}`,
          canonicalPath: `/post/${post.slug}`,
          type: 'article',
          image: POST_IMAGE,
        };
      } else {
        // Real 404 for crawlers; the app still renders its own not-found page
        status = 404;
        meta = { ...meta, title: 'Post not found' };
      }
    } catch (error) {
      // Fall back to the default tags rather than failing the page
      console.error('Meta lookup failed:', error);
    }
  }

  return { status, html: indexHtml.replace('</head>', `  ${buildTags(meta)}\n</head>`) };
}

module.exports = { renderIndex };
