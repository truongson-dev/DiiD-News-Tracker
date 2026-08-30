const http = require('http');

const freshEvents = [
  // Session 1: VnExpress - Công nghệ
  {
    event_id: 'evt_fresh_' + Date.now() + '_1',
    session_id: 'ses_vnexpress_101',
    event_type: 'PAGE_ENTER',
    url: 'https://vnexpress.net/tri-tue-nhan-tao-gemini-pro-nang-cap-dot-pha-4780000.html',
    domain: 'vnexpress.net',
    title: 'Trí tuệ nhân tạo Gemini Pro nâng cấp đột phá công nghệ thế giới',
    content: 'Tập đoàn công nghệ hàng đầu vừa công bố phiên bản mô hình AI Gemini Pro nâng cấp mạnh mẽ với khả năng xử lý đa thức và lập trình tự động. Các chuyên gia nhận định sự phát triển này sẽ thúc đẩy ngành công nghiệp phần mềm phát triển nhanh chóng.',
    active_duration_ms: 0,
    timestamp: Date.now() - 300000
  },
  {
    event_id: 'evt_fresh_' + Date.now() + '_2',
    session_id: 'ses_vnexpress_101',
    event_type: 'PAGE_ACTIVE',
    url: 'https://vnexpress.net/tri-tue-nhan-tao-gemini-pro-nang-cap-dot-pha-4780000.html',
    domain: 'vnexpress.net',
    title: 'Trí tuệ nhân tạo Gemini Pro nâng cấp đột phá công nghệ thế giới',
    active_duration_ms: 120000,
    timestamp: Date.now() - 180000
  },
  {
    event_id: 'evt_fresh_' + Date.now() + '_3',
    session_id: 'ses_vnexpress_101',
    event_type: 'PAGE_LEAVE',
    url: 'https://vnexpress.net/tri-tue-nhan-tao-gemini-pro-nang-cap-dot-pha-4780000.html',
    domain: 'vnexpress.net',
    title: 'Trí tuệ nhân tạo Gemini Pro nâng cấp đột phá công nghệ thế giới',
    active_duration_ms: 35000,
    timestamp: Date.now() - 145000
  },

  // Session 2: Dân Trí - Kinh tế
  {
    event_id: 'evt_fresh_' + Date.now() + '_4',
    session_id: 'ses_dantri_102',
    event_type: 'PAGE_ENTER',
    url: 'https://dantri.com.vn/kinh-doanh/thi-truong-chung-khoan-tang-diem-manh-me-phien-cuoi-tuan-20260818.htm',
    domain: 'dantri.com.vn',
    title: 'Thị trường chứng khoán tăng điểm mạnh mẽ phiên cuối tuần',
    content: 'Chỉ số VN-Index hôm nay ghi nhận mức tăng ấn tượng nhờ dòng tiền đổ mạnh vào nhóm cổ phiếu tài chính và ngân hàng. Các nhà đầu tư nước ngoài tiếp tục mua ròng lượng lớn cổ phiếu lớn.',
    active_duration_ms: 0,
    timestamp: Date.now() - 120000
  },
  {
    event_id: 'evt_fresh_' + Date.now() + '_5',
    session_id: 'ses_dantri_102',
    event_type: 'PAGE_ACTIVE',
    url: 'https://dantri.com.vn/kinh-doanh/thi-truong-chung-khoan-tang-diem-manh-me-phien-cuoi-tuan-20260818.htm',
    domain: 'dantri.com.vn',
    title: 'Thị trường chứng khoán tăng điểm mạnh mẽ phiên cuối tuần',
    active_duration_ms: 90000,
    timestamp: Date.now() - 30000
  },

  // Session 3: Tuổi Trẻ - Thể thao
  {
    event_id: 'evt_fresh_' + Date.now() + '_6',
    session_id: 'ses_tuoitre_103',
    event_type: 'PAGE_ENTER',
    url: 'https://tuoitre.vn/tuyen-viet-nam-san-sang-cho-tran-chung-ket-giai-vo-dich-dong-nam-a-2026.htm',
    domain: 'tuoitre.vn',
    title: 'Đội tuyển Việt Nam sẵn sàng cho trận chung kết giải vô địch Đông Nam Á',
    content: 'Ban huấn luyện và các cầu thủ đội tuyển Việt Nam đã hoàn tất buổi tập cuối cùng với quyết tâm cao nhất để giành chức vô địch. HLV trưởng khẳng định toàn đội đã chuẩn bị kỹ chiến thuật.',
    active_duration_ms: 0,
    timestamp: Date.now() - 60000
  },
  {
    event_id: 'evt_fresh_' + Date.now() + '_7',
    session_id: 'ses_tuoitre_103',
    event_type: 'PAGE_ACTIVE',
    url: 'https://tuoitre.vn/tuyen-viet-nam-san-sang-cho-tran-chung-ket-giai-vo-dich-dong-nam-a-2026.htm',
    domain: 'tuoitre.vn',
    title: 'Đội tuyển Việt Nam sẵn sàng cho trận chung kết giải vô địch Đông Nam Á',
    active_duration_ms: 45000,
    timestamp: Date.now() - 15000
  }
];

const postData = JSON.stringify(freshEvents);

const req = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/events',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
}, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('Seed response:', body);
  });
});

req.write(postData);
req.end();
