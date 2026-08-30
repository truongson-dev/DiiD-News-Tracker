const db = require('../database/db');

class SessionRepository {
  async findById(sessionId) {
    const [rows] = await db.execute(`SELECT * FROM sessions WHERE session_id = ?`, [sessionId]);
    return rows[0] || null;
  }

  async create(sessionData) {
    const query = `
      INSERT INTO sessions (session_id, url, domain, title, content, ai_summary, ai_category, start_time, end_time, status, total_active_time_ms)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      sessionData.session_id,
      sessionData.url,
      sessionData.domain,
      sessionData.title,
      sessionData.content,
      sessionData.ai_summary,
      sessionData.ai_category,
      sessionData.start_time,
      sessionData.end_time,
      sessionData.status,
      sessionData.total_active_time_ms || 0
    ];

    await db.execute(query, params);
    return sessionData;
  }

  async update(sessionId, activeDurationMs, timestamp, eventType) {
    const row = await this.findById(sessionId);
    if (!row) throw new Error('Session not found');

    const newActiveTime = (row.total_active_time_ms || 0) + (activeDurationMs || 0);
    const newStatus = eventType === 'PAGE_LEAVE' ? 'COMPLETED' : row.status;

    const query = `
      UPDATE sessions
      SET total_active_time_ms = ?,
          end_time = ?,
          status = ?
      WHERE session_id = ?
    `;
    await db.execute(query, [newActiveTime, timestamp, newStatus, sessionId]);
    return { sessionId, newActiveTime, newStatus };
  }

  async findAll({ domain, limit = 50, offset = 0 } = {}) {
    let query = `SELECT * FROM sessions`;
    let params = [];

    if (domain) {
      query += ` WHERE domain LIKE ?`;
      params.push(`%${domain}%`);
    }

    query += ` ORDER BY start_time DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    // For LIMIT/OFFSET in mysql2, we often need to use query instead of execute, 
    // or cast params properly, but array values are safe enough here or we use string interpolation for limits
    // Execute supports numbers for LIMIT if passed correctly.
    const [rows] = await db.query(query, params);
    return rows;
  }

  async findAggregatedArticles() {
    const query = `
      SELECT 
        url,
        domain,
        title,
        content,
        ai_summary,
        ai_category,
        COUNT(session_id) as total_sessions,
        CAST(SUM(total_active_time_ms) AS SIGNED) as total_read_time_ms,
        MAX(updated_at) as last_read_at
      FROM sessions
      GROUP BY url, domain, title, content, ai_summary, ai_category
      ORDER BY last_read_at DESC
    `;
    const [rows] = await db.execute(query);
    return rows;
  }

  async getPreferences() {
    const query = `
      SELECT 
        ai_category,
        COUNT(session_id) as article_count,
        CAST(SUM(total_active_time_ms) AS SIGNED) as total_active_time_ms
      FROM sessions
      GROUP BY ai_category
      ORDER BY total_active_time_ms DESC
    `;
    const [rows] = await db.execute(query);

    const totalReadTimeMs = rows.reduce((sum, r) => sum + (Number(r.total_active_time_ms) || 0), 0);
    const preferences = rows.map(r => ({
      category: r.ai_category || 'Others',
      article_count: r.article_count,
      total_active_time_ms: Number(r.total_active_time_ms),
      percentage: totalReadTimeMs > 0 ? Math.round((Number(r.total_active_time_ms) / totalReadTimeMs) * 100) : 0
    }));

    return { total_read_time_ms: totalReadTimeMs, preferences };
  }

  async updateCategory(sessionId, category) {
    await db.execute(`UPDATE sessions SET ai_category = ? WHERE session_id = ?`, [category, sessionId]);
    return { sessionId, category };
  }
}

module.exports = new SessionRepository();
