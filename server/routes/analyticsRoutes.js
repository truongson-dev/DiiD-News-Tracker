const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/AnalyticsController');

router.get('/analytics/preferences', (req, res) => analyticsController.getPreferences(req, res));
router.get('/analytics/behavior', (req, res) => analyticsController.getBehaviorProfile(req, res));

module.exports = router;
