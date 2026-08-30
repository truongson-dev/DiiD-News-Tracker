const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/SessionController');

router.get('/sessions', (req, res) => sessionController.getSessions(req, res));
router.get('/sessions/:sessionId', (req, res) => sessionController.getSessionDetail(req, res));

module.exports = router;
