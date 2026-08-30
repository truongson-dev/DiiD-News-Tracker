document.addEventListener('DOMContentLoaded', async () => {
  const statusBadge = document.getElementById('server-status');

  // 1. Kiểm tra Server status
  try {
    const res = await fetch('http://localhost:3000/api/config/websites');
    if (res.ok) {
      statusBadge.textContent = 'Server Online';
      statusBadge.style.background = '#f0fdf4';
      statusBadge.style.color = '#15803d';
      statusBadge.style.border = '1px solid #bbf7d0';
    } else {
      statusBadge.textContent = 'Server Error';
      statusBadge.style.background = '#fff1f2';
      statusBadge.style.color = '#be123c';
      statusBadge.style.border = '1px solid #fecdd3';
    }
  } catch (err) {
    statusBadge.textContent = 'Server Offline';
    statusBadge.style.background = '#fff1f2';
    statusBadge.style.color = '#be123c';
    statusBadge.style.border = '1px solid #fecdd3';
  }

  // 2. Lấy thông tin Tab hiện tại
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs.length > 0) {
      const activeTab = tabs[0];
      document.getElementById('article-title').textContent = activeTab.title || activeTab.url;

      // Lấy session status từ background
      chrome.runtime.sendMessage({ type: 'GET_CURRENT_STATUS' }, (response) => {
        if (response && response.tabSessions) {
          const matched = response.tabSessions.find(([tabId]) => tabId === activeTab.id);
          if (matched) {
            document.getElementById('session-id').textContent = matched[1].sessionId;
          } else {
            document.getElementById('session-id').textContent = 'Đang kết nối theo dõi thời gian đọc...';
          }
        }
      });
    }
  });
});
