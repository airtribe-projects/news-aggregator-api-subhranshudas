const userService = require('../services/user.service');
const users = require('../store/users');
const newsCache = require('../store/news-cache');
const AppError = require('../errors/app-error');
const messages = require('../utils/messages');

async function signup(req, res) {
    try {
        await userService.signup(req.body);
        res.status(200).json({ message: messages.SIGNUP_SUCCESS });
    } catch (err) {
        if (err instanceof AppError) return res.status(err.statusCode).json({ error: err.message });
        res.status(500).json({ error: messages.INTERNAL_ERROR });
    }
}

async function login(req, res) {
    try {
        const token = await userService.login(req.body);
        res.status(200).json({ token });
    } catch (err) {
        if (err instanceof AppError) return res.status(err.statusCode).json({ error: err.message });
        res.status(500).json({ error: messages.INTERNAL_ERROR });
    }
}

async function getPreferences(req, res) {
    try {
        const user = users.get(req.user.email);
        if (!user) return res.status(401).json({ error: messages.UNAUTHORIZED });
        res.status(200).json({ preferences: user.preferences });
    } catch (err) {
        if (err instanceof AppError) return res.status(err.statusCode).json({ error: err.message });
        res.status(500).json({ error: messages.INTERNAL_ERROR });
    }
}

async function updatePreferences(req, res) {
    try {
        const user = users.get(req.user.email);
        if (!user) return res.status(401).json({ error: messages.UNAUTHORIZED });
        users.update(req.user.email, { preferences: req.body.preferences });
        newsCache.invalidate(req.user.email);
        res.status(200).json({ message: messages.PREFERENCES_UPDATED });
    } catch (err) {
        if (err instanceof AppError) return res.status(err.statusCode).json({ error: err.message });
        res.status(500).json({ error: messages.INTERNAL_ERROR });
    }
}

module.exports = { signup, login, getPreferences, updatePreferences };
