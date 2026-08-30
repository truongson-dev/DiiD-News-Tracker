const express = require('express');
const router = express.Router();
const eventController = require('../controllers/EventController');
const sseService = require('../services/SSEService');

router.post('/events', (req, res) => eventController.handleEvents(req, res));

router.get('/events/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const clientId = sseService.addClient(res);
  req.on('close', () => sseService.removeClient(clientId));
});

module.exports = router;
