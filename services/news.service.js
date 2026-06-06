const newsCache = require('../store/news-cache');
const newsProvider = require('../providers');

async function getNews(email, preferences) {
    if (!preferences.length) return [];

    const cached = newsCache.get(email);
    if (cached) return cached;

    try {
        const results = await Promise.all(preferences.map(newsProvider.fetchArticles));
        const articles = results.flat();
        newsCache.set(email, articles);
        return articles;
    } catch {
        return newsCache.get(email) || [];
    }
}

async function searchNews(keyword) {
    try {
        return await newsProvider.fetchArticles(keyword);
    } catch {
        return [];
    }
}

module.exports = { getNews, searchNews };
