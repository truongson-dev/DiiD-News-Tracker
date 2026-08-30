// =============================================================
// I18N DICTIONARY FOR DIID NEWS READER ANALYTICS
// Chuyển đổi ngôn ngữ Tiếng Việt 🇻🇳 / Tiếng Anh 🇬🇧 100% sạch vẽ
// =============================================================

const i18n = {
  vi: {
    appTitle: "DiiD Phân Tích Đọc Tin",
    appSubtitle: "Theo dõi thời gian đọc thực tế & Phân tích sở thích đọc tin",
    sseConnected: "Đang Kết Nối Trực Tiếp (SSE)",
    sseDisconnected: "Mất Kết Nối",
    btnUpdate: "Cập Nhật",
    
    // KPIs
    cardArticlesTitle: "Bài Báo Đã Đọc",
    cardArticlesSubtext: "Tích lũy từ {sessions} phiên đọc",
    cardTimeTitle: "Tổng Thời Gian Đọc",
    cardTimeSubtext: "Trung bình ~{avg} / phiên",
    cardCatTitle: "Sở Thích Nổi Bật",
    cardCatSubtext: "Chiếm {percent}% thời gian đọc thực tế",
    cardCatSubtextDefault: "Dựa trên phân loại AI",
    cardDomainTitle: "Trang Web Đọc Nhiều Nhất",
    cardDomainSubtext: "Thời gian đọc: {time}",
    kpiExpandHint: "Mở rộng →",
    
    // Charts
    chartDomainTitle: "Phân Bổ Thời Gian Đọc Theo Trang Báo",
    chartDomainSubtext: "Thống kê thời gian đọc thực tế theo từng trang tin",
    chartCategoryTitle: "Thống Kê Chủ Đề Bài Báo (AI Classifier)",
    chartCategorySubtext: "Tự động phân loại: Công nghệ, Kinh tế, Thể thao,...",
    chartCategoryYLabel: "Thời gian đọc thực tế (Giây)",

    // Tabs
    tabArticles: "Danh Sách Bài Báo",
    tabSessions: "Lịch Sử Phiên Đọc",
    tabConfig: "Cấu Hình Trang Web",

    // Search & Filter
    searchPlaceholder: "Tìm tiêu đề, nội dung, URL...",
    allWebsites: "Tất cả Trang Báo",
    allTopics: "Tất cả Chủ Đề",
    sortLatest: "Mới nhất",
    sortMostRead: "Thời gian đọc nhiều nhất",
    sortMostSessions: "Số lượt đọc nhiều nhất",

    // Articles Table
    thArticleInfo: "Thông Tin Bài Báo",
    thDomain: "Trang Báo",
    thTopic: "Chủ Đề (AI)",
    thSummary: "Tóm Tắt Nội Dung AI",
    thSessions: "Số Phiên",
    thActiveTime: "Thời Gian Đọc Thực Tế",
    noArticles: "Không tìm thấy bài báo phù hợp với bộ lọc hiện tại.",
    noSummary: "Chưa có tóm tắt.",
    showingArticles: "Hiển thị {start} - {end} trên tổng {total} bài báo",

    // Sessions Table
    thSessionId: "Mã Phiên (Session ID)",
    thArticleTitle: "Tiêu Đề Bài Báo",
    thStartTime: "Thời Gian Bắt Đầu",
    thStatus: "Trạng Thái",
    thAction: "Hành Động",
    noSessions: "Không tìm thấy phiên đọc nào phù hợp.",
    btnViewLog: "Xem Nhật Ký Sự Kiện",
    showingSessions: "Hiển thị {start} - {end} trên tổng {total} phiên đọc",

    // Status Badges
    statusActive: "Đang đọc",
    statusCompleted: "Đã hoàn thành",

    // Categories
    catTechnology: "Công nghệ",
    catEconomy: "Kinh tế",
    catSports: "Thể thao",
    catPolitics: "Chính trị",
    catEducation: "Giáo dục",
    catHealth: "Y tế & Sức khỏe",
    catEntertainment: "Giải trí",
    catOthers: "Khác",

    // Config Tab (Full CRUD & Auto-Restore)
    cfgTitle: "Cấu Hình Selector Trang Web Mới",
    cfgSubtitle: "Hệ thống cho phép bạn thêm mới, chỉnh sửa hoặc xóa cấu hình thu thập tin tức trên bất kỳ trang web nào.",
    lblDomain: "Tên Miền Trang Web (ví dụ: dantri.com.vn)",
    lblName: "Tên Hiển Thị",
    lblTitleSel: "CSS Selector Tiêu Đề",
    lblContentSel: "CSS Selector Nội Dung",
    btnSaveConfig: "Thêm Cấu Hình Trang Web",
    btnUpdateConfig: "Cập Nhật Cấu Hình",
    btnCancelEdit: "Hủy Sửa",
    btnRestoreDefaults: "Khôi Phục Mặc Định",
    cfgListTitle: "Danh Sách Trang Web Đang Thu Thập",
    defaultSelector: "Mặc định",
    saveSuccess: "Lưu cấu hình trang web thành công!",
    saveError: "Lỗi khi lưu cấu hình trang web.",
    restoreSuccess: "Đã khôi phục các trang báo mặc định thành công!",
    restoreError: "Lỗi khi khôi phục các trang báo mặc định.",
    btnEdit: "Sửa",
    btnDelete: "Xóa",
    
    // Custom Delete Modal & Toast
    deleteModalTitle: "Xác Nhận Xóa Cấu Hình",
    deleteModalSub: "Bạn có chắc chắn muốn xóa cấu hình thu thập tin tức của trang web domain '{domain}' không? Hành động này không thể hoàn tác.",
    btnConfirmDelete: "Xóa Cấu Hình",
    btnCancel: "Hủy",
    deleteSuccess: "Đã xóa cấu hình trang web thành công!",
    deleteError: "Lỗi khi xóa cấu hình trang web.",

    // Modal Timeline
    modalTitle: "Nhật Ký Chi Tiết Phiên Đọc",
    modalSubtitle: "Chi tiết từng hành động PAGE_ENTER, PAGE_ACTIVE, PAGE_INACTIVE, PAGE_LEAVE",
    aiBehaviorTitle: "AI NHẬN XÉT HÀNH VI ĐỌC",
    focusScoreTitle: "ĐIỂM TẬP TRUNG",
    footerText: "&copy; 2026 - Tạo bởi <span class='text-[#ca8a04]'>Trương Thanh Sơn</span>",
    noEvents: "Không có nhật ký sự kiện nào.",
    accumulatedRead: "Đã tích lũy đọc: +{time}",

    // KPI Expanded Modals
    kpiModalArticlesTitle: "Báo Cáo Chi Tiết Bài Báo Đã Đọc",
    kpiModalArticlesSub: "Phân tích danh sách bài báo người dùng đã dành thời gian đọc",
    kpiModalTimeTitle: "Phân Tích Chi Tiết Thời Gian Đọc Active",
    kpiModalTimeSub: "Thống kê tổng quan và thời gian đọc trung bình trên mỗi phiên",
    kpiModalCategoryTitle: "Báo Cáo Phân Phối Sở Thích Đọc Tin",
    kpiModalCategorySub: "Phần trăm thời gian đọc thực tế theo từng chủ đề AI",
    kpiModalDomainTitle: "Phân Phối Thời Gian Theo Trang Báo",
    kpiModalDomainSub: "Xếp hạng các trang báo người dùng đọc nhiều nhất",

    kpiRatioPerSession: "Tỷ Lệ Bài / Phiên",
    kpiTopArticlesTitle: "Top Bài Báo Đọc Nhiều Nhất",
    kpiSessionsCount: "{count} phiên",
    kpiAvgPerSession: "TRUNG BÌNH / PHIÊN",
    kpiMaxReadTime: "THỜI GIAN ĐỌC LỚN NHẤT",
    kpiTimeDistribution: "PHÂN PHỐI THỜI GIAN ĐỌC",
    kpiActiveReadTimeLabel: "Thời gian Active đọc thực tế",
    kpiTimeAlgorithmExp: "Thời gian Active được tính toán qua thuật toán 3 tầng: VisibilityState, Window Focus và 30s Idle Detection (loại bỏ thời gian treo tab).",
    kpiCategoryCount: "{count} bài báo đã được xếp vào chủ đề này",
    kpiDomainSub: "{articles} bài báo • {sessions} phiên đọc",
    kpiTotalTimeShare: "{percent}% tổng thời gian",

    // Pagination
    btnPrev: "Trước",
    btnNext: "Sau"
  },
  en: {
    appTitle: "DiiD Reader Analytics",
    appSubtitle: "Real-time Reading Time Tracker & Preference Analytics",
    sseConnected: "Live SSE Connected",
    sseDisconnected: "Disconnected",
    btnUpdate: "Refresh",
    
    // KPIs
    cardArticlesTitle: "Articles Read",
    cardArticlesSubtext: "Accumulated from {sessions} reading sessions",
    cardTimeTitle: "Total Active Read Time",
    cardTimeSubtext: "Average ~{avg} / session",
    cardCatTitle: "Top Preference",
    cardCatSubtext: "Accounts for {percent}% of active read time",
    cardCatSubtextDefault: "Based on AI Classifier",
    cardDomainTitle: "Most Read Website",
    cardDomainSubtext: "Active read time: {time}",
    kpiExpandHint: "Expand →",
    
    // Charts
    chartDomainTitle: "Active Reading Time by Website",
    chartDomainSubtext: "Accumulated active seconds spent per news website",
    chartCategoryTitle: "Topic Analytics (AI Classifier)",
    chartCategorySubtext: "Auto-categorized: Technology, Economy, Sports...",
    chartCategoryYLabel: "Active Reading Time (Seconds)",

    // Tabs
    tabArticles: "Articles List",
    tabSessions: "Sessions History",
    tabConfig: "Website Configuration",

    // Search & Filter
    searchPlaceholder: "Search title, content, URL...",
    allWebsites: "All Websites",
    allTopics: "All Topics",
    sortLatest: "Latest",
    sortMostRead: "Most Active Read Time",
    sortMostSessions: "Most Sessions",

    // Articles Table
    thArticleInfo: "Article Information",
    thDomain: "Website",
    thTopic: "Topic (AI)",
    thSummary: "AI Summary",
    thSessions: "Sessions",
    thActiveTime: "Active Read Time",
    noArticles: "No articles match the current filter criteria.",
    noSummary: "No summary available.",
    showingArticles: "Showing {start} - {end} of {total} articles",

    // Sessions Table
    thSessionId: "Session ID",
    thArticleTitle: "Article Title",
    thStartTime: "Start Time",
    thStatus: "Status",
    thAction: "Action",
    noSessions: "No reading sessions found.",
    btnViewLog: "View Event Log",
    showingSessions: "Showing {start} - {end} of {total} sessions",

    // Status Badges
    statusActive: "Active",
    statusCompleted: "Completed",

    // Categories
    catTechnology: "Technology",
    catEconomy: "Economy",
    catSports: "Sports",
    catPolitics: "Politics",
    catEducation: "Education",
    catHealth: "Health & Medical",
    catEntertainment: "Entertainment",
    catOthers: "Others",

    // Config Tab (Full CRUD & Auto-Restore)
    cfgTitle: "Configure Website Selectors",
    cfgSubtitle: "Easily add new, edit existing, or delete website selectors for news tracking.",
    lblDomain: "Website Domain (e.g., dantri.com.vn)",
    lblName: "Display Name",
    lblTitleSel: "Title CSS Selector",
    lblContentSel: "Content CSS Selector",
    btnSaveConfig: "Save Website Configuration",
    btnUpdateConfig: "Update Configuration",
    btnCancelEdit: "Cancel Edit",
    btnRestoreDefaults: "Restore Defaults",
    cfgListTitle: "Configured Websites List",
    defaultSelector: "Default",
    saveSuccess: "Website configuration saved successfully!",
    saveError: "Error saving website configuration.",
    restoreSuccess: "Default website configurations restored successfully!",
    restoreError: "Error restoring default website configurations.",
    btnEdit: "Edit",
    btnDelete: "Delete",

    // Custom Delete Modal & Toast
    deleteModalTitle: "Confirm Delete Configuration",
    deleteModalSub: "Are you sure you want to delete website configuration for domain '{domain}'? This action cannot be undone.",
    btnConfirmDelete: "Delete Configuration",
    btnCancel: "Cancel",
    deleteSuccess: "Website configuration deleted successfully!",
    deleteError: "Error deleting website configuration.",

    // Modal Timeline
    modalTitle: "Detailed Session Event Log",
    modalSubtitle: "Step-by-step PAGE_ENTER, PAGE_ACTIVE, PAGE_INACTIVE, PAGE_LEAVE events",
    aiBehaviorTitle: "AI READING BEHAVIOR ANALYSIS",
    focusScoreTitle: "FOCUS SCORE",
    footerText: "&copy; 2026 - Created by <span class='text-[#ca8a04]'>Truong Thanh Son</span>",
    noEvents: "No event logs available.",
    accumulatedRead: "Accumulated read time: +{time}",

    // KPI Expanded Modals
    kpiModalArticlesTitle: "Detailed Articles Read Breakdown",
    kpiModalArticlesSub: "In-depth summary of articles user spent active time reading",
    kpiModalTimeTitle: "Active Read Time Analytics",
    kpiModalTimeSub: "Total reading duration overview and average session length",
    kpiModalCategoryTitle: "Topic Preference Distribution Report",
    kpiModalCategorySub: "Percentage share of total active reading time per AI category",
    kpiModalDomainTitle: "Website Reading Time Distribution",
    kpiModalDomainSub: "Ranked list of websites user visited most",

    kpiRatioPerSession: "Articles / Session Ratio",
    kpiTopArticlesTitle: "Top Most Read Articles",
    kpiSessionsCount: "{count} sessions",
    kpiAvgPerSession: "AVERAGE / SESSION",
    kpiMaxReadTime: "MAX READ DURATION",
    kpiTimeDistribution: "READING TIME DISTRIBUTION",
    kpiActiveReadTimeLabel: "Actual Active Read Time",
    kpiTimeAlgorithmExp: "Active read time is measured via a 3-tier algorithm: VisibilityState, Window Focus, and 30s Idle Detection (excluding idle tab time).",
    kpiCategoryCount: "{count} articles classified under this topic",
    kpiDomainSub: "{articles} articles • {sessions} sessions",
    kpiTotalTimeShare: "{percent}% of total time",

    // Pagination
    btnPrev: "Previous",
    btnNext: "Next"
  }
};

let currentLang = localStorage.getItem('lang') || 'vi';

function t(key, params = {}) {
  const dict = i18n[currentLang] || i18n.vi;
  let text = dict[key] || i18n.vi[key] || key;
  for (const [k, v] of Object.entries(params)) {
    text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
  }
  return text;
}

function getCategoryName(categoryKey) {
  const keyMap = {
    'Technology': 'catTechnology',
    'Economy': 'catEconomy',
    'Sports': 'catSports',
    'Politics': 'catPolitics',
    'Education': 'catEducation',
    'Health': 'catHealth',
    'Entertainment': 'catEntertainment',
    'Others': 'catOthers'
  };
  return t(keyMap[categoryKey] || 'catOthers');
}
