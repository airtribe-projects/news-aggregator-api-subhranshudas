const crypto = require('crypto');

/**
 * Generate a stable, URL-safe article ID derived from the article URL.
 * Using SHA1 hash for fixed length (40 chars) — suitable for route params like POST /news/:id/read.
 * @param {string} url - The article's canonical URL
 * @returns {string} - e.g. "gnews_3a7f2c..."
 */
function createArticleId(url) {
    const hash = crypto.createHash('sha1').update(url).digest('hex');
    return `${process.env.NEWS_PROVIDER}_${hash}`;
}

module.exports = { createArticleId };
