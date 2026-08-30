const eventService = require('../services/EventService');

class EventController {
  async handleEvents(req, res) {
    try {
      const eventsList = Array.isArray(req.body) ? req.body : [req.body];
      if (eventsList.length === 0) {
        return res.status(400).json({ error: 'Danh sách event rỗng.' });
      }

      const result = await eventService.processEvents(eventsList);
      return res.status(201).json({
        message: 'Xử lý dữ liệu event thành công.',
        ...result
      });
    } catch (err) {
      return res.status(500).json({ error: 'Lỗi server: ' + err.message });
    }
  }
}

module.exports = new EventController();
