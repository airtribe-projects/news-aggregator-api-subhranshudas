const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const users = require('../store/users');

const AppError = require('../errors/app-error');
const messages = require('../utils/messages');

async function signup({ name, email, password, preferences = [] }) {
    if (users.has(email)) throw new AppError(messages.EMAIL_TAKEN, 409);
    const hashedPassword = await bcrypt.hash(password, 10);
    users.set(email, { name, email, password: hashedPassword, preferences, readArticles: new Map(), favoriteArticles: new Map() });
}

async function login({ email, password }) {
    const user = users.get(email);
    if (!user) throw new AppError(messages.INVALID_CREDENTIALS, 401);

    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new AppError(messages.INVALID_CREDENTIALS, 401);

    const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRY });
    return token;
}

module.exports = { signup, login };
