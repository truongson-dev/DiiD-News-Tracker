const express = require('express');
const router = express.Router();
const articleController = require('../controllers/ArticleController');

router.get('/articles', (req, res) => articleController.getArticles(req, res));

module.exports = router;
