const websiteConfigRepository = require('../repositories/WebsiteConfigRepository');
const { DEFAULT_WEBSITES } = require('../config/constants');

class ConfigController {
  async getConfigs(req, res) {
    try {
      let data = await websiteConfigRepository.findAllEnabled();
      // Nếu DB trống, tự động nạp lại 4 cấu hình mặc định
      if (!data || data.length === 0) {
        for (const w of DEFAULT_WEBSITES) {
          await websiteConfigRepository.upsert(w);
        }
        data = await websiteConfigRepository.findAllEnabled();
      }
      return res.json({ data });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async saveConfig(req, res) {
    try {
      let { domain, name, title_selector, content_selector } = req.body;
      if (!domain || !name) {
        return res.status(400).json({ error: 'Vui lòng cung cấp domain và name.' });
      }

      domain = domain.toLowerCase().trim()
        .replace(/^https?:\/\//, '')
        .replace(/\/.*$/, '');

      const result = await websiteConfigRepository.upsert({ domain, name, title_selector, content_selector });
      return res.status(201).json({ message: 'Cập nhật cấu hình website thành công.', domain, result });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async deleteConfig(req, res) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ error: 'Vui lòng cung cấp ID cấu hình cần xóa.' });
      }

      const result = await websiteConfigRepository.delete(id);
      return res.json({ message: 'Xóa cấu hình website thành công.', result });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  async restoreDefaults(req, res) {
    try {
      for (const w of DEFAULT_WEBSITES) {
        await websiteConfigRepository.upsert(w);
      }
      const data = await websiteConfigRepository.findAllEnabled();
      return res.json({ message: 'Đã khôi phục đầy đủ cấu hình trang web mặc định thành công.', data });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
}

module.exports = new ConfigController();
