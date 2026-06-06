const newsService = require('../services/news.service');
const users = require('../store/users');
const AppError = require('../errors/app-error');
const messages = require('../utils/messages');

async function getNews(req, res) {
    try {
        const user = users.get(req.user.email);
        const news = await newsService.getNews(req.user.email, user.preferences);
        res.status(200).json({ news });
    } catch (err) {
        if (err instanceof AppError) return res.status(err.statusCode).json({ error: err.message });
        res.status(200).json({ news: [] });
    }
}

function markRead(req, res) {
    const user = users.get(req.user.email);
    const { article } = req.body;
    if (!user.readArticles.has(article.id)) {
        user.readArticles.set(article.id, article);
    }
    res.status(200).json({ message: messages.ARTICLE_MARKED_READ });
}

function markFavorite(req, res) {
    const user = users.get(req.user.email);
    const { article } = req.body;
    if (!user.favoriteArticles.has(article.id)) {
        user.favoriteArticles.set(article.id, article);
    }
    res.status(200).json({ message: messages.ARTICLE_MARKED_FAVORITE });
}

function getReadArticles(req, res) {
    const user = users.get(req.user.email);
    res.status(200).json({ articles: [...user.readArticles.values()] });
}

function getFavoriteArticles(req, res) {
    const user = users.get(req.user.email);
    res.status(200).json({ articles: [...user.favoriteArticles.values()] });
}

async function searchNews(req, res) {
    try {
        const { keyword } = req.params;
        const news = await newsService.searchNews(decodeURIComponent(keyword));
        res.status(200).json({ news });
    } catch (err) {
        if (err instanceof AppError) return res.status(err.statusCode).json({ error: err.message });
        res.status(200).json({ news: [] });
    }
}

module.exports = { getNews, markRead, markFavorite, getReadArticles, getFavoriteArticles, searchNews };
