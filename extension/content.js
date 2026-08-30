// =============================================================
// CONTENT SCRIPT - DIID NEWS TRACKER
// =============================================================

const IDLE_TIMEOUT_MS = 30000; // 30 giây không thao tác => Coi như Inactive
const TICK_INTERVAL_MS = 1000; // Đếm thời gian từng giây
const HEARTBEAT_INTERVAL_MS = 10000; // Gửi update event định kỳ mỗi 10s

let isPageActive = false;
let isUserInteracting = true;
let idleTimer = null;
let activeDurationMs = 0;
let lastTickTime = Date.now();
let articleData = null;

// -------------------------------------------------------------
// 1. TRÍCH XUẤT THÔNG TIN BÀI BÁO (TITLE & CONTENT)
// -------------------------------------------------------------
async function extractArticleData() {
  const domain = window.location.hostname;
  
  // 1. Lấy danh sách cấu hình website từ Database thông qua Background Worker
  let config = null;
  try {
    const res = await new Promise(resolve => {
      chrome.runtime.sendMessage({ type: 'GET_WEBSITE_CONFIG' }, resolve);
    });
    if (res && res.data) {
      // Chỉ tìm cấu hình website đang được BẬT (is_enabled = 1) và khớp domain
      config = res.data.find(c => domain.includes(c.domain));
    }
  } catch (err) {
    console.warn("[ContentScript] Lỗi khi lấy cấu hình website:", err);
  }

  // NẾU TRANG WEB KHÔNG ĐƯỢC CẤU HÌNH TRONG DASHBOARD -> KHÔNG THEO DÕI!
  if (!config) {
    return null;
  }

  let title = '';
  let content = '';

  // 2. Sử dụng Selector động từ cấu hình mà người dùng nhập trên Dashboard
  if (config.title_selector) {
    title = document.querySelector(config.title_selector)?.innerText || '';
  }
  if (config.content_selector) {
    content = document.querySelector(config.content_selector)?.innerText || '';
  }

  // 3. Fallback an toàn nếu Selector không khớp hoặc bị cấu hình sai
  if (!title) {
    title = document.querySelector('h1')?.innerText || document.title;
  }
  if (!content) {
    const paragraphs = Array.from(document.querySelectorAll('article p, main p, div p, .detail-content p'))
      .map(p => p.innerText.trim())
      .filter(t => t.length > 30);
    content = paragraphs.join('\n');
  }

  return {
    url: window.location.href,
    domain: domain,
    title: title.trim(),
    content: content.trim()
  };
}

// -------------------------------------------------------------
// 2. PHÁT VÀ GỬI EVENT TỚI BACKGROUND WORKER
// -------------------------------------------------------------
function sendEvent(eventType, additionalDuration = 0) {
  if (!articleData) return;

  const payload = {
    event_type: eventType,
    url: articleData.url,
    domain: articleData.domain,
    title: articleData.title,
    content: eventType === 'PAGE_ENTER' ? articleData.content : undefined,
    active_duration_ms: additionalDuration,
    timestamp: Date.now()
  };

  try {
    chrome.runtime.sendMessage({
      type: 'EVENT_RECORD',
      data: payload
    });
    console.log(`[ContentScript] Sent Event: ${eventType} (+${additionalDuration}ms active)`);
  } catch (err) {
    console.warn(`[ContentScript] Lỗi gửi message tới background:`, err);
  }
}

// -------------------------------------------------------------
// 3. THUẬT TOÁN ĐO THỜI GIAN ĐỌC THỰC TẾ (ACTIVE READ TIME)
// -------------------------------------------------------------
function resetIdleTimer() {
  isUserInteracting = true;
  
  if (!isPageActive && document.visibilityState === 'visible' && document.hasFocus()) {
    isPageActive = true;
    sendEvent('PAGE_ACTIVE');
  }

  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    // 30 giây không có bất kỳ thao tác nào -> Chuyển sang INACTIVE
    isUserInteracting = false;
    if (isPageActive) {
      isPageActive = false;
      sendEvent('PAGE_INACTIVE');
      console.log(`[ContentScript] User Idle > 30s -> Set PAGE_INACTIVE`);
    }
  }, IDLE_TIMEOUT_MS);
}

function startTimerLoop() {
  lastTickTime = Date.now();

  setInterval(() => {
    const now = Date.now();
    const delta = now - lastTickTime;
    lastTickTime = now;

    // Chỉ tích lũy thời gian khi:
    // 1. Tab đang hiển thị (visibilityState === 'visible')
    // 2. Cửa sổ trình duyệt đang được focus (document.hasFocus())
    // 3. Người dùng có tương tác trong khoảng 30s gần đây (isUserInteracting === true)
    if (document.visibilityState === 'visible' && document.hasFocus() && isUserInteracting) {
      activeDurationMs += delta;
    }
  }, TICK_INTERVAL_MS);

  // Periodic Heartbeat Update (Mỗi 10s gửi event báo tổng active time về server)
  setInterval(() => {
    if (isPageActive && activeDurationMs > 0) {
      sendEvent('PAGE_ACTIVE', activeDurationMs);
      activeDurationMs = 0; // Reset delta sau khi đã gửi
    }
  }, HEARTBEAT_INTERVAL_MS);
}

// Lắng nghe sự kiện người dùng tương tác
function registerUserActivityListeners() {
  ['mousemove', 'scroll', 'keydown', 'click', 'touchstart'].forEach(evtType => {
    window.addEventListener(evtType, resetIdleTimer, { passive: true });
  });

  // Lắng nghe Tab visibility & Window focus
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (isPageActive) {
        isPageActive = false;
        sendEvent('PAGE_INACTIVE', activeDurationMs);
        activeDurationMs = 0;
      }
    } else {
      resetIdleTimer();
    }
  });

  window.addEventListener('focus', () => resetIdleTimer());
  window.addEventListener('blur', () => {
    if (isPageActive) {
      isPageActive = false;
      sendEvent('PAGE_INACTIVE', activeDurationMs);
      activeDurationMs = 0;
    }
  });

  // Sự kiện đóng trang/chuyển trang
  window.addEventListener('beforeunload', () => {
    sendEvent('PAGE_LEAVE', activeDurationMs);
  });
}

// -------------------------------------------------------------
// 4. KHỞI CHẠY CONTENT SCRIPT
// -------------------------------------------------------------
async function init() {
  articleData = await extractArticleData();
  
  // Nếu bài báo trả về null (Trang web này chưa được thêm vào Dashboard), DỪNG HOẠT ĐỘNG.
  if (!articleData) {
    console.log(`[ContentScript] Domain bị bỏ qua vì không có trong Cấu hình Dashboard.`);
    return;
  }

  console.log(`[ContentScript] Khởi chạy DiiD Tracker trên: ${articleData.title}`);

  // 1. Gửi Event PAGE_ENTER ngay khi vào bài báo
  sendEvent('PAGE_ENTER');

  // 2. Khởi tạo Active Timer & Activity Listeners
  isPageActive = true;
  resetIdleTimer();
  registerUserActivityListeners();
  startTimerLoop();
}

// Đợi DOM sẵn sàng rồi chạy init
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
