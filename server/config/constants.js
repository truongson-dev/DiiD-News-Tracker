module.exports = {
  PORT: process.env.PORT || 3000,
  IDLE_TIMEOUT_MS: 30000,
  SESSION_TIMEOUT_MS: 60000,
  DEFAULT_WEBSITES: [
    {
      domain: 'vnexpress.net',
      name: 'VnExpress',
      title_selector: 'h1.title-detail, h1.title-news',
      content_selector: 'article.fck_detail'
    },
    {
      domain: 'dantri.com.vn',
      name: 'Dân Trí',
      title_selector: 'h1.title-page, h1.dt-news__title',
      content_selector: 'article.singular-container, div.dt-news__content'
    },
    {
      domain: 'tuoitre.vn',
      name: 'Tuổi Trẻ',
      title_selector: 'h1.detail-title, h1.article-title',
      content_selector: 'div.detail-content, div#main-detail-body'
    },
    {
      domain: 'thanhnien.vn',
      name: 'Báo Thanh Niên [Test CRUD]',
      title_selector: 'h1.detail-title',
      content_selector: 'div.detail-cmain'
    }
  ]
};
