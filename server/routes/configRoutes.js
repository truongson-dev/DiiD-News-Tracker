const express = require('express');
const router = express.Router();
const configController = require('../controllers/ConfigController');

router.get('/config/websites', (req, res) => configController.getConfigs(req, res));
router.post('/config/websites', (req, res) => configController.saveConfig(req, res));
router.post('/config/websites/restore-defaults', (req, res) => configController.restoreDefaults(req, res));
router.delete('/config/websites/:id', (req, res) => configController.deleteConfig(req, res));

module.exports = router;
