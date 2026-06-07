const gnews = require('./gnews');

/**
 * News provider registry.
 * Switch providers via NEWS_PROVIDER env var (defaults to 'gnews').
 *
 * Each provider must implement:
 *   fetchArticles(preference: string) → Promise<Article[]>
 */
const providers = { gnews };

const active = process.env.NEWS_PROVIDER || 'gnews';

if (!providers[active]) {
    throw new Error(`Unknown news provider: "${active}". Available: ${Object.keys(providers).join(', ')}`);
}

module.exports = providers[active];
