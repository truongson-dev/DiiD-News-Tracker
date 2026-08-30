# 📰 DiiD News Reader Tracking & Analytics System

> **Bài test tuyển dụng thực tập sinh Fullstack & AI Engineer - DiiD Company**
> 
> Hệ thống thu thập, lưu trữ, phân tích dữ liệu hoạt động đọc tin tức của người dùng trên trình duyệt Chrome theo thời gian thực.
> 
> **Architecture Standard**: Clean Architecture & SOLID Principles (Enterprise-Ready Node.js Backend).

---

## 📑 Mục Lục
1. [Tổng Quan Kiến Trúc SOLID & Layered Design](#-tổng-quan-kiến-trúc-solid--layered-design)
2. [Cấu Trúc Thư Mục Dự Án](#-cấu-trúc-thư-mục-dự-án)
3. [Hướng Dẫn Cài Đặt & Chạy Hệ Thống](#-hướng-dẫn-cài-đặt--chạy-hệ-thống)
4. [Áp Dụng Nguyên Lý SOLID Chi Tiết](#-áp-dụng-nguyên-lý-solid-chi-tiết)
5. [Đáp Án Chi Tiết Cho Các Câu Hỏi (Câu 1 - Câu 5, Câu 7, Câu 8)](#-đáp-án-chi-tiết-cho-các-câu-hỏi-câu-1---câu-5-câu-7-câu-8)

---

## 🏗️ Tổng Quan Kiến Trúc SOLID & Layered Design

Hệ thống được tái cấu trúc (refactor) chuẩn theo **Clean Architecture** phân tầng độc lập:

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER (Routes & Controllers)    │
│  - EventController, SessionController, ArticleController        │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BUSINESS LOGIC LAYER (Services)              │
│  - EventService (Idempotency & Session Management)             │
│  - AIService (NLP Summarization & Topic Classifier Strategy)    │
│  - SSEService (Realtime Event Broadcasting)                     │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATA ACCESS LAYER (Repositories)             │
│  - EventRepository, SessionRepository, WebsiteConfigRepository  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📂 Cấu Trúc Thư Mục Dự Án (SOLID Architecture)

```
DiiD/
├── extension/                   # Chrome Extension (Manifest V3)
│   ├── manifest.json            # Cấu hình Extension Manifest V3
│   ├── content.js               # Content script thu thập dữ liệu & đo active time
│   ├── background.js            # Service Worker quản lý session & offline queue
│   ├── popup.html               # Giao diện popup xem trạng thái nhanh
│   └── popup.js                 # Script điều khiển Popup
├── server/                      # Central Server & Real-time Dashboard
│   ├── server.js                # Entry point khởi tạo Express & nhúng Routes
│   ├── config/
│   │   └── constants.js         # Quản lý hằng số & cấu hình hệ thống
│   ├── database/
│   │   └── db.js                # Kết nối SQLite & khởi tạo Schema
│   ├── repositories/            # Data Access Layer (Repository Pattern)
│   │   ├── EventRepository.js
│   │   ├── SessionRepository.js
│   │   └── WebsiteConfigRepository.js
│   ├── services/                # Business Logic Layer
│   │   ├── EventService.js
│   │   ├── AIService.js
│   │   └── SSEService.js
│   ├── controllers/             # Presentation Layer (Controllers)
│   │   ├── EventController.js
│   │   ├── SessionController.js
│   │   ├── ArticleController.js
│   │   ├── AnalyticsController.js
│   │   └── ConfigController.js
│   ├── routes/                  # Express Routers
│   │   ├── eventRoutes.js
│   │   ├── sessionRoutes.js
│   │   ├── articleRoutes.js
│   │   ├── analyticsRoutes.js
│   │   └── configRoutes.js
│   ├── tracker.db               # CSDL SQLite
│   ├── package.json             # Dependencies
│   └── public/                  # Real-Time Dashboard UI (GDG Theme)
│       ├── index.html           # Giao diện Web Dashboard
│       └── app.js               # Controller client (Chart.js, SSE, Filter)
└── README.md                    # Tài liệu thuyết minh & Hướng dẫn hoàn chỉnh
```

---

## 💎 Áp Dụng Nguyên Lý SOLID Chi Tiết trong Source Code

1. **Single Responsibility Principle (SRP - Đơn Trách Nhiệm)**:
   - Mỗi file/class chỉ đảm nhận 1 nhiệm vụ duy nhất: `EventController` chỉ xử lý Request/Response HTTP, `EventService` chỉ xử lý nghiệp vụ event & session, `EventRepository` chỉ chịu trách nhiệm thao tác CSDL SQLite.
2. **Open/Closed Principle (OCP - Mở Mở Rộng, Đóng Sửa Đổi)**:
   - `AIService` được thiết kế theo Strategy Pattern. Khi cần đổi từ mô hình Rule-based sang OpenAI API hoặc Gemini API, ta chỉ cần tạo class mới kế thừa interface mà không cần sửa đổi Controllers hay Routes.
3. **Liskov Substitution Principle (LSP)**:
   - Các Repositories tuân thủ chuẩn Interface async/await Promise, có thể thay thế bằng Mock Repository trong Unit Test mà không làm hỏng chương trình.
4. **Interface Segregation Principle (ISP)**:
   - Chia nhỏ các Router và Controller (`eventRoutes`, `sessionRoutes`, `articleRoutes`, `analyticsRoutes`) thay vì gom chung 1 file lớn, giúp Client chỉ giao tiếp với những endpoint cần thiết.
5. **Dependency Inversion Principle (DIP - Đảo Nguợc Phụ Thuộc)**:
   - Các Service cấp cao (`EventService`) không phụ thuộc trực tiếp vào CSDL SQLite cụ thể mà phụ thuộc thông qua Abstraction Layer (`EventRepository`, `SessionRepository`). Dễ dàng chuyển sang PostgreSQL hoặc MongoDB khi cần scale.

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Hệ Thống

```bash
# Di chuyển vào thư mục server
cd server

# Cài đặt dependencies
npm install

# Khởi chạy Central Server (SOLID Architecture)
npm start
```
 Server sẽ chạy tại: `http://localhost:3000`  
 Giao diện Dashboard truy cập tại: `http://localhost:3000`

---

## 📝 Đáp Án Chi Tiết Cho Các Câu Hỏi (Câu 1 - Câu 5, Câu 7 - Câu 8)

### 🔹 Câu 1. Thu thập dữ liệu trình duyệt & Thuật toán đo thời gian đọc thực tế
- Extension kết hợp 3 tầng kiểm tra: Tab Visibility (`document.visibilityState`), Window Focus (`document.hasFocus()`) và Idle Detection (Timer 30s không thao tác -> Inactive).

### 🔹 Câu 2. Thiết kế Event
- Quản lý `session_id` bằng UUID. Cơ chế Event Log giúp tránh mất dữ liệu khi crash và hỗ trợ Timeline Replay.

### 🔹 Câu 3. Central Server
- Đã tái cấu trúc theo kiến trúc SOLID (Controllers, Services, Repositories, Routers). Hỗ trợ Idempotency key `event_id` chống trùng lặp.

### 🔹 Câu 4. Dashboard
- Giao diện chuẩn UX phong cách tươi sáng (GDG Cloud Da Nang AI Riser theme), kết nối thời gian thực bằng SSE, tích hợp Bộ tìm kiếm, Bộ lọc theo Domain/Category, và Phân trang gọn gàng.

### 🔹 Câu 5. Xử lý 7 tình huống thực tế
- Trả lời đầy đủ các tình huống: Nhiều tab, chuyển tab liên tục, treo tab (idle 30s), đóng Chrome đột ngột (session timeout), trùng event (idempotency key), mất mạng (offline queue), HTML selector thay đổi (dynamic config & fallback readability).

### 🔹 Câu 7 & Câu 8. Thuật Toán Phân Loại Chủ Đề & Rút Ra Kết Luận Sở Thích Nổi Bật
- **Câu 7**: Phân loại bài báo dựa trên URL Path Mapping + NLP Weighted Keywords (Đã sửa lỗi phân loại nhầm Giáo dục thành Technology).
- **Câu 8**: Rút ra sở thích nổi bật dựa trên **TỔNG THỜI GIAN ĐỌC ACTIVE THỰC TẾ** (% Active Time) thay vì đếm số bài click dạo.
