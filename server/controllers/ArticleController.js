const sessionRepository = require('../repositories/SessionRepository');

class ArticleController {
  async getArticles(req, res) {
    try {
      const data = await sessionRepository.findAggregatedArticles();
      return res.json({ data, count: data.length });
    } catch (err) {
      return res.status(500).json({ error: 'Lỗi lấy danh sách bài báo: ' + err.message });
    }
  }
}

module.exports = new ArticleController();
