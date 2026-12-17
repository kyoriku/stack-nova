const crypto = require('crypto');

// Binds the OAuth state to the browser that started sign-in, so a callback URL
// started in someone else's browser can't log you into their account (login CSRF).
// The session cookie can't hold the nonce: it's SameSite=Strict, so the browser
// drops it on the redirect back from Google. This cookie is Lax and lives 10 minutes.

const COOKIE_NAME = 'oauth_state';
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  // The auth routes are mounted at both /auth and /api/auth, and the client starts
  // sign-in under /api, so a narrower path would never reach the callback
  path: '/',
};
const MAX_AGE_MS = 10 * 60 * 1000;
const DEFAULT_RETURN_PATH = '/dashboard';

// Only a same-site path: "@evil.com" or ".evil.com" appended to CLIENT_URL would
// send the user to another host
const safeReturnPath = (value) =>
  typeof value === 'string' && value.startsWith('/') ? value : DEFAULT_RETURN_PATH;

const encode = (data) => Buffer.from(JSON.stringify(data)).toString('base64url');

const decode = (value) => {
  try {
    return JSON.parse(Buffer.from(String(value), 'base64').toString('utf8'));
  } catch {
    return null;
  }
};

const readCookie = (req) => {
  const header = req.headers.cookie || '';
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name === COOKIE_NAME) return decodeURIComponent(rest.join('='));
  }
  return null;
};

const sameNonce = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
};

// Start of sign-in: the client's state only suggests where to return to
const createState = (res, clientState) => {
  const nonce = crypto.randomBytes(32).toString('hex');
  const returnPath = safeReturnPath(decode(clientState)?.returnPath);

  res.cookie(COOKIE_NAME, nonce, { ...COOKIE_OPTIONS, maxAge: MAX_AGE_MS });
  return encode({ nonce, returnPath });
};

// Callback: runs before the code exchange; the cookie is single-use
const verifyState = (req, res, next) => {
  const cookieNonce = readCookie(req);
  res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);

  const state = decode(req.query.state);
  if (!state || !sameNonce(state.nonce, cookieNonce)) {
    console.warn('OAuth state check failed');
    return res.redirect(`${process.env.CLIENT_URL}/login?error=oauth_failed`);
  }

  req.oauthReturnPath = safeReturnPath(state.returnPath);
  next();
};

module.exports = { createState, verifyState, safeReturnPath };
