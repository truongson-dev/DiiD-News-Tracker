// State Global cho Dashboard
let rawArticles = [];
let rawSessions = [];
let filteredArticles = [];
let filteredSessions = [];
let preferencesData = [];
let rawConfigs = [];

let activeTab = 'articles';
let editingConfigId = null;
let pendingDeleteId = null;

// Pagination State
let articlePage = 1;
const articleLimit = 5;

let sessionPage = 1;
const sessionLimit = 5;

let domainChartInstance = null;
let categoryChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  updateLanguageUI();
  fetchData();
  setupSSE();
  fetchWebsiteConfigs();
});

// -------------------------------------------------------------
// 0. SYSTEM I18N LANGUAGE SWITCHER (DIID CORPORATE THEME)
// -------------------------------------------------------------
function setLanguage(lang) {
  if (lang !== 'vi' && lang !== 'en') return;
  currentLang = lang;
  localStorage.setItem('lang', lang);
  updateLanguageUI();
  applyFilters();
  renderCharts(rawArticles, preferencesData);
  renderWebsiteConfigs();
}

function updateLanguageUI() {
  // Update toggle buttons active state (DiiD Corporate Black Pill Style)
  const btnVi = document.getElementById('lang-btn-vi');
  const btnEn = document.getElementById('lang-btn-en');
  if (currentLang === 'vi') {
    btnVi.className = 'px-3 py-1 rounded-xl bg-[#1c1917] text-white font-extrabold shadow-2xs transition';
    btnEn.className = 'px-3 py-1 rounded-xl text-[#57534e] font-bold hover:text-[#1c1917] transition';
  } else {
    btnEn.className = 'px-3 py-1 rounded-xl bg-[#1c1917] text-white font-extrabold shadow-2xs transition';
    btnVi.className = 'px-3 py-1 rounded-xl text-[#57534e] font-bold hover:text-[#1c1917] transition';
  }

  // Update Static Texts
  document.getElementById('txt-app-title').textContent = t('appTitle');
  document.getElementById('txt-app-subtitle').textContent = t('appSubtitle');
  document.getElementById('txt-sse-status').textContent = t('sseConnected');
  document.getElementById('txt-btn-update').textContent = t('btnUpdate');

  // KPIs Titles
  document.getElementById('txt-card-articles-title').textContent = t('cardArticlesTitle');
  document.getElementById('txt-card-time-title').textContent = t('cardTimeTitle');
  document.getElementById('txt-card-cat-title').textContent = t('cardCatTitle');
  document.getElementById('txt-card-domain-title').textContent = t('cardDomainTitle');

  // KPI Hover Expand Hints ("Mở rộng →" / "Expand →")
  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById(`txt-kpi-expand-${i}`);
    if (el) el.textContent = t('kpiExpandHint');
  }

  // Charts
  document.getElementById('txt-chart-domain-title').innerHTML = `<span class="w-2.5 h-2.5 rounded-full bg-[#1c1917]"></span> ${t('chartDomainTitle')}`;
  document.getElementById('txt-chart-domain-subtext').textContent = t('chartDomainSubtext');
  document.getElementById('txt-chart-cat-title').innerHTML = `<span class="w-2.5 h-2.5 rounded-full bg-[#ca8a04]"></span> ${t('chartCategoryTitle')}`;
  document.getElementById('txt-chart-cat-subtext').textContent = t('chartCategorySubtext');

  // Tabs
  document.getElementById('txt-tab-articles').textContent = t('tabArticles');
  document.getElementById('txt-tab-sessions').textContent = t('tabSessions');
  document.getElementById('txt-tab-config').textContent = t('tabConfig');

  // Search input
  document.getElementById('search-input').placeholder = t('searchPlaceholder');

  // Table Headers
  document.getElementById('th-art-info').textContent = t('thArticleInfo');
  document.getElementById('th-art-domain').textContent = t('thDomain');
  document.getElementById('th-art-topic').textContent = t('thTopic');
  document.getElementById('th-art-summary').textContent = t('thSummary');
  document.getElementById('th-art-sessions').textContent = t('thSessions');
  document.getElementById('th-art-time').textContent = t('thActiveTime');

  document.getElementById('th-ses-id').textContent = t('thSessionId');
  document.getElementById('th-ses-title').textContent = t('thArticleTitle');
  document.getElementById('th-ses-domain').textContent = t('thDomain');
  document.getElementById('th-ses-start').textContent = t('thStartTime');
  document.getElementById('th-ses-time').textContent = t('thActiveTime');
  document.getElementById('th-ses-status').textContent = t('thStatus');
  document.getElementById('th-ses-action').textContent = t('thAction');

  // Config Tab
  document.getElementById('txt-cfg-title').textContent = t('cfgTitle');
  document.getElementById('txt-cfg-subtitle').textContent = t('cfgSubtitle');
  document.getElementById('lbl-cfg-domain').textContent = t('lblDomain');
  document.getElementById('lbl-cfg-name').textContent = t('lblName');
  document.getElementById('lbl-cfg-title-sel').textContent = t('lblTitleSel');
  document.getElementById('lbl-cfg-content-sel').textContent = t('lblContentSel');
  document.getElementById('txt-btn-save-cfg').textContent = editingConfigId ? t('btnUpdateConfig') : t('btnSaveConfig');
  document.getElementById('txt-btn-cancel-cfg').textContent = t('btnCancelEdit');
  document.getElementById('txt-btn-restore-cfg').textContent = t('btnRestoreDefaults');
  document.getElementById('txt-cfg-list-title').textContent = t('cfgListTitle');

  // Delete Modal Texts
  document.getElementById('txt-delete-modal-title').textContent = t('deleteModalTitle');
  document.getElementById('txt-btn-delete-cancel').textContent = t('btnCancel');
  document.getElementById('txt-btn-delete-confirm').textContent = t('btnConfirmDelete');

  // Modal
  document.getElementById('modal-session-title').textContent = t('modalTitle');
  document.getElementById('modal-session-subtitle').textContent = t('modalSubtitle');
  
  // Footer
  const footerEl = document.getElementById('txt-footer');
  if (footerEl) footerEl.innerHTML = t('footerText');

  // AI Behavior Banner static labels
  const behaviorTitleEl = document.getElementById('txt-ai-behavior-title');
  if (behaviorTitleEl) behaviorTitleEl.textContent = t('aiBehaviorTitle');
  const focusScoreTitleEl = document.getElementById('txt-focus-score');
  if (focusScoreTitleEl) focusScoreTitleEl.textContent = t('focusScoreTitle');
  // Re-render behavior banner text in selected language
  if (window._lastBehaviorData) renderBehaviorBanner(window._lastBehaviorData);

  // Re-update KPIs to translate subtexts immediately
  if (rawArticles.length > 0 || rawSessions.length > 0) {
    updateContextualKPIs(rawArticles, rawSessions, preferencesData);
  }

  // Populate Dropdowns & Config Cards
  populateDropdownOptions();
}

function populateDropdownOptions() {
  const domainSelect = document.getElementById('domain-filter');
  const currentDomainVal = domainSelect.value || '';
  
  const availableDomains = new Set(['vnexpress.net', 'dantri.com.vn', 'tuoitre.vn']);
  rawArticles.forEach(a => availableDomains.add(a.domain));
  rawConfigs.forEach(c => availableDomains.add(c.domain));

  let optionsHtml = `<option value="">${t('allWebsites')}</option>`;
  availableDomains.forEach(dom => {
    optionsHtml += `<option value="${dom}">${dom}</option>`;
  });
  domainSelect.innerHTML = optionsHtml;
  domainSelect.value = currentDomainVal;

  const catSelect = document.getElementById('category-filter');
  const currentCatVal = catSelect.value || '';
  
  const availableCats = new Set();
  rawArticles.forEach(a => {
    if (a.ai_category) availableCats.add(a.ai_category);
  });
  
  let catOptionsHtml = `<option value="">${t('allTopics')}</option>`;
  Array.from(availableCats).sort().forEach(cat => {
    catOptionsHtml += `<option value="${cat}">${getCategoryName(cat)}</option>`;
  });
  
  catSelect.innerHTML = catOptionsHtml;
  catSelect.value = currentCatVal;

  const sortSelect = document.getElementById('sort-select');
  const currentSortVal = sortSelect.value || 'latest';
  sortSelect.innerHTML = `
    <option value="latest">${t('sortLatest')}</option>
    <option value="most_read">${t('sortMostRead')}</option>
    <option value="most_sessions">${t('sortMostSessions')}</option>
  `;
  sortSelect.value = currentSortVal;
}

// -------------------------------------------------------------
// 0.5. CUSTOM TOAST NOTIFICATION SYSTEM
// -------------------------------------------------------------
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const isSuccess = type === 'success';

  toast.className = `pointer-events-auto p-3.5 rounded-xl border shadow-lg text-xs font-bold transition-all duration-300 transform translate-y-2 flex items-center justify-between gap-3 ${
    isSuccess ? 'bg-[#f0fdf4] text-[#15803d] border-[#bbf7d0]' : 'bg-[#fff1f2] text-[#be123c] border-[#fecdd3]'
  }`;

  toast.innerHTML = `
    <div class="flex items-center gap-2">
      <i class="fa-solid ${isSuccess ? 'fa-circle-check text-base text-[#16a34a]' : 'fa-circle-xmark text-base text-[#dc2626]'}"></i>
      <span>${message}</span>
    </div>
    <button onclick="this.parentElement.remove()" class="text-slate-400 hover:text-slate-700 text-sm ml-2">&times;</button>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('opacity-0', '-translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// -------------------------------------------------------------
// 1. SETUP SERVER-SENT EVENTS (SSE) FOR REALTIME REFRESH
// -------------------------------------------------------------
function setupSSE() {
  const statusEl = document.getElementById('sse-status');
  const statusText = document.getElementById('txt-sse-status');
  const evtSource = new EventSource('/api/events/stream');

  evtSource.onopen = () => {
    statusEl.className = 'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0] shadow-2xs';
    statusText.textContent = t('sseConnected');
  };

  evtSource.onmessage = (e) => {
    try {
      fetchData();
    } catch (err) {
      console.error('Lỗi parse tin nhắn SSE:', err);
    }
  };

  evtSource.onerror = () => {
    statusEl.className = 'inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#fff1f2] text-[#be123c] border border-[#fecdd3] shadow-2xs';
    statusText.textContent = t('sseDisconnected');
  };
}

// -------------------------------------------------------------
// 2. FETCH DASHBOARD DATA FROM APIS
// -------------------------------------------------------------
async function fetchData() {
  try {
    const [articlesRes, sessionsRes, prefsRes, behaviorRes] = await Promise.all([
      fetch('/api/articles').then(r => r.json()),
      fetch('/api/sessions').then(r => r.json()),
      fetch('/api/analytics/preferences').then(r => r.json()),
      fetch('/api/analytics/behavior').then(r => r.json())
    ]);

    rawArticles = articlesRes.data || [];
    rawSessions = sessionsRes.data || [];
    preferencesData = prefsRes.preferences || [];

    updateContextualKPIs(rawArticles, rawSessions, preferencesData);
    applyFilters();
    renderCharts(rawArticles, preferencesData);
    renderBehaviorBanner(behaviorRes);
  } catch (err) {
    console.error('Lỗi lấy dữ liệu từ Server:', err);
  }
}

// ---- Behavior Dimension Config ----
const BEHAVIOR_DIMS = {
  focus: {
    vi: {
      label: 'Mức Độ Tập Trung',
      profiles: {
        FOCUSED:    { text: 'Rất tập trung',       sub: 'Hiếm khi rời khỏi trang bài đọc trong một phiên.' },
        NORMAL:     { text: 'Tập trung bình thường', sub: 'Thỉnh thoảng chuyển sang tab khác.' },
        DISTRACTED: { text: 'Dễ mất tập trung',    sub: 'Thường xuyên chuyển tab trong khi đọc.' },
        UNKNOWN:    { text: '—', sub: 'Chưa đủ dữ liệu.' }
      }
    },
    en: {
      label: 'Focus Level',
      profiles: {
        FOCUSED:    { text: 'Highly Focused',    sub: 'Rarely leaves the page mid-session.' },
        NORMAL:     { text: 'Moderately Focused', sub: 'Occasionally switches to other tabs.' },
        DISTRACTED: { text: 'Easily Distracted', sub: 'Frequently switches tabs while reading.' },
        UNKNOWN:    { text: '—', sub: 'Not enough data.' }
      }
    },
    color: { FOCUSED: '#16a34a', NORMAL: '#ca8a04', DISTRACTED: '#be123c', UNKNOWN: '#78716c' }
  },
  depth: {
    vi: {
      label: 'Độ Sâu Đọc Bài',
      profiles: {
        DEEP_READER: { text: 'Người đọc chuyên sâu',  sub: 'Dành nhiều thời gian thực sự cho mỗi bài.' },
        BALANCED:    { text: 'Đọc cân bằng',           sub: 'Kết hợp giữa đọc sâu và lướt qua.' },
        SKIMMER:     { text: 'Người lướt tin',         sub: 'Chủ yếu lướt qua các bài, ít đọc kỹ.' },
        UNKNOWN:     { text: '—', sub: 'Chưa đủ dữ liệu.' }
      }
    },
    en: {
      label: 'Reading Depth',
      profiles: {
        DEEP_READER: { text: 'Deep Reader',    sub: 'Spends meaningful time on each article.' },
        BALANCED:    { text: 'Balanced Reader', sub: 'Mix of deep reading and quick skimming.' },
        SKIMMER:     { text: 'News Skimmer',   sub: 'Tends to skim articles rather than read in full.' },
        UNKNOWN:     { text: '—', sub: 'Not enough data.' }
      }
    },
    color: { DEEP_READER: '#1d4ed8', BALANCED: '#ca8a04', SKIMMER: '#78716c', UNKNOWN: '#78716c' }
  },
  loyalty: {
    vi: {
      label: 'Độ Trung Thành Trang Báo',
      profiles: {
        LOYAL:    { text: 'Trung thành',        sub: 'Có một trang báo ưa thích rõ ràng.' },
        MODERATE: { text: 'Đa nguồn có chọn lọc', sub: 'Đọc từ nhiều nguồn nhưng có xu hướng rõ.' },
        EXPLORER: { text: 'Khám phá nhiều nguồn', sub: 'Đọc đa dạng, không gắn bó với nguồn nào.' },
        UNKNOWN:  { text: '—', sub: 'Chưa đủ dữ liệu.' }
      }
    },
    en: {
      label: 'Site Loyalty',
      profiles: {
        LOYAL:    { text: 'Loyal Reader',    sub: 'Has a clear preferred news source.' },
        MODERATE: { text: 'Selective',       sub: 'Reads from several sources with a lean.' },
        EXPLORER: { text: 'Multi-Source',    sub: 'Reads widely across many news sites.' },
        UNKNOWN:  { text: '—', sub: 'Not enough data.' }
      }
    },
    color: { LOYAL: '#7e22ce', MODERATE: '#ca8a04', EXPLORER: '#0369a1', UNKNOWN: '#78716c' }
  },
  topic: {
    vi: {
      label: 'Đa Dạng Chủ Đề',
      profiles: {
        DIVERSE:    { text: 'Sở thích đa dạng',     sub: 'Quan tâm đến nhiều lĩnh vực khác nhau.' },
        MIXED:      { text: 'Sở thích tương đối rộng', sub: 'Đọc nhiều chủ đề nhưng có chủ đề nổi trội.' },
        SPECIALIST: { text: 'Chuyên biệt',           sub: 'Tập trung vào một nhóm chủ đề nhất định.' },
        UNKNOWN:    { text: '—', sub: 'Chưa đủ dữ liệu.' }
      }
    },
    en: {
      label: 'Topic Diversity',
      profiles: {
        DIVERSE:    { text: 'Wide Interests',   sub: 'Interested in a broad range of topics.' },
        MIXED:      { text: 'Moderate Variety', sub: 'Reads across topics with a dominant one.' },
        SPECIALIST: { text: 'Specialist',       sub: 'Focuses on a specific topic cluster.' },
        UNKNOWN:    { text: '—', sub: 'Not enough data.' }
      }
    },
    color: { DIVERSE: '#0369a1', MIXED: '#ca8a04', SPECIALIST: '#15803d', UNKNOWN: '#78716c' }
  },
  efficiency: {
    vi: {
      label: 'Hiệu Quả Phiên Đọc',
      profiles: {
        EFFICIENT:   { text: 'Đọc hiệu quả cao',  sub: 'Tỷ lệ hoàn thành phiên cao, ít phân tâm.' },
        AVERAGE:     { text: 'Hiệu quả trung bình', sub: 'Hoàn thành phần lớn phiên đọc.' },
        INEFFICIENT: { text: 'Hiệu quả thấp',     sub: 'Nhiều phiên bị ngắt hoặc bỏ dở.' },
        UNKNOWN:     { text: '—', sub: 'Chưa đủ dữ liệu.' }
      }
    },
    en: {
      label: 'Session Efficiency',
      profiles: {
        EFFICIENT:   { text: 'Highly Efficient',  sub: 'High completion rate, low distraction time.' },
        AVERAGE:     { text: 'Average Efficiency', sub: 'Completes most reading sessions.' },
        INEFFICIENT: { text: 'Low Efficiency',    sub: 'Many sessions interrupted or abandoned.' },
        UNKNOWN:     { text: '—', sub: 'Not enough data.' }
      }
    },
    color: { EFFICIENT: '#16a34a', AVERAGE: '#ca8a04', INEFFICIENT: '#be123c', UNKNOWN: '#78716c' }
  }
};

function getBannerSummary(data, lang) {
  if (!data || !data.dimensions) return { text: '—', sub: '' };
  const dims = data.dimensions;
  // Pick the "headline" dimension — the one with the lowest score
  const order = ['focus', 'depth', 'efficiency', 'loyalty', 'topic'];
  let worstKey = order[0];
  let worstScore = (dims[order[0]] || {}).score ?? 100;
  order.forEach(k => {
    const s = (dims[k] || {}).score ?? 100;
    if (s < worstScore) { worstScore = s; worstKey = k; }
  });
  const dim = BEHAVIOR_DIMS[worstKey];
  const profile = (dims[worstKey] || {}).profile || 'UNKNOWN';
  const p = dim[lang].profiles[profile] || dim[lang].profiles['UNKNOWN'];
  return { text: p.text, sub: dim[lang].label + ' — ' + p.sub };
}

function renderBehaviorBanner(data) {
  window._lastBehaviorData = data;
  const banner    = document.getElementById('ai-behavior-banner');
  const profileEl = document.getElementById('ai-behavior-profile');
  const subtextEl = document.getElementById('ai-behavior-subtext');
  const scoreEl   = document.getElementById('ai-behavior-score');

  if (!banner || !data || !data.dimensions || data.total_sessions === 0) {
    if (banner) banner.style.display = 'none';
    return;
  }

  const lang = typeof currentLang !== 'undefined' ? currentLang : 'vi';
  const summary = getBannerSummary(data, lang);

  profileEl.textContent = summary.text;
  subtextEl.textContent = summary.sub;
  scoreEl.textContent   = (data.overall_score ?? '--') + '/100';
  banner.style.display  = 'flex';
}

function openBehaviorModal() {
  const data = window._lastBehaviorData;
  if (!data || !data.dimensions) return;
  const lang = typeof currentLang !== 'undefined' ? currentLang : 'vi';

  document.getElementById('bmodal-overall-profile').textContent = getBannerSummary(data, lang).text;
  document.getElementById('bmodal-overall-sub').textContent     = getBannerSummary(data, lang).sub;
  document.getElementById('bmodal-score').textContent           = (data.overall_score ?? '--') + '/100';

  const container = document.getElementById('behavior-dimensions-container');
  const dims = data.dimensions;

  const statRows = {
    focus: [
      { vi: 'Tổng lần chuyển tab',    en: 'Total tab switches',     val: dims.focus?.total_tab_switches ?? '—' },
      { vi: 'Trung bình / phiên',     en: 'Average per session',    val: (dims.focus?.avg_inactive_per_session ?? 0) + 'x' }
    ],
    depth: [
      { vi: 'TB thời gian đọc / bài', en: 'Avg read time / article', val: (dims.depth?.avg_read_seconds ?? 0) + 's' },
      { vi: 'Bài đọc sâu (>30s)',     en: 'Deep reads (>30s)',        val: dims.depth?.deep_reads ?? 0 },
      { vi: 'Bài đọc vừa (5–30s)',    en: 'Mid reads (5–30s)',        val: dims.depth?.mid_reads ?? 0 },
      { vi: 'Bài lướt qua (<5s)',     en: 'Skimmed (<5s)',            val: dims.depth?.skim_reads ?? 0 }
    ],
    loyalty: [
      { vi: 'Trang báo đọc nhiều nhất', en: 'Top source',              val: dims.loyalty?.top_domain ?? '—' },
      { vi: 'Tỷ lệ đọc trang đó',      en: 'Share of that source',    val: (dims.loyalty?.top_domain_share ?? 0) + '%' },
      { vi: 'Số trang báo đã đọc',      en: 'Distinct sites read',     val: dims.loyalty?.domain_count ?? 0 }
    ],
    topic: [
      { vi: 'Số chủ đề đã đọc',       en: 'Distinct topics read',     val: dims.topic?.unique_topics ?? 0 },
      { vi: 'Chủ đề đọc nhiều nhất',  en: 'Top topic',                val: dims.topic?.top_topic ?? '—' },
      { vi: 'Tỷ lệ chủ đề đó',        en: 'Top topic share',          val: (dims.topic?.top_topic_share ?? 0) + '%' }
    ],
    efficiency: [
      { vi: 'Tỷ lệ hoàn thành phiên', en: 'Session completion rate',  val: (dims.efficiency?.completion_rate ?? 0) + '%' },
      { vi: 'TB thời gian đọc chủ động', en: 'Avg active read time',  val: (dims.efficiency?.avg_active_seconds ?? 0) + 's' },
      { vi: 'Hiệu suất thời gian',    en: 'Time efficiency',           val: (dims.efficiency?.efficiency_ratio ?? 0) + '%' }
    ]
  };

  container.innerHTML = Object.keys(BEHAVIOR_DIMS).map(key => {
    const dim     = BEHAVIOR_DIMS[key];
    const dimData = dims[key] || {};
    const profile = dimData.profile || 'UNKNOWN';
    const score   = dimData.score   ?? 0;
    const color   = dim.color[profile] || '#78716c';
    const pText   = dim[lang].profiles[profile]?.text || '—';
    const pSub    = dim[lang].profiles[profile]?.sub  || '';
    const label   = dim[lang].label;

    const statsHtml = (statRows[key] || []).map(s => `
      <div class="flex justify-between text-xs py-1 border-b border-[#f0ece4] last:border-0">
        <span class="text-[#78716c] font-medium">${lang === 'vi' ? s.vi : s.en}</span>
        <span class="font-bold text-[#1c1917]">${s.val}</span>
      </div>`).join('');

    // Score bar
    const barW = Math.min(100, Math.max(0, score));

    return `
      <div class="bg-[#f9f6f0] border border-[#e2dcd0] rounded-xl p-4">
        <div class="flex items-center justify-between mb-2">
          <div>
            <div class="text-[10px] uppercase font-bold text-[#78716c] tracking-widest">${label}</div>
            <div class="font-bold text-sm text-[#1c1917] mt-0.5">${pText}</div>
            <div class="text-xs text-[#78716c] mt-0.5">${pSub}</div>
          </div>
          <div class="text-right ml-4 shrink-0">
            <div class="text-xl font-extrabold" style="color:${color}">${score}</div>
            <div class="text-[10px] text-[#a8a29e] font-bold">/100</div>
          </div>
        </div>
        <div class="w-full bg-[#e2dcd0] rounded-full h-1.5 mt-2">
          <div class="h-1.5 rounded-full transition-all duration-500" style="width:${barW}%; background-color:${color}"></div>
        </div>
        <div class="mt-3 space-y-0.5">${statsHtml}</div>
      </div>`;
  }).join('');

  document.getElementById('behavior-modal').classList.remove('hidden');
}

function closeBehaviorModal() {
  document.getElementById('behavior-modal').classList.add('hidden');
}

function formatTime(ms) {
  if (!ms || ms <= 0) return '0s';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

// -------------------------------------------------------------
// 3. CONTEXTUAL KPIS & PREFERENCES
// -------------------------------------------------------------
function updateContextualKPIs(articles, sessions, preferences) {
  document.getElementById('stat-total-articles').textContent = articles.length;
  document.getElementById('stat-articles-subtext').textContent = t('cardArticlesSubtext', { sessions: sessions.length });

  const totalTimeMs = articles.reduce((sum, a) => sum + (a.total_read_time_ms || 0), 0);
  document.getElementById('stat-total-time').textContent = formatTime(totalTimeMs);
  
  const avgTimeMs = sessions.length > 0 ? Math.round(totalTimeMs / sessions.length) : 0;
  document.getElementById('stat-time-subtext').textContent = t('cardTimeSubtext', { avg: formatTime(avgTimeMs) });

  let topCatName = 'N/A';
  let topCatPercent = 0;
  let topCatTimeMs = 0;

  if (preferences.length > 0) {
    const topPref = preferences[0];
    topCatName = getCategoryName(topPref.category);
    topCatPercent = topPref.percentage;
    topCatTimeMs = topPref.total_active_time_ms;
  }

  document.getElementById('stat-top-category').textContent = topCatName;
  document.getElementById('stat-category-subtext').textContent = topCatTimeMs > 0 
    ? t('cardCatSubtext', { percent: topCatPercent })
    : t('cardCatSubtextDefault');

  const domainTimeMap = {};
  articles.forEach(a => {
    domainTimeMap[a.domain] = (domainTimeMap[a.domain] || 0) + (a.total_read_time_ms || 0);
  });
  let topDomain = 'N/A';
  let maxDomainTime = 0;
  for (const [dom, time] of Object.entries(domainTimeMap)) {
    if (time > maxDomainTime) {
      maxDomainTime = time;
      topDomain = dom;
    }
  }
  document.getElementById('stat-top-domain').textContent = topDomain;
  document.getElementById('stat-domain-subtext').textContent = t('cardDomainSubtext', { time: formatTime(maxDomainTime) });
}

// -------------------------------------------------------------
// 3.5. KPI EXPANDED DETAIL MODALS
// -------------------------------------------------------------
function openKpiModal(kpiType) {
  const modalTitle = document.getElementById('kpi-modal-title');
  const modalSubtitle = document.getElementById('kpi-modal-subtitle');
  const modalBody = document.getElementById('kpi-modal-body');

  if (kpiType === 'articles') {
    modalTitle.textContent = t('kpiModalArticlesTitle');
    modalSubtitle.textContent = t('kpiModalArticlesSub');

    const totalSessions = rawSessions.length;
    const avgPerSession = totalSessions > 0 ? (rawArticles.length / totalSessions).toFixed(1) : 0;

    modalBody.innerHTML = `
      <div class="grid grid-cols-3 gap-3 mb-4">
        <div class="bg-[#f5f0e6]/60 p-3 rounded-xl border border-[#e2dcd0]">
          <p class="text-[11px] font-bold text-[#78716c] uppercase">${t('cardArticlesTitle')}</p>
          <p class="text-2xl font-brand-serif font-bold text-[#1c1917] mt-1">${rawArticles.length}</p>
        </div>
        <div class="bg-[#f5f0e6]/60 p-3 rounded-xl border border-[#e2dcd0]">
          <p class="text-[11px] font-bold text-[#78716c] uppercase">${t('thSessions')}</p>
          <p class="text-2xl font-brand-serif font-bold text-[#1c1917] mt-1">${totalSessions}</p>
        </div>
        <div class="bg-[#f5f0e6]/60 p-3 rounded-xl border border-[#e2dcd0]">
          <p class="text-[11px] font-bold text-[#78716c] uppercase">${t('kpiRatioPerSession')}</p>
          <p class="text-2xl font-brand-serif font-bold text-[#ca8a04] mt-1">~${avgPerSession}</p>
        </div>
      </div>

      <h4 class="font-bold text-xs text-[#1c1917] uppercase mb-2 tracking-wider">${t('kpiTopArticlesTitle')}</h4>
      <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
        ${rawArticles.slice(0, 10).map((art, i) => `
          <div class="flex items-center justify-between p-2.5 rounded-xl border border-[#ece6d8] bg-white hover:bg-[#f9f6f0] transition">
            <div class="flex items-center space-x-3 overflow-hidden pr-2">
              <span class="w-6 h-6 rounded-lg bg-[#1c1917] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">${i + 1}</span>
              <div class="truncate">
                <a href="${art.url}" target="_blank" class="font-bold text-xs text-[#1c1917] hover:text-[#ca8a04] truncate block">${art.title}</a>
                <span class="text-[11px] text-[#78716c]">${art.domain} • ${getCategoryName(art.ai_category)}</span>
              </div>
            </div>
            <div class="text-right flex-shrink-0">
              <span class="text-xs font-bold text-[#15803d] block">${formatTime(art.total_read_time_ms)}</span>
              <span class="text-[10px] text-[#78716c]">${t('kpiSessionsCount', { count: art.total_sessions })}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  } else if (kpiType === 'time') {
    modalTitle.textContent = t('kpiModalTimeTitle');
    modalSubtitle.textContent = t('kpiModalTimeSub');

    const totalTimeMs = rawArticles.reduce((sum, a) => sum + (a.total_read_time_ms || 0), 0);
    const avgTimeMs = rawSessions.length > 0 ? Math.round(totalTimeMs / rawSessions.length) : 0;
    const maxTimeMs = rawArticles.length > 0 ? Math.max(...rawArticles.map(a => a.total_read_time_ms || 0)) : 0;

    modalBody.innerHTML = `
      <div class="grid grid-cols-3 gap-3 mb-4">
        <div class="bg-[#f0fdf4] p-3 rounded-xl border border-[#bbf7d0]">
          <p class="text-[11px] font-bold text-[#15803d] uppercase">${t('cardTimeTitle')}</p>
          <p class="text-2xl font-brand-serif font-bold text-[#15803d] mt-1">${formatTime(totalTimeMs)}</p>
        </div>
        <div class="bg-[#f5f0e6]/60 p-3 rounded-xl border border-[#e2dcd0]">
          <p class="text-[11px] font-bold text-[#78716c] uppercase">${t('kpiAvgPerSession')}</p>
          <p class="text-2xl font-brand-serif font-bold text-[#1c1917] mt-1">${formatTime(avgTimeMs)}</p>
        </div>
        <div class="bg-[#fefce8] p-3 rounded-xl border border-[#fef08a]">
          <p class="text-[11px] font-bold text-[#ca8a04] uppercase">${t('kpiMaxReadTime')}</p>
          <p class="text-2xl font-brand-serif font-bold text-[#ca8a04] mt-1">${formatTime(maxTimeMs)}</p>
        </div>
      </div>

      <h4 class="font-bold text-xs text-[#1c1917] uppercase mb-2 tracking-wider">${t('kpiTimeDistribution')}</h4>
      <div class="p-4 bg-[#f9f6f0] rounded-xl border border-[#ece6d8] space-y-3">
        <div>
          <div class="flex justify-between text-xs font-bold text-[#1c1917] mb-1">
            <span>${t('kpiActiveReadTimeLabel')}</span>
            <span>100%</span>
          </div>
          <div class="w-full bg-[#e2dcd0] h-3 rounded-full overflow-hidden">
            <div class="bg-[#15803d] h-full rounded-full" style="width: 100%"></div>
          </div>
        </div>
        <p class="text-xs text-[#78716c] italic">${t('kpiTimeAlgorithmExp')}</p>
      </div>
    `;
  } else if (kpiType === 'category') {
    modalTitle.textContent = t('kpiModalCategoryTitle');
    modalSubtitle.textContent = t('kpiModalCategorySub');

    modalBody.innerHTML = `
      <div class="space-y-3 max-h-80 overflow-y-auto pr-1">
        ${preferencesData.map(pref => {
          const catName = getCategoryName(pref.category);
          const percent = pref.percentage;
          const timeFormatted = formatTime(pref.total_active_time_ms);

          return `
            <div class="p-3 bg-[#f5f0e6]/40 rounded-xl border border-[#e2dcd0] space-y-1.5">
              <div class="flex justify-between items-center text-xs font-bold">
                <span class="text-[#1c1917] flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-[#ca8a04]"></span> ${catName}
                </span>
                <span class="text-[#ca8a04] font-mono">${percent}% (${timeFormatted})</span>
              </div>
              <div class="w-full bg-[#e2dcd0] h-2.5 rounded-full overflow-hidden">
                <div class="bg-[#ca8a04] h-full rounded-full transition-all duration-500" style="width: ${percent}%"></div>
              </div>
              <p class="text-[11px] text-[#78716c] font-medium">${t('kpiCategoryCount', { count: pref.article_count })}</p>
            </div>
          `;
        }).join('')}
      </div>
    `;
  } else if (kpiType === 'domain') {
    modalTitle.textContent = t('kpiModalDomainTitle');
    modalSubtitle.textContent = t('kpiModalDomainSub');

    const domainStats = {};
    rawArticles.forEach(a => {
      if (!domainStats[a.domain]) {
        domainStats[a.domain] = { domain: a.domain, timeMs: 0, articles: 0, sessions: 0 };
      }
      domainStats[a.domain].timeMs += (a.total_read_time_ms || 0);
      domainStats[a.domain].articles += 1;
      domainStats[a.domain].sessions += (a.total_sessions || 0);
    });

    const domainList = Object.values(domainStats).sort((a, b) => b.timeMs - a.timeMs);
    const totalTimeMs = domainList.reduce((sum, d) => sum + d.timeMs, 0);

    modalBody.innerHTML = `
      <div class="space-y-3 max-h-80 overflow-y-auto pr-1">
        ${domainList.map((d, i) => {
          const percent = totalTimeMs > 0 ? Math.round((d.timeMs / totalTimeMs) * 100) : 0;
          return `
            <div class="p-3.5 bg-white rounded-xl border border-[#e2dcd0] flex items-center justify-between hover:bg-[#f9f6f0] transition">
              <div class="flex items-center space-x-3">
                <span class="w-7 h-7 rounded-xl bg-[#1c1917] text-white text-xs font-bold flex items-center justify-center">${i + 1}</span>
                <div>
                  <h5 class="font-bold text-xs text-[#1c1917]">${d.domain}</h5>
                  <p class="text-[11px] text-[#78716c]">${t('kpiDomainSub', { articles: d.articles, sessions: d.sessions })}</p>
                </div>
              </div>
              <div class="text-right">
                <span class="font-bold text-xs text-[#4338ca] block">${formatTime(d.timeMs)}</span>
                <span class="text-[11px] text-[#78716c] font-semibold">${t('kpiTotalTimeShare', { percent: percent })}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  document.getElementById('kpi-detail-modal').classList.remove('hidden');
}

function closeKpiModal() {
  document.getElementById('kpi-detail-modal').classList.add('hidden');
}

// -------------------------------------------------------------
// 4. TÌM KIẾM, LỌC VÀ SẮP XẾP TẬP DỮ LIỆU
// -------------------------------------------------------------
function applyFilters() {
  const searchTerm = (document.getElementById('search-input')?.value || '').toLowerCase().trim();
  const domainFilter = document.getElementById('domain-filter')?.value || '';
  const categoryFilter = document.getElementById('category-filter')?.value || '';
  
  const sortBy = document.getElementById('sort-select')?.value || 'latest';

  filteredArticles = rawArticles.filter(art => {
    const matchSearch = !searchTerm || 
      (art.title && art.title.toLowerCase().includes(searchTerm)) ||
      (art.url && art.url.toLowerCase().includes(searchTerm)) ||
      (art.content && art.content.toLowerCase().includes(searchTerm)) ||
      (art.ai_summary && art.ai_summary.toLowerCase().includes(searchTerm));
    
    const matchDomain = !domainFilter || art.domain === domainFilter;
    const matchCategory = !categoryFilter || art.ai_category === categoryFilter;
    

    return matchSearch && matchDomain && matchCategory;
  });

  if (sortBy === 'most_read') {
    filteredArticles.sort((a, b) => (b.total_read_time_ms || 0) - (a.total_read_time_ms || 0));
  } else if (sortBy === 'most_sessions') {
    filteredArticles.sort((a, b) => (b.total_sessions || 0) - (a.total_sessions || 0));
  } else {
    filteredArticles.sort((a, b) => new Date(b.last_read_at) - new Date(a.last_read_at));
  }

  filteredSessions = rawSessions.filter(s => {
    const matchSearch = !searchTerm ||
      (s.title && s.title.toLowerCase().includes(searchTerm)) ||
      (s.url && s.url.toLowerCase().includes(searchTerm)) ||
      (s.session_id && s.session_id.toLowerCase().includes(searchTerm));

    const matchDomain = !domainFilter || s.domain === domainFilter;
    return matchSearch && matchDomain;
  });

  articlePage = 1;
  sessionPage = 1;

  renderArticlesPage();
  renderSessionsPage();
}

// -------------------------------------------------------------
// 5. RENDER ARTICLES TABLE WITH PAGINATION
// -------------------------------------------------------------
function renderArticlesPage() {
  const tbody = document.getElementById('articles-table-body');
  const paginationInfo = document.getElementById('articles-pagination-info');
  const paginationBtns = document.getElementById('articles-pagination-btns');

  const total = filteredArticles.length;
  if (total === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-12 text-[#78716c]">
          <i class="fa-solid fa-folder-open text-3xl mb-2 text-[#d6cebe] block"></i>
          <p class="font-medium text-xs">${t('noArticles')}</p>
        </td>
      </tr>`;
    paginationInfo.textContent = t('showingArticles', { start: 0, end: 0, total: 0 });
    paginationBtns.innerHTML = '';
    return;
  }

  const totalPages = Math.ceil(total / articleLimit);
  if (articlePage > totalPages) articlePage = totalPages;

  const startIdx = (articlePage - 1) * articleLimit;
  const endIdx = Math.min(startIdx + articleLimit, total);
  const pageItems = filteredArticles.slice(startIdx, endIdx);

  tbody.innerHTML = pageItems.map(art => {
    const colorPalettes = [
      'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]',
      'bg-[#f0fdf4] text-[#15803d] border-[#bbf7d0]',
      'bg-[#fdf2f8] text-[#be185d] border-[#fbcfe8]',
      'bg-[#fefce8] text-[#ca8a04] border-[#fef08a]',
      'bg-[#f5f3ff] text-[#6d28d9] border-[#ddd6fe]',
      'bg-[#f0fdfa] text-[#0f766e] border-[#ccfbf1]',
      'bg-[#fff1f2] text-[#be123c] border-[#fecdd3]',
      'bg-[#ecfdf5] text-[#047857] border-[#a7f3d0]',
      'bg-[#faf5ff] text-[#7e22ce] border-[#e9d5ff]',
      'bg-[#f0f9ff] text-[#0369a1] border-[#bae6fd]'
    ];
    let hash = 0;
    const catStr = art.ai_category || '';
    for (let i = 0; i < catStr.length; i++) hash = catStr.charCodeAt(i) + ((hash << 5) - hash);
    const categoryBadgeColor = colorPalettes[Math.abs(hash) % colorPalettes.length];

    return `
      <tr class="hover:bg-[#f5f0e6]/40 transition duration-150">
        <td class="p-3">
          <a href="${art.url}" target="_blank" class="font-bold text-[#1c1917] hover:text-[#ca8a04] line-clamp-1 block transition">
            ${art.title || art.url}
          </a>
          <span class="text-[11px] text-[#78716c] block truncate max-w-md mt-0.5">${art.url}</span>
        </td>
        <td class="p-3">
          <span class="inline-block px-2.5 py-1 rounded-lg bg-[#f4efe4] border border-[#e2dcd0] text-xs font-semibold text-[#44403c] whitespace-nowrap">
            ${art.domain}
          </span>
        </td>
        <td class="p-3">
          <span class="inline-block px-2.5 py-1 rounded-lg text-xs font-bold border ${categoryBadgeColor} whitespace-nowrap">
            ${getCategoryName(art.ai_category)}
          </span>
        </td>
        <td class="p-3 max-w-sm">
          <p class="text-xs text-[#57534e] line-clamp-2 italic bg-[#f5f0e6]/50 p-2.5 rounded-xl border border-[#e2dcd0]/60 font-medium">
            "${art.ai_summary || t('noSummary')}"
          </p>
        </td>
        <td class="p-3 font-bold text-center text-[#1c1917]">${art.total_sessions}</td>
        <td class="p-3 font-bold text-[#15803d]">${formatTime(art.total_read_time_ms)}</td>
      </tr>
    `;
  }).join('');

  paginationInfo.textContent = t('showingArticles', { start: startIdx + 1, end: endIdx, total: total });

  let btnsHtml = `
    <button onclick="changeArticlePage(${articlePage - 1})" ${articlePage === 1 ? 'disabled' : ''} class="px-3 py-1 rounded-lg border border-[#e2dcd0] bg-white text-[#44403c] hover:bg-[#f5f0e6] disabled:opacity-40 disabled:cursor-not-allowed font-medium text-xs">
      <i class="fa-solid fa-chevron-left"></i> ${t('btnPrev')}
    </button>
  `;

  for (let i = 1; i <= totalPages; i++) {
    btnsHtml += `
      <button onclick="changeArticlePage(${i})" class="px-3 py-1 rounded-lg text-xs font-bold ${i === articlePage ? 'bg-[#1c1917] text-white shadow-2xs' : 'bg-white border border-[#e2dcd0] text-[#44403c] hover:bg-[#f5f0e6]'}">
        ${i}
      </button>
    `;
  }

  btnsHtml += `
    <button onclick="changeArticlePage(${articlePage + 1})" ${articlePage === totalPages ? 'disabled' : ''} class="px-3 py-1 rounded-lg border border-[#e2dcd0] bg-white text-[#44403c] hover:bg-[#f5f0e6] disabled:opacity-40 disabled:cursor-not-allowed font-medium text-xs">
      ${t('btnNext')} <i class="fa-solid fa-chevron-right"></i>
    </button>
  `;

  paginationBtns.innerHTML = btnsHtml;
}

function changeArticlePage(newPage) {
  articlePage = newPage;
  renderArticlesPage();
}

// -------------------------------------------------------------
// 6. RENDER SESSIONS TABLE WITH PAGINATION
// -------------------------------------------------------------
function renderSessionsPage() {
  const tbody = document.getElementById('sessions-table-body');
  const paginationInfo = document.getElementById('sessions-pagination-info');
  const paginationBtns = document.getElementById('sessions-pagination-btns');

  const total = filteredSessions.length;
  if (total === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-12 text-[#78716c]">
          <i class="fa-solid fa-list-check text-3xl mb-2 text-[#d6cebe] block"></i>
          <p class="font-medium text-xs">${t('noSessions')}</p>
        </td>
      </tr>`;
    paginationInfo.textContent = t('showingSessions', { start: 0, end: 0, total: 0 });
    paginationBtns.innerHTML = '';
    return;
  }

  const totalPages = Math.ceil(total / sessionLimit);
  if (sessionPage > totalPages) sessionPage = totalPages;

  const startIdx = (sessionPage - 1) * sessionLimit;
  const endIdx = Math.min(startIdx + sessionLimit, total);
  const pageItems = filteredSessions.slice(startIdx, endIdx);

  const dateLocale = currentLang === 'vi' ? 'vi-VN' : 'en-US';

  tbody.innerHTML = pageItems.map(s => {
    const startTimeStr = new Date(s.start_time).toLocaleString(dateLocale);
    const isCompleted = s.status === 'COMPLETED';

    return `
      <tr class="hover:bg-[#f5f0e6]/40 transition duration-150">
        <td class="p-3 font-mono text-xs text-[#78716c] font-medium">${s.session_id.substring(0, 18)}...</td>
        <td class="p-3">
          <p class="font-bold text-[#1c1917] line-clamp-1 max-w-xs">${s.title}</p>
        </td>
        <td class="p-3 text-xs font-medium text-[#78716c]">${s.domain}</td>
        <td class="p-3 text-xs text-[#78716c]">${startTimeStr}</td>
        <td class="p-3 font-bold text-[#15803d]">${formatTime(s.total_active_time_ms)}</td>
        <td class="p-3">
          <span class="px-2.5 py-1 rounded-lg text-xs font-bold ${isCompleted ? 'bg-[#f4efe4] text-[#57534e] border border-[#e2dcd0]' : 'bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0] animate-pulse'}">
            ${isCompleted ? t('statusCompleted') : t('statusActive')}
          </span>
        </td>
        <td class="p-3">
          <button onclick="viewSessionTimeline('${s.session_id}')" class="bg-[#f4efe4] hover:bg-[#1c1917] text-[#1c1917] hover:text-white px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 border border-[#e2dcd0] hover:border-[#1c1917]">
            <i class="fa-solid fa-timeline"></i> ${t('btnViewLog')}
          </button>
        </td>
      </tr>
    `;
  }).join('');

  paginationInfo.textContent = t('showingSessions', { start: startIdx + 1, end: endIdx, total: total });

  let btnsHtml = `
    <button onclick="changeSessionPage(${sessionPage - 1})" ${sessionPage === 1 ? 'disabled' : ''} class="px-3 py-1 rounded-lg border border-[#e2dcd0] bg-white text-[#44403c] hover:bg-[#f5f0e6] disabled:opacity-40 disabled:cursor-not-allowed font-medium text-xs">
      <i class="fa-solid fa-chevron-left"></i> ${t('btnPrev')}
    </button>
  `;

  for (let i = 1; i <= totalPages; i++) {
    btnsHtml += `
      <button onclick="changeSessionPage(${i})" class="px-3 py-1 rounded-lg text-xs font-bold ${i === sessionPage ? 'bg-[#1c1917] text-white shadow-2xs' : 'bg-white border border-[#e2dcd0] text-[#44403c] hover:bg-[#f5f0e6]'}">
        ${i}
      </button>
    `;
  }

  btnsHtml += `
    <button onclick="changeSessionPage(${sessionPage + 1})" ${sessionPage === totalPages ? 'disabled' : ''} class="px-3 py-1 rounded-lg border border-[#e2dcd0] bg-white text-[#44403c] hover:bg-[#f5f0e6] disabled:opacity-40 disabled:cursor-not-allowed font-medium text-xs">
      ${t('btnNext')} <i class="fa-solid fa-chevron-right"></i>
    </button>
  `;

  paginationBtns.innerHTML = btnsHtml;
}

function changeSessionPage(newPage) {
  sessionPage = newPage;
  renderSessionsPage();
}

// -------------------------------------------------------------
// 7. EVENT TIMELINE MODAL
// -------------------------------------------------------------
async function viewSessionTimeline(sessionId) {
  try {
    const res = await fetch(`/api/sessions/${sessionId}`).then(r => r.json());
    if (!res || !res.session) return;

    document.getElementById('modal-session-title').textContent = `${t('modalTitle')}: ${res.session.title}`;
    document.getElementById('modal-session-subtitle').textContent = `Session ID: ${sessionId} | Website: ${res.session.domain}`;

    const timelineContainer = document.getElementById('modal-timeline-content');
    const events = res.timeline || [];

    if (events.length === 0) {
      timelineContainer.innerHTML = `<p class="text-[#78716c] text-center py-4 font-medium">${t('noEvents')}</p>`;
    } else {
      const badgeStyle = {
        'PAGE_ENTER': 'bg-[#1c1917] text-white',
        'PAGE_ACTIVE': 'bg-[#16a34a] text-white',
        'PAGE_INACTIVE': 'bg-[#ca8a04] text-white',
        'PAGE_LEAVE': 'bg-[#dc2626] text-white'
      };

      const dateLocale = currentLang === 'vi' ? 'vi-VN' : 'en-US';

      timelineContainer.innerHTML = `
        <div class="relative border-l-2 border-[#e2dcd0] ml-4 space-y-5 py-2">
          ${events.slice().reverse().map(evt => {
            const timeStr = new Date(evt.timestamp).toLocaleTimeString(dateLocale);
            return `
              <div class="relative pl-6">
                <div class="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full ${badgeStyle[evt.event_type] || 'bg-[#78716c]'} border-2 border-white shadow-xs"></div>
                <div class="bg-[#f5f0e6]/60 p-3.5 rounded-xl border border-[#e2dcd0] shadow-2xs">
                  <div class="flex justify-between items-center mb-1">
                    <span class="font-bold text-[11px] px-2 py-0.5 rounded-md ${badgeStyle[evt.event_type]}">${evt.event_type}</span>
                    <span class="text-xs font-mono font-semibold text-[#78716c]">${timeStr}</span>
                  </div>
                  <p class="text-xs text-[#78716c] font-mono mt-1">Event ID: ${evt.event_id}</p>
                  ${evt.active_duration_ms > 0 ? `<p class="text-xs text-[#15803d] font-bold mt-1">${t('accumulatedRead', { time: formatTime(evt.active_duration_ms) })}</p>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    document.getElementById('timeline-modal').classList.remove('hidden');
  } catch (err) {
    console.error('Lỗi xem timeline:', err);
  }
}

function closeModal() {
  document.getElementById('timeline-modal').classList.add('hidden');
}

// -------------------------------------------------------------
// 8. CHARTS (CHART.JS - DIID CORPORATE PALETTE)
// -------------------------------------------------------------
function renderCharts(articles, preferences = []) {
  const domainTimeMap = {};
  articles.forEach(a => {
    domainTimeMap[a.domain] = (domainTimeMap[a.domain] || 0) + Math.round((a.total_read_time_ms || 0) / 1000);
  });

  const domainLabels = Object.keys(domainTimeMap);
  const domainValues = Object.values(domainTimeMap);

  const ctxDomain = document.getElementById('domainChart').getContext('2d');
  if (domainChartInstance) domainChartInstance.destroy();

  domainChartInstance = new Chart(ctxDomain, {
    type: 'doughnut',
    data: {
      labels: domainLabels.length ? domainLabels : ['N/A'],
      datasets: [{
        data: domainValues.length ? domainValues : [1],
        backgroundColor: ['#1c1917', '#ca8a04', '#2563eb', '#16a34a', '#9333ea', '#dc2626'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#44403c', font: { family: 'Plus Jakarta Sans', weight: '600', size: 12 } } }
      }
    }
  });

  const catLabels = preferences.length ? preferences.map(p => getCategoryName(p.category)) : ['N/A'];
  const catValues = preferences.length ? preferences.map(p => Math.round((p.total_active_time_ms || 0) / 1000)) : [0];

  const ctxCat = document.getElementById('categoryChart').getContext('2d');
  if (categoryChartInstance) categoryChartInstance.destroy();

  categoryChartInstance = new Chart(ctxCat, {
    type: 'bar',
    data: {
      labels: catLabels,
      datasets: [{
        label: t('chartCategoryYLabel'),
        data: catValues,
        backgroundColor: '#ca8a04',
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { ticks: { color: '#57534e', font: { family: 'Plus Jakarta Sans', weight: '600' } }, grid: { display: false } },
        y: { ticks: { color: '#57534e', font: { family: 'Plus Jakarta Sans', weight: '600' } }, grid: { color: '#ece6d8' } }
      },
      plugins: {
        legend: { display: false }
      }
    }
  });
}

// -------------------------------------------------------------
// 9. TAB NAVIGATION & WEBSITE CONFIGS (FULL CRUD & PRO MODALS)
// -------------------------------------------------------------
function switchTab(tabName) {
  activeTab = tabName;
  ['articles', 'sessions', 'config'].forEach(tName => {
    const btn = document.getElementById(`tab-btn-${tName}`);
    const view = document.getElementById(`tab-view-${tName}`);
    if (tName === tabName) {
      btn.className = 'px-4 py-1.5 text-xs font-bold rounded-lg bg-[#1c1917] text-white shadow-2xs transition';
      view.classList.remove('hidden');
    } else {
      btn.className = 'px-4 py-1.5 text-xs font-bold rounded-lg text-[#57534e] hover:text-[#1c1917] transition';
      view.classList.add('hidden');
    }
  });

  const toolbarControls = document.getElementById('toolbar-controls');
  if (tabName === 'config') {
    toolbarControls.classList.add('hidden');
    fetchWebsiteConfigs();
  } else {
    toolbarControls.classList.remove('hidden');
  }
}

async function fetchWebsiteConfigs() {
  try {
    const res = await fetch('/api/config/websites').then(r => r.json());
    rawConfigs = res.data || [];
    renderWebsiteConfigs();
    populateDropdownOptions();
  } catch (err) {
    console.error('Lỗi lấy cấu hình website:', err);
  }
}

function renderWebsiteConfigs() {
  const container = document.getElementById('website-config-list');
  if (rawConfigs.length === 0) {
    container.innerHTML = `<p class="text-[#78716c] text-xs font-medium col-span-3 py-4 text-center">Chưa có cấu hình trang web nào.</p>`;
    return;
  }

  container.innerHTML = rawConfigs.map(c => {
    const safeDomain = c.domain.replace(/'/g, "\\'");
    return `
      <div class="bg-[#f5f0e6]/50 p-4 rounded-xl border border-[#e2dcd0] shadow-2xs flex flex-col justify-between hover:shadow-xs transition">
        <div>
          <div class="flex items-center justify-between mb-2">
            <span class="font-bold text-xs text-[#1c1917] font-brand-serif text-sm">${c.name}</span>
            <span class="text-[11px] bg-[#f0fdf4] text-[#15803d] border border-[#bbf7d0] px-2 py-0.5 rounded font-mono font-semibold">${c.domain}</span>
          </div>
          <p class="text-xs text-[#57534e] mt-1"><strong>Title Selector:</strong> <code class="text-[#ca8a04] font-semibold">${c.title_selector || t('defaultSelector')}</code></p>
          <p class="text-xs text-[#57534e] mt-0.5"><strong>Content Selector:</strong> <code class="text-[#ca8a04] font-semibold">${c.content_selector || t('defaultSelector')}</code></p>
        </div>
        <div class="flex items-center justify-end space-x-2 mt-3 pt-2 border-t border-[#ece6d8]">
          <button onclick="editWebsiteConfig(${c.id})" class="px-2.5 py-1 rounded-lg bg-white text-[#1c1917] border border-[#d6cebe] hover:bg-[#1c1917] hover:text-white transition font-bold text-xs flex items-center gap-1">
            <i class="fa-solid fa-pen-to-square text-[10px]"></i> ${t('btnEdit')}
          </button>
          <button onclick="deleteWebsiteConfig(${c.id}, '${safeDomain}')" class="px-2.5 py-1 rounded-lg bg-[#fff1f2] text-[#be123c] border border-[#fecdd3] hover:bg-[#be123c] hover:text-white transition font-bold text-xs flex items-center gap-1">
            <i class="fa-solid fa-trash text-[10px]"></i> ${t('btnDelete')}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function editWebsiteConfig(id) {
  const config = rawConfigs.find(c => c.id === id);
  if (!config) return;

  editingConfigId = id;
  document.getElementById('cfg-domain').value = config.domain;
  document.getElementById('cfg-name').value = config.name;
  document.getElementById('cfg-title-sel').value = config.title_selector || '';
  document.getElementById('cfg-content-sel').value = config.content_selector || '';

  document.getElementById('txt-btn-save-cfg').textContent = t('btnUpdateConfig');
  document.getElementById('icon-cfg-submit').className = 'fa-solid fa-pen-to-square mr-1.5';
  document.getElementById('btn-cancel-edit').classList.remove('hidden');

  document.getElementById('config-form').scrollIntoView({ behavior: 'smooth' });
}

function cancelConfigEdit() {
  editingConfigId = null;
  document.getElementById('config-form').reset();
  document.getElementById('txt-btn-save-cfg').textContent = t('btnSaveConfig');
  document.getElementById('icon-cfg-submit').className = 'fa-solid fa-plus mr-1.5';
  document.getElementById('btn-cancel-edit').classList.add('hidden');
}

async function saveWebsiteConfig(e) {
  e.preventDefault();
  const domain = document.getElementById('cfg-domain').value.trim();
  const name = document.getElementById('cfg-name').value.trim();
  const title_selector = document.getElementById('cfg-title-sel').value.trim();
  const content_selector = document.getElementById('cfg-content-sel').value.trim();

  try {
    const res = await fetch('/api/config/websites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain, name, title_selector, content_selector })
    }).then(r => r.json());

    showToast(res.message || t('saveSuccess'), 'success');
    cancelConfigEdit();
    fetchWebsiteConfigs();
  } catch (err) {
    showToast(t('saveError'), 'error');
  }
}

async function restoreDefaultWebsiteConfigs() {
  try {
    const res = await fetch('/api/config/websites/restore-defaults', { method: 'POST' }).then(r => r.json());
    showToast(res.message || t('restoreSuccess'), 'success');
    fetchWebsiteConfigs();
  } catch (err) {
    showToast(t('restoreError'), 'error');
  }
}

// -------------------------------------------------------------
// 10. PROFESSIONAL CUSTOM DELETE MODAL LOGIC
// -------------------------------------------------------------
function deleteWebsiteConfig(id, domain) {
  pendingDeleteId = id;
  document.getElementById('txt-delete-modal-sub').textContent = t('deleteModalSub', { domain });

  const confirmBtn = document.getElementById('btn-confirm-delete-action');
  confirmBtn.onclick = () => executeDeleteWebsiteConfig(id);

  document.getElementById('delete-confirm-modal').classList.remove('hidden');
}

function closeDeleteModal() {
  pendingDeleteId = null;
  document.getElementById('delete-confirm-modal').classList.add('hidden');
}

async function executeDeleteWebsiteConfig(id) {
  try {
    const res = await fetch(`/api/config/websites/${id}`, {
      method: 'DELETE'
    }).then(r => r.json());

    closeDeleteModal();
    showToast(res.message || t('deleteSuccess'), 'success');

    if (editingConfigId === id) cancelConfigEdit();
    fetchWebsiteConfigs();
  } catch (err) {
    closeDeleteModal();
    showToast(t('deleteError'), 'error');
  }
}


function getCategoryName(cat) {
  if (!cat) return 'Khác';
  // Nếu đang ở tiếng Việt, thì bản thân cat (Vn) là chuẩn nhất
  if (typeof currentLang !== 'undefined' && currentLang === 'en') {
    const mapToEn = {
      'Pháp luật': 'Law',
      'Kinh doanh': 'Business',
      'Công nghệ': 'Technology',
      'Xe': 'Vehicles',
      'Du lịch': 'Travel',
      'Nhịp sống trẻ': 'Youth',
      'Văn hóa': 'Culture',
      'Giải trí': 'Entertainment',
      'Thể thao': 'Sports',
      'Giáo dục': 'Education',
      'Bất động sản': 'Real Estate',
      'Sức khỏe': 'Health',
      'Đời sống': 'Life',
      'Góc nhìn': 'Perspectives',
      'Thời sự': 'News',
      'Khác': 'Others'
    };
    return mapToEn[cat] || cat;
  }
  return cat;
}

function renderCategoryChart(preferences) {
  const catLabels = preferences.length ? preferences.map(p => getCategoryName(p.category)) : ['N/A'];
  const catValues = preferences.length ? preferences.map(p => Math.round(p.total_active_time_ms / 1000)) : [1];

  const ctxCat = document.getElementById('categoryChart').getContext('2d');
  if (categoryChartInstance) categoryChartInstance.destroy();

  categoryChartInstance = new Chart(ctxCat, {
    type: 'pie',
    data: {
      labels: catLabels,
      datasets: [{
        data: catValues,
        backgroundColor: ['#ca8a04', '#16a34a', '#2563eb', '#9333ea', '#dc2626', '#ea580c', '#475569', '#1c1917'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right', labels: { font: { family: 'Plus Jakarta Sans', size: 11 } } }
      }
    }
  });
}

