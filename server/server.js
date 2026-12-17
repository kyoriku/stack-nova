const express = require('express');
const session = require('express-session');
const cors = require('cors');
const compression = require('compression');
const path = require('path');
require('dotenv').config({ path: `.env.${process.env.NODE_ENV || 'development'}` });
const routes = require('./routes');
const healthRoutes = require('./routes/healthRoutes');
const sequelize = require('./config/connection');
const createSessionConfig = require('./config/session');
const getHelmetConfig = require('./config/helmet');
const { apiLimiter, readLimiter } = require('./middleware/rateLimiter');
const { botHoneypot } = require('./middleware/botHoneypot');
const faviconHeaders = require('./middleware/favicon');
const { errorHandler } = require('./middleware/errorHandler');
const requestLogger = require('./middleware/requestLogger');
const { renderIndex } = require('./utils/renderIndex');

const app = express();
const PORT = process.env.PORT || 3001;
const isProd = process.env.NODE_ENV === 'production';

// Trust proxy in production
if (isProd) {
  app.set('trust proxy', 1);
}

// CORS configuration
const corsOptions = {
  origin: isProd ? process.env.CLIENT_URL : 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200
};

// Security headers
app.use(getHelmetConfig(isProd));

// Gzip responses before they leave the container. Railway bills egress, and the
// feed (every post with its comments, for client-side search) is ~3x smaller gzipped
app.use(compression());

// Core middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '50kb' }));
app.use(express.urlencoded({ extended: true, limit: '50kb' }));

// Request logging
app.use(requestLogger);

// Health checks (before session)
app.use('/', healthRoutes);

// Static files, before session and rate limiting: assets don't need a session
// lookup and shouldn't count against a visitor's request limit
if (isProd) {
  const distPath = path.join(__dirname, '../client/dist');
  app.use(faviconHeaders);
  // Vite puts a content hash in every file name under /assets, so browsers can keep
  // them for good. A missing one is a real 404, not the SPA's HTML.
  app.use('/assets', express.static(path.join(distPath, 'assets'), {
    immutable: true,
    maxAge: '1y',
    fallthrough: false
  }));
  // index: false so '/' goes through the catch-all and gets its meta tags
  app.use(express.static(distPath, { index: false }));
}

// Initialize session (async)
createSessionConfig(isProd).then((sessionConfig) => {
  app.use(session(sessionConfig));

  // Bot honeypot
  app.use(botHoneypot);

  // Rate limiting
  app.use(apiLimiter);
  app.use(readLimiter);

  // Dev utilities
  if (!isProd) {
    app.use('/api/dev', require('./routes/devRoutes'));
  }

  // API routes
  app.use(routes);

  // SPA catch-all
  app.get('*', async (req, res, next) => {
    if (isProd) {
      try {
        const { status, html } = await renderIndex(req.path);
        res.status(status).type('html').send(html);
      } catch (error) {
        next(error);
      }
    } else {
      res.status(404).json({ error: 'Not Found' });
    }
  });

  // Error handling
  app.use(errorHandler);

  // Start server
  sequelize.sync({ force: false }).then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} (${isProd ? 'production' : 'development'})`);
      console.log(`Health: http://localhost:${PORT}/health`);
      if (isProd) {
        console.log(`Frontend: ${path.join(__dirname, '../client/dist')}`);
      }
    });
  });
}).catch((err) => {
  console.error('Failed to initialize session:', err);
  process.exit(1);
});