const mysql = require('mysql2/promise');
const { DEFAULT_WEBSITES } = require('../config/constants');

// Cấu hình Database
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  // port: 3306 // Cổng mặc định
};

const DB_NAME = 'diid_tracker';

let pool;

async function initDB() {
  try {
    // 1. Kết nối không chọn DB để tạo Database nếu chưa có
    const connection = await mysql.createConnection(dbConfig);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await connection.end();

    // 2. Tạo Pool kết nối chính thức vào Database vừa tạo
    pool = mysql.createPool({
      ...dbConfig,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    console.log(`[MySQL] Đã kết nối thành công tới database '${DB_NAME}'`);

    // 3. Tạo các bảng (Tables)
    await createTables();

  } catch (error) {
    console.error('[MySQL] Lỗi khởi tạo Database:', error);
  }
}

async function createTables() {
  // Bảng events
  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id INT AUTO_INCREMENT PRIMARY KEY,
      event_id VARCHAR(100) UNIQUE NOT NULL,
      session_id VARCHAR(100) NOT NULL,
      event_type VARCHAR(50) NOT NULL,
      url TEXT NOT NULL,
      domain VARCHAR(255) NOT NULL,
      title TEXT,
      content LONGTEXT,
      active_duration_ms INT DEFAULT 0,
      timestamp BIGINT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_events_session (session_id),
      INDEX idx_events_event_id (event_id)
    )
  `);

  // Bảng sessions
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      session_id VARCHAR(100) PRIMARY KEY,
      url TEXT NOT NULL,
      domain VARCHAR(255) NOT NULL,
      title TEXT,
      content LONGTEXT,
      ai_summary TEXT,
      ai_category VARCHAR(100),
      start_time BIGINT NOT NULL,
      end_time BIGINT,
      total_active_time_ms INT DEFAULT 0,
      total_inactive_time_ms INT DEFAULT 0,
      status VARCHAR(50) DEFAULT 'ACTIVE',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // Bảng website_configs
  await pool.query(`
    CREATE TABLE IF NOT EXISTS website_configs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      domain VARCHAR(255) UNIQUE NOT NULL,
      name VARCHAR(255) NOT NULL,
      title_selector VARCHAR(255),
      content_selector VARCHAR(255),
      is_enabled TINYINT(1) DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Seed default website configs
  for (const w of DEFAULT_WEBSITES) {
    await pool.query(`
      INSERT IGNORE INTO website_configs (domain, name, title_selector, content_selector)
      VALUES (?, ?, ?, ?)
    `, [w.domain, w.name, w.title_selector, w.content_selector]);
  }
}

// Khởi chạy kết nối ngay khi module được require
initDB();

// Xuất các phương thức để dùng trong Repository
module.exports = {
  query: async (...args) => {
    if (!pool) await initDB();
    return pool.query(...args);
  },
  execute: async (...args) => {
    if (!pool) await initDB();
    return pool.execute(...args);
  }
};
