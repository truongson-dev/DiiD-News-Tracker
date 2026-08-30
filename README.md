# DiiD News Tracker (Clean Architecture)

![DiiD Dashboard](assets/dashboard_top.png)

Hệ thống theo dõi thói quen đọc báo thông minh (News Reading Tracker), bao gồm Chrome Extension theo dõi thời gian thực (Active Reading Time) và Central Server xử lý dữ liệu chuẩn **Clean Architecture (SOLID)**.

Được phát triển cho bài tập **Testing-System-Assignment-1** bởi **Trương Thanh Sơn**.

---

## 🌟 Tính Năng Nổi Bật (Novelty Features)

### 1. Phân Tích Hành Vi Người Dùng Bằng AI (AI Behavior Profiling)
Hệ thống không chỉ đếm số lượng bài báo, mà còn đi sâu vào phân tích 5 khía cạnh hành vi của người đọc:
- **Mức độ tập trung (Focus Score):** Dựa vào số lần chuyển tab hoặc bỏ trang dở dang.
- **Độ sâu đọc bài (Reading Depth):** Đánh giá xem người dùng có thói quen đọc sâu toàn bài hay chỉ lướt nội dung (Skimmer).
- **Độ trung thành (Site Loyalty):** Tính tỷ lệ phần trăm đọc từ một trang báo yêu thích.
- **Đa dạng chủ đề (Topic Diversity):** Áp dụng công thức Shannon Entropy để đánh giá người đọc có kiến thức đa lĩnh vực hay chỉ tập trung vào một ngách.
- **Hiệu quả phiên đọc (Session Efficiency):** Đánh giá tỷ lệ những lần mở báo lên là đọc thực sự thay vì treo máy.

![AI Behavior Modal](assets/behavior_modal.png)
*Bảng phân tích chi tiết chấm điểm hành vi người dùng trên 5 khía cạnh.*

![Articles List](assets/dashboard_articles.png)

### 2. Thuật Toán Đo Thời Gian Đọc Thực Tế (Active Time vs Idle Time)
- Extension theo dõi 3 điều kiện đồng thời: `Tab Visibility`, `Window Focus`, và `User Interacting` (Chuột, Phím, Cuộn).
- **Tự động ngắt đồng hồ (Idle)** nếu người dùng không thao tác quá 30 giây để đảm bảo số liệu thu về phản ánh đúng 100% thời gian đang tập trung đọc báo.

### 3. Phân Loại Danh Mục Thông Minh (Smart Granular Classification)
![Charts](assets/dashboard_charts.png)
Thay vì gom nhóm thành các chuyên mục khổng lồ, hệ thống có khả năng nhận dạng chính xác **hàng chục chuyên mục khác nhau** (Nhịp sống trẻ, Bất động sản, Thời sự, Góc nhìn,...) khớp 100% với cấu trúc menu của từng tòa soạn, và tự động gán mã màu Hash đẹp mắt trên giao diện.

### 4. Đa Ngôn Ngữ & Dữ Liệu Thời Gian Thực (i18n & Real-time)
- Giao diện Dashboard hỗ trợ song ngữ (Anh/Việt) thay đổi mượt mà không cần reload trang.
- Ứng dụng Server-Sent Events (SSE), biểu đồ và danh sách bài viết cập nhật real-time ngay khi có event báo về từ tiện ích mở rộng.

![Sessions](assets/dashboard_sessions.png)

### 5. Quản Lý Cấu Hình Tòa Soạn Động (Dynamic Website Config)
Hệ thống cho phép người dùng tự do thêm/sửa/xóa các trang báo muốn theo dõi. Bạn có thể thiết lập **CSS Selector** riêng biệt để trích xuất Tiêu đề (Title) và Nội dung (Content) cho từng tờ báo mà không cần phải can thiệp vào Source code của Extension.

![Website Configuration](assets/website_config.png)

---

## 🏗️ Kiến Trúc Hệ Thống (SOLID Clean Architecture)

Dự án tuân thủ chặt chẽ các nguyên lý thiết kế SOLID:

```text
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER (Routes & Controllers)    │
│  - AnalyticsController, ArticleController, SessionController    │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BUSINESS LOGIC LAYER (Services)              │
│  - EventService (Idempotency & Session Management)             │
│  - AIService (Granular Topic Classifier & Profiling)            │
│  - SSEService (Realtime Event Broadcasting)                     │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATA ACCESS LAYER (Repositories)             │
│  - SessionRepository, EventRepository (MySQL Database)          │
└─────────────────────────────────────────────────────────────────┘
```

1. **SRP (Single Responsibility):** Tách biệt Router, Controller, Service và Repository. Controller chỉ giao tiếp HTTP, Service xử lý nghiệp vụ, Repository thao tác DB.
2. **OCP (Open/Closed):** `AIService` được thiết kế theo Strategy Pattern, dễ dàng tích hợp OpenAI/Gemini API sau này mà không cần đập đi xây lại Controller.
3. **DIP (Dependency Inversion):** Các Service không gọi trực tiếp câu lệnh SQL mà thông qua tầng Repository.

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy

### 1. Central Server & Dashboard
Yêu cầu: Node.js, MySQL (XAMPP/Docker).

```bash
cd server
npm install
npm start
```
- Khởi động XAMPP MySQL (Port 3306).
- Mở Dashboard: `http://localhost:3000`

### 2. Chrome Extension
1. Mở Chrome, truy cập `chrome://extensions/`
2. Bật **Developer mode** ở góc phải trên cùng.
3. Nhấn **Load unpacked**, chọn thư mục `extension` trong dự án này.
4. Truy cập các trang báo (`vnexpress.net`, `tuoitre.vn`...) để hệ thống bắt đầu theo dõi.

---
© 2026 - Created by **Trương Thanh Sơn**
