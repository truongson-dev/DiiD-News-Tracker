const sessionRepository = require('../repositories/SessionRepository');
const eventRepository = require('../repositories/EventRepository');

class SessionController {
  async getSessions(req, res) {
    try {
      const { domain, limit, offset } = req.query;
      const data = await sessionRepository.findAll({ domain, limit, offset });
      return res.json({ data, total: data.length });
    } catch (err) {
      return res.status(500).json({ error: 'Lỗi lấy danh sách session: ' + err.message });
    }
  }

  async getSessionDetail(req, res) {
    try {
      const { sessionId } = req.params;
      const session = await sessionRepository.findById(sessionId);
      if (!session) {
        return res.status(404).json({ error: 'Không tìm thấy session.' });
      }
      const timeline = await eventRepository.findBySessionId(sessionId);
      return res.json({ session, timeline });
    } catch (err) {
      return res.status(500).json({ error: 'Lỗi lấy chi tiết session: ' + err.message });
    }
  }
}

module.exports = new SessionController();
