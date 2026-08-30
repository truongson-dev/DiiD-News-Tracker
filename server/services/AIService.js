class AIService {
  summarize(title, content) {
    if (!content) return "Không có nội dung để tóm tắt.";
    // Lấy 150 ký tự đầu làm tóm tắt (hoặc tích hợp API thật ở đây)
    return content.length > 150 ? content.substring(0, 150) + "..." : content;
  }

  classify(url, title, content) {
    const text = (url + " " + title + " " + (content || "")).toLowerCase();
    
    // Ưu tiên cao: Dựa vào URL slug trước để có độ chính xác tuyệt đối như trên menu báo
    if (url.includes('/phap-luat') || url.includes('/phap-luat/')) return 'Pháp luật';
    if (url.includes('/kinh-doanh') || url.includes('/kinh-te')) return 'Kinh doanh';
    if (url.includes('/cong-nghe') || url.includes('/khoa-hoc')) return 'Công nghệ';
    if (url.includes('/xe') || url.includes('/xe-co')) return 'Xe';
    if (url.includes('/du-lich')) return 'Du lịch';
    if (url.includes('/nhip-song-tre') || url.includes('/gioi-tre')) return 'Nhịp sống trẻ';
    if (url.includes('/van-hoa') || url.includes('/nghe-thuat')) return 'Văn hóa';
    if (url.includes('/giai-tri') || url.includes('/showbiz')) return 'Giải trí';
    if (url.includes('/the-thao') || url.includes('/bong-da')) return 'Thể thao';
    if (url.includes('/giao-duc')) return 'Giáo dục';
    if (url.includes('/nha-dat') || url.includes('/bat-dong-san')) return 'Bất động sản';
    if (url.includes('/suc-khoe') || url.includes('/y-te')) return 'Sức khỏe';
    if (url.includes('/doi-song')) return 'Đời sống';
    if (url.includes('/goc-nhin')) return 'Góc nhìn';
    if (url.includes('/thoi-su')) return 'Thời sự';

    // Fallback: Nếu URL không rõ, dò tìm qua text (title + content)
    if (text.includes('pháp luật') || text.includes('công an') || text.includes('tòa án') || text.includes('xét xử')) return 'Pháp luật';
    if (text.includes('kinh doanh') || text.includes('kinh tế') || text.includes('tài chính') || text.includes('chứng khoán') || text.includes('doanh nghiệp')) return 'Kinh doanh';
    if (text.includes('công nghệ') || text.includes('khoa học') || text.includes('smartphone') || text.includes('ai') || text.includes('điện thoại')) return 'Công nghệ';
    if (text.includes('xe') || text.includes('ô tô') || text.includes('xe máy') || text.includes('giao thông')) return 'Xe';
    if (text.includes('du lịch') || text.includes('tour') || text.includes('khám phá') || text.includes('resort')) return 'Du lịch';
    if (text.includes('giới trẻ') || text.includes('nhịp sống trẻ') || text.includes('gen z')) return 'Nhịp sống trẻ';
    if (text.includes('văn hóa') || text.includes('nghệ thuật') || text.includes('di sản')) return 'Văn hóa';
    if (text.includes('giải trí') || text.includes('âm nhạc') || text.includes('phim') || text.includes('ca sĩ') || text.includes('diễn viên')) return 'Giải trí';
    if (text.includes('thể thao') || text.includes('bóng đá') || text.includes('cup') || text.includes('đội tuyển') || text.includes('huy chương')) return 'Thể thao';
    if (text.includes('giáo dục') || text.includes('trường học') || text.includes('tuyển sinh') || text.includes('học sinh') || text.includes('đại học')) return 'Giáo dục';
    if (text.includes('bất động sản') || text.includes('nhà đất') || text.includes('căn hộ') || text.includes('dự án')) return 'Bất động sản';
    if (text.includes('sức khỏe') || text.includes('y tế') || text.includes('bệnh viện') || text.includes('bác sĩ')) return 'Sức khỏe';
    if (text.includes('đời sống') || text.includes('xã hội')) return 'Đời sống';
    
    return 'Khác';
  }
}

module.exports = new AIService();
