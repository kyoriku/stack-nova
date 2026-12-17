const router = require('express').Router();
const passport = require('../config/passport');
const userController = require('../controllers/userController');
const { oauthLimiter } = require('../middleware/rateLimiter');
const { createState, verifyState } = require('../utils/oauthState');

// Google OAuth routes with rate limiting
router.get('/google',
  oauthLimiter,
  (req, res, next) => {
    passport.authenticate('google', {
      scope: ['profile', 'email'],
      state: createState(res, req.query.state)
    })(req, res, next);
  }
);

// Not rate limited: each sign-in would count twice, and verifyState only passes
// a callback that followed a (rate-limited) start in the same browser
router.get('/google/callback',
  verifyState,
  passport.authenticate('google', {
    failureRedirect: '/auth/failure',
    session: false
  }),
  userController.googleCallback
);

router.get('/failure', userController.oauthFailure);

module.exports = router;
