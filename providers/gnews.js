/**
 * GNews provider — fetches articles from the GNews search API.
 * API docs: https://gnews.io/docs/v4
 */

const { createArticleId } = require('../utils/article');
const AppError = require('../errors/app-error');

/**
 * Map a raw GNews article to our internal Article shape.
 * @param {Object} article
 * @returns {Object}
 */
function mapArticle(article) {
    return {
        id: createArticleId(article.url),
        title: article.title,
        description: article.description,
        url: article.url,
        image: article.image,
        publishedAt: new Date(article.publishedAt).toISOString(),
        source: {
            name: article.source?.name,
            url: article.source?.url,
        },
    };
}

/**
 * Fetch articles for a single preference keyword.
 * @param {string} preference
 * @returns {Promise<Array>}
 */
async function fetchArticles(preference, lang = 'en') {
    const url = `${process.env.NEWS_API_URL}?q=${encodeURIComponent(preference)}&lang=${lang}&token=${process.env.NEWS_API_KEY}`;
    try {
        const res = await fetch(url);
        if (!res.ok) {
            if (res.status === 429) throw new AppError(`[GNews] Rate limit hit for preference: "${preference}"`, 429);
            if (res.status === 403) throw new AppError(`[GNews] Invalid API key for preference: "${preference}"`, 403);
            throw new AppError(`[GNews] Unexpected response ${res.status} for preference: "${preference}"`, res.status);
        }
        const data = await res.json();
        return (data.articles || []).map(mapArticle);
    } catch (err) {
        if (err instanceof AppError) throw err;
        throw new AppError(`[GNews] Request failed for preference: "${preference}": ${err.message}`, 503);
    }
}

module.exports = { fetchArticles };
