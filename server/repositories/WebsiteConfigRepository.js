const db = require('../database/db');

class WebsiteConfigRepository {
  async findAllEnabled() {
    const [rows] = await db.execute(`SELECT * FROM website_configs WHERE is_enabled = 1 ORDER BY id DESC`);
    return rows;
  }

  async findById(id) {
    const [rows] = await db.execute(`SELECT * FROM website_configs WHERE id = ?`, [id]);
    return rows[0] || null;
  }

  async upsert(config) {
    const query = `
      INSERT INTO website_configs (domain, name, title_selector, content_selector, is_enabled)
      VALUES (?, ?, ?, ?, 1)
      ON DUPLICATE KEY UPDATE
        name = VALUES(name),
        title_selector = VALUES(title_selector),
        content_selector = VALUES(content_selector),
        is_enabled = 1
    `;
    const [result] = await db.execute(query, [config.domain, config.name, config.title_selector, config.content_selector]);
    return { id: result.insertId || config.id, ...config };
  }

  async delete(id) {
    const [result] = await db.execute(`DELETE FROM website_configs WHERE id = ?`, [id]);
    return { id, deleted: result.affectedRows > 0 };
  }
}

module.exports = new WebsiteConfigRepository();
