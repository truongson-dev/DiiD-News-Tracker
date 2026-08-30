// =============================================================
// BACKGROUND SERVICE WORKER - DIID NEWS TRACKER
// =============================================================

const SERVER_API_URL = 'http://localhost:3000/api/events';

// Map lưu trữ session_id cho từng TabID
// Key: tabId, Value: { sessionId, url, startTime }
const tabSessions = new Map();

// Helper tạo UUID v4 ngẫu nhiên
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// -------------------------------------------------------------
// 1. KHỞI TẠO HOẶC LẤY SESSION ID CHO TAB
// -------------------------------------------------------------
function getOrCreateSession(tabId, url) {
  if (tabSessions.has(tabId)) {
    const existing = tabSessions.get(tabId);
    if (existing.url === url) {
      return existing.sessionId;
    }
  }
  
  const newSessionId = 'ses_' + generateUUID();
  tabSessions.set(tabId, {
    sessionId: newSessionId,
    url: url,
    startTime: Date.now()
  });
  return newSessionId;
}

// -------------------------------------------------------------
// 2. LẮNG NGHE TIN NHẮN TỪ CONTENT SCRIPT
// -------------------------------------------------------------
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'EVENT_RECORD') {
    const tabId = sender.tab ? sender.tab.id : 'popup';
    const sessionId = getOrCreateSession(tabId, message.data.url);

    const eventPayload = {
      event_id: 'evt_' + generateUUID(),
      session_id: sessionId,
      event_type: message.data.event_type,
      url: message.data.url,
      domain: message.data.domain,
      title: message.data.title,
      content: message.data.content,
      active_duration_ms: message.data.active_duration_ms || 0,
      timestamp: message.data.timestamp || Date.now()
    };

    // Gửi Event về Server
    sendEventToServer(eventPayload);
    sendResponse({ status: 'ACCEPTED', sessionId, eventId: eventPayload.event_id });

    // Tránh gửi trùng PAGE_LEAVE khi trình duyệt kích hoạt tiếp tabs.onRemoved
    if (message.data.event_type === 'PAGE_LEAVE' && tabId !== 'popup') {
      tabSessions.delete(tabId);
    }
  } else if (message.type === 'GET_CURRENT_STATUS') {
    const tabId = sender.tab ? sender.tab.id : null;
    sendResponse({
      tabSessions: Array.from(tabSessions.entries())
    });
  } else if (message.type === 'GET_WEBSITE_CONFIG') {
    fetch('http://localhost:3000/api/config/websites')
      .then(res => res.json())
      .then(data => sendResponse(data))
      .catch(err => sendResponse({ error: err.message }));
    return true; // Keep channel open for async response
  }
  return true;
});

// -------------------------------------------------------------
// 3. GỬI EVENT VỀ CENTRAL SERVER & XỬ LÝ OFFLINE QUEUE
// -------------------------------------------------------------
async function sendEventToServer(eventData) {
  try {
    const response = await fetch(SERVER_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventData)
    });

    if (response.ok) {
      console.log(`[Background] Đã gửi thành công Event (${eventData.event_type}) của Session ${eventData.session_id}`);
      // Nếu có event đọng trong Offline Queue -> Thử flush gửi lại
      flushOfflineQueue();
    } else {
      console.warn(`[Background] Server trả về lỗi ${response.status}, đưa vào Queue lưu tạm.`);
      saveToOfflineQueue(eventData);
    }
  } catch (err) {
    console.warn(`[Background] Mất kết nối tới Central Server, lưu event vào Offline Queue.`, err);
    saveToOfflineQueue(eventData);
  }
}

// Lưu Offline Queue vào chrome.storage.local (Đáp án cho Câu 5.6 - Mất mạng)
function saveToOfflineQueue(eventData) {
  chrome.storage.local.get(['offline_events_queue'], (result) => {
    const queue = result.offline_events_queue || [];
    queue.push(eventData);
    chrome.storage.local.set({ offline_events_queue: queue }, () => {
      console.log(`[Background] Đã lưu Event vào Offline Queue. Tổng trong Queue: ${queue.length}`);
    });
  });
}

// Gửi lại các event bị kẹt khi có kết nối trở lại
function flushOfflineQueue() {
  chrome.storage.local.get(['offline_events_queue'], async (result) => {
    const queue = result.offline_events_queue || [];
    if (queue.length === 0) return;

    console.log(`[Background] Đang thử gửi lại ${queue.length} events từ Offline Queue...`);
    try {
      const response = await fetch(SERVER_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(queue)
      });

      if (response.ok) {
        console.log(`[Background] Đã sync thành công toàn bộ Offline Queue!`);
        chrome.storage.local.set({ offline_events_queue: [] });
      }
    } catch (err) {
      console.warn(`[Background] Vẫn chưa kết nối lại được Server.`);
    }
  });
}

// Lắng nghe khi đóng Tab để chốt Session (Đáp án cho Câu 5.4 - Đóng tab)
chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabSessions.has(tabId)) {
    const sessionInfo = tabSessions.get(tabId);
    console.log(`[Background] Tab ${tabId} bị đóng, phát sinh PAGE_LEAVE cho session ${sessionInfo.sessionId}`);
    
    sendEventToServer({
      event_id: 'evt_' + generateUUID(),
      session_id: sessionInfo.sessionId,
      event_type: 'PAGE_LEAVE',
      url: sessionInfo.url,
      domain: new URL(sessionInfo.url).hostname,
      timestamp: Date.now()
    });

    tabSessions.delete(tabId);
  }
});
