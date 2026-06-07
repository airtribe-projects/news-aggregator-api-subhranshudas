const jwt = require('jsonwebtoken');
const messages = require('../utils/messages');

function authenticate(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: messages.UNAUTHORIZED });
    }

    const token = header.split(' ')[1];
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (err) {
        if (err instanceof jwt.TokenExpiredError) return res.status(401).json({ error: messages.TOKEN_EXPIRED });
        if (err instanceof jwt.JsonWebTokenError) return res.status(401).json({ error: messages.TOKEN_INVALID });
        res.status(500).json({ error: messages.INTERNAL_ERROR });
    }
}

module.exports = authenticate;
