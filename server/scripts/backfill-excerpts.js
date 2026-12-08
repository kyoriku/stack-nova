// Recompute post and comment excerpts with the current generateExcerpt, then clear
// the caches that hold them. Safe to run more than once.
// Usage: npm run backfill:excerpts (uses .env.development unless NODE_ENV is set,
// or DATABASE_URL when it is present)
const { Post, Comment, User } = require('../models');
const sequelize = require('../config/connection');
const redisService = require('../config/redisCache');
const { generateExcerpt } = require('../utils/excerptUtils');

const backfill = async (Model, textField) => {
  const rows = await Model.findAll({ attributes: ['id', textField, 'excerpt'] });
  let changed = 0;

  for (const row of rows) {
    const excerpt = generateExcerpt(row[textField]);
    if (excerpt !== row.excerpt) {
      // silent keeps updated_at as is, so posts don't look edited and the sitemap's lastmod stays put
      await row.update({ excerpt }, { silent: true, hooks: false });
      changed++;
    }
  }

  return { total: rows.length, changed };
};

const run = async () => {
  try {
    const posts = await backfill(Post, 'content');
    const comments = await backfill(Comment, 'comment_text');
    console.log(`Posts: ${posts.changed} of ${posts.total} updated`);
    console.log(`Comments: ${comments.changed} of ${comments.total} updated`);

    // Give the Redis client a moment to connect before clearing
    await new Promise(resolve => setTimeout(resolve, 1000));
    if (redisService.isConnected()) {
      await redisService.clearAllPostsCache();
      const users = await User.findAll({ attributes: ['username'] });
      await Promise.all(users.map(user => redisService.clearUserProfileCache(user.username)));
      console.log('Cleared post, feed and profile caches');
    } else {
      console.log('Redis not connected: cached feed and profiles refresh within 24h');
    }
  } catch (error) {
    console.error('Backfill failed:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
    await redisService.disconnect();
    process.exit();
  }
};

run();
