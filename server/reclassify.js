const db = require('./database/db');
const AIService = require('./services/AIService');

async function run() {
  const [sessions] = await db.query('SELECT session_id, url, title, content FROM sessions');
  
  for (const s of sessions) {
    const newCategory = AIService.classify(s.url, s.title, s.content);
    await db.query('UPDATE sessions SET ai_category = ? WHERE session_id = ?', [newCategory, s.session_id]);
  }
  
  const [rows] = await db.query('SELECT ai_category, COUNT(*) as cnt FROM sessions GROUP BY ai_category ORDER BY cnt DESC');
  console.log('Re-classified everything dynamically. Distribution:');
  console.log(rows);
  process.exit(0);
}
run();
