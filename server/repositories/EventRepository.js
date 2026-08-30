const db = require('../database/db');

class EventRepository {
  async insert(evt) {
    const query = `
      INSERT INTO events (event_id, session_id, event_type, url, domain, title, content, active_duration_ms, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      evt.event_id,
      evt.session_id,
      evt.event_type,
      evt.url,
      evt.domain,
      evt.title || '',
      evt.content || '',
      evt.active_duration_ms || 0,
      evt.timestamp || Date.now()
    ];

    const [result] = await db.execute(query, params);
    return { id: result.insertId, ...evt };
  }

  async findBySessionId(sessionId) {
    const [rows] = await db.execute(`SELECT * FROM events WHERE session_id = ? ORDER BY timestamp ASC`, [sessionId]);
    return rows;
  }
}

module.exports = new EventRepository();
