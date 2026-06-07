const messages = require('../utils/messages');

const validate = (schema, target = 'body') => (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
        return res.status(400).json({
            message: messages.VALIDATION_FAILED,
            errors: result.error.flatten().fieldErrors,
        });
    }
    req[target] = result.data;
    next();
};

module.exports = validate;
