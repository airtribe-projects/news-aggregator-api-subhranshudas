/**
 * GNews provider — fetches articles from the GNews search API.
 * API docs: https://gnews.io/docs/v4
 */

const { v4: uuidv4 } = require('uuid');

/**
 * Map a raw GNews article to our internal Article shape.
 * @param {Object} article
 * @returns {Object}
 */
function mapArticle(article) {
    return {
        id: `${process.env.NEWS_PROVIDER}_${uuidv4()}`,
        title: article.title,
        description: article.description,
        url: article.url,
        image: article.image,
        publishedAt: article.publishedAt,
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
async function fetchArticles(preference) {
    const url = `${process.env.NEWS_API_URL}?q=${encodeURIComponent(preference)}&lang=en&token=${process.env.NEWS_API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) {
        if (res.status === 429) {
            console.warn(`[GNews] Rate limit hit (429) for preference: "${preference}"`);
        } else if (res.status === 403) {
            console.warn(`[GNews] Invalid API key (403) for preference: "${preference}"`);
        } else {
            console.warn(`[GNews] Unexpected response ${res.status} for preference: "${preference}"`);
        }
        return [];
    }
    const data = await res.json();
    return (data.articles || []).map(mapArticle);
}

module.exports = { fetchArticles };
