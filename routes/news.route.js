const router = require('express').Router();
const newsController = require('../controllers/news.controller');
const authenticate = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { markArticleSchema, articleParamsSchema, searchParamsSchema } = require('../validators/news.validator');

router.get('/', authenticate, newsController.getNews);
router.get('/read', authenticate, newsController.getReadArticles);
router.get('/favorites', authenticate, newsController.getFavoriteArticles);
router.get('/search/:keyword', authenticate, validate(searchParamsSchema, 'params'), newsController.searchNews);
router.post('/:id/read', authenticate, validate(articleParamsSchema, 'params'), validate(markArticleSchema), newsController.markRead);
router.post('/:id/favorite', authenticate, validate(articleParamsSchema, 'params'), validate(markArticleSchema), newsController.markFavorite);

module.exports = router;
