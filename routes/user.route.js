const router = require('express').Router();
const userController = require('../controllers/user.controller');
const authenticate = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { signupSchema, loginSchema, preferencesSchema } = require('../validators/user.validator');

router.post('/signup', validate(signupSchema), userController.signup);
router.post('/login', validate(loginSchema), userController.login);
router.get('/preferences', authenticate, userController.getPreferences);
router.put('/preferences', authenticate, validate(preferencesSchema), userController.updatePreferences);

module.exports = router;
