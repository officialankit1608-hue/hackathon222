/* ============================================================
   VINXA WEB — Combined JavaScript
   = storage.js + app.js + auth.js + recording.js
   + transcription.js + meetings.js + notes.js + analytics.js

   Loading order matters:
     1) Storage        (data layer — used by everyone)
     2) App helpers    (toasts, modals, format, auth guard)
     3) Recorder       (MediaRecorder — recording page only)
     4) Transcription  (Web Speech API — recording page only)
     5) Page init functions (called by each HTML page)
   ============================================================ */
'use strict';

/* ============================================================
   1. STORAGE LAYER
   LocalStorage helpers + sample data seeding
   ============================================================ */
const Storage = (() => {
  const KEYS = {
    USER: 'vinxa_user',
    MEETINGS: 'vinxa_meetings',
    SETTINGS: 'vinxa_settings',
    SEEDED: 'vinxa_seeded'
  };

  // ---------- Generic helpers ----------
  function get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.error('Storage read error:', e);
      return fallback;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage write error:', e);
      return false;
    }
  }

  function remove(key) {
    localStorage.removeItem(key);
  }

  function clearAll() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  }

  // ---------- User ----------
  function getUser() { return get(KEYS.USER, null); }
  function setUser(user) { set(KEYS.USER, user); }
  function logout() { remove(KEYS.USER); }
  function isLoggedIn() { return !!getUser(); }

  // ---------- Settings ----------
  function getSettings() {
    return get(KEYS.SETTINGS, {
      theme: 'dark',
      language: 'en-US',
      notifications: true,
      autoTranscribe: true,
      defaultMode: 'microphone'
    });
  }
  function saveSettings(settings) { set(KEYS.SETTINGS, settings); }

  // ---------- Meetings ----------
  function getMeetings() { return get(KEYS.MEETINGS, []); }
  function saveMeetings(meetings) { set(KEYS.MEETINGS, meetings); }
  function getMeeting(id) { return getMeetings().find(m => m.id === id) || null; }

  function addMeeting(meeting) {
    const meetings = getMeetings();
    meetings.unshift(meeting);
    saveMeetings(meetings);
    return meeting;
  }

  function updateMeeting(id, updates) {
    const meetings = getMeetings();
    const idx = meetings.findIndex(m => m.id === id);
    if (idx === -1) return null;
    meetings[idx] = { ...meetings[idx], ...updates };
    saveMeetings(meetings);
    return meetings[idx];
  }

  function deleteMeeting(id) {
    saveMeetings(getMeetings().filter(m => m.id !== id));
  }

  function generateId() {
    return 'mtg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
  }

  // ---------- Seed sample data ----------
  function seedSampleData() {
    if (get(KEYS.SEEDED)) return;

    const now = Date.now();
    const day = 86400000;

    const samples = [
      {
        id: generateId(),
        title: 'Product Roadmap Q4 Planning',
        date: new Date(now - day * 1).toISOString(),
        duration: 2840,
        summary: 'The team aligned on Q4 priorities focusing on AI transcription accuracy, mobile responsiveness, and enterprise SSO integration. Frontend work was assigned to the design team with a mid-quarter milestone. Pricing discussion concluded with a freemium-first approach.',
        decisions: [
          'Adopt freemium-first pricing model with Pro tier at $12/month',
          'Prioritize SSO integration for enterprise customers by November',
          'Ship mobile-responsive dashboard before Q4 release'
        ],
        actionItems: [
          { text: 'Finalize pricing page copy', owner: 'Priya', done: false },
          { text: 'Design mobile dashboard mockups', owner: 'Arjun', done: true },
          { text: 'Set up SSO test environment', owner: 'Meera', done: false },
          { text: 'Prepare Q4 demo for investors', owner: 'Karan', done: false }
        ],
        followUps: [
          'What is our target conversion rate for the free tier?',
          'Do we need legal review of the new pricing terms?',
          'Which SSO provider should we integrate first?'
        ],
        keyPoints: [
          'Transcription accuracy is the top differentiator vs competitors',
          'Users want browser-tab recording more than file upload',
          'Enterprise pipeline has 3 warm leads expecting SSO'
        ],
        highlights: [
          { time: 45, text: 'Pricing decision: freemium first' },
          { time: 610, text: 'SSO is blocking enterprise deals' },
          { time: 1820, text: 'Mobile dashboard must ship before Q4' }
        ],
        transcript: [
          { speaker: 'Speaker 1', time: 0, text: 'Welcome everyone. Today we are aligning on the Q4 product roadmap and pricing strategy.' },
          { speaker: 'Speaker 2', time: 12, text: 'Thanks. From user research, transcription accuracy is the single biggest factor for retention.' },
          { speaker: 'Speaker 1', time: 45, text: 'Agreed. So let us lock in freemium-first pricing. Pro tier at twelve dollars a month.' },
          { speaker: 'Speaker 3', time: 120, text: 'Enterprise deals are stalled because they need SSO. We should prioritize that.' },
          { speaker: 'Speaker 2', time: 610, text: 'SSO is a hard blocker for all three of our enterprise pipeline leads right now.' },
          { speaker: 'Speaker 1', time: 1820, text: 'Okay. Final decision: mobile-responsive dashboard must ship before the Q4 release.' }
        ]
      },
      {
        id: generateId(),
        title: 'Frontend Sprint Review',
        date: new Date(now - day * 3).toISOString(),
        duration: 1920,
        summary: 'Sprint review of the frontend work. The team demoed the new recording studio, live transcript panel, and shareable notes view. Two minor bugs were found in the audio waveform rendering on Safari. Next sprint focuses on analytics charts and settings.',
        decisions: [
          'Ship recording studio to beta testers this week',
          'Defer Safari waveform fix to next sprint',
          'Adopt Chart.js for analytics dashboards'
        ],
        actionItems: [
          { text: 'Fix Safari waveform bug', owner: 'Arjun', done: false },
          { text: 'Write beta tester onboarding doc', owner: 'Priya', done: true },
          { text: 'Integrate Chart.js analytics page', owner: 'Meera', done: false }
        ],
        followUps: [
          'How many beta testers do we have access to?',
          'Do we need a fallback for browsers without Web Speech API?'
        ],
        keyPoints: [
          'Recording studio demo went well with stakeholders',
          'Safari has issues with the animated waveform canvas',
          'Beta testers will be seeded next Monday'
        ],
        highlights: [
          { time: 200, text: 'Recording studio demo approved' },
          { time: 900, text: 'Safari waveform bug found' }
        ],
        transcript: [
          { speaker: 'Speaker 1', time: 0, text: 'Let us start the sprint review. Arjun, show us the recording studio.' },
          { speaker: 'Speaker 2', time: 60, text: 'Here it is. Microphone and browser tab modes both work with MediaRecorder.' },
          { speaker: 'Speaker 3', time: 200, text: 'The demo looks great. Stakeholders approved it.' },
          { speaker: 'Speaker 2', time: 900, text: 'One issue: on Safari the waveform canvas renders slowly. We should fix next sprint.' }
        ]
      },
      {
        id: generateId(),
        title: 'Weekly Team Sync',
        date: new Date(now - day * 6).toISOString(),
        duration: 1200,
        summary: 'Standard weekly sync. Each team member shared blockers and progress. Priya is unblocked on the pricing page. Meera needs help with API integration for the AI notes demo. Karan is preparing the SIH pitch deck.',
        decisions: [
          'Use sample-data generator for the SIH demo instead of live AI API',
          'Add a clear sample-mode badge across all AI features'
        ],
        actionItems: [
          { text: 'Prepare SIH pitch deck', owner: 'Karan', done: false },
          { text: 'Add sample-mode badges to notes UI', owner: 'Priya', done: false },
          { text: 'Review recording permissions UX', owner: 'Meera', done: true }
        ],
        followUps: [
          'Should we schedule a dry-run demo before SIH?'
        ],
        keyPoints: [
          'SIH demo will use sample data with clear labels',
          'Permission UX reviewed and approved'
        ],
        highlights: [],
        transcript: [
          { speaker: 'Speaker 1', time: 0, text: 'Quick weekly sync. What is everyone working on?' },
          { speaker: 'Speaker 2', time: 30, text: 'Pricing page is unblocked. I will have it ready by Thursday.' },
          { speaker: 'Speaker 3', time: 200, text: 'I need help with the AI notes integration for the demo.' },
          { speaker: 'Speaker 1', time: 500, text: 'For SIH, let us use a sample-data generator and clearly label it. No fake AI.' }
        ]
      }
    ];

    saveMeetings(samples);
    set(KEYS.SEEDED, true);
  }

  // Auto-seed on first load
  seedSampleData();

  return {
    KEYS, get, set, remove, clearAll,
    getUser, setUser, logout, isLoggedIn,
    getSettings, saveSettings,
    getMeetings, saveMeetings, getMeeting, addMeeting, updateMeeting, deleteMeeting,
    generateId, seedSampleData
  };
})();

/* ============================================================
   2. APP HELPERS — Toasts, Modals, Formatting, Auth guard
   ============================================================ */

/* ---------- Toast notifications ---------- */
function showToast(message, type = 'info', duration = 3000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const iconMap = {
    success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    error: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
  };
  toast.innerHTML = (iconMap[type] || iconMap.info) + `<span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideIn 0.3s ease reverse';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/* ---------- Confirm modal ---------- */
function confirmModal(title, message, onConfirm) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay active';
  overlay.innerHTML = `
    <div class="modal">
      <h3>${title}</h3>
      <p>${message}</p>
      <div class="modal-actions">
        <button class="btn btn-secondary" data-action="cancel">Cancel</button>
        <button class="btn btn-danger" data-action="confirm">Confirm</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.querySelector('[data-action="cancel"]').onclick = () => overlay.remove();
  overlay.querySelector('[data-action="confirm"]').onclick = () => {
    overlay.remove();
    if (onConfirm) onConfirm();
  };
}

/* ---------- Prompt modal ---------- */
function promptModal(title, defaultValue, onConfirm) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay active';
  overlay.innerHTML = `
    <div class="modal">
      <h3>${title}</h3>
      <input type="text" class="form-input" id="promptInput" value="${defaultValue || ''}" style="margin-bottom:16px" />
      <div class="modal-actions">
        <button class="btn btn-secondary" data-action="cancel">Cancel</button>
        <button class="btn btn-primary" data-action="confirm">OK</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);
  const input = overlay.querySelector('#promptInput');
  input.focus();
  input.select();
  overlay.querySelector('[data-action="cancel"]').onclick = () => overlay.remove();
  overlay.querySelector('[data-action="confirm"]').onclick = () => {
    const val = input.value.trim();
    overlay.remove();
    if (onConfirm) onConfirm(val);
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') overlay.querySelector('[data-action="confirm"]').click();
  });
}

/* ---------- Format helpers ---------- */
function formatDuration(seconds) {
  const s = Math.floor(seconds || 0);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function formatDate(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return 'Unknown';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatDateTime(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return 'Unknown';
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso);
}

/* ---------- Download helper ---------- */
function downloadFile(filename, content, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ---------- Copy to clipboard ---------- */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied to clipboard', 'success');
    return true;
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Copied to clipboard', 'success');
      return true;
    } catch (err) {
      showToast('Copy failed', 'error');
      return false;
    } finally {
      document.body.removeChild(ta);
    }
  }
}

/* ---------- Escape HTML ---------- */
function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

/* ---------- Auth guard ---------- */
function requireAuth() {
  if (!Storage.isLoggedIn()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

/* ---------- Render user mini in sidebar ---------- */
function renderUserMini() {
  const el = document.querySelector('.user-mini');
  if (!el) return;
  const user = Storage.getUser();
  if (user) {
    el.innerHTML = `
      <div class="avatar">${(user.name || user.email || 'U')[0].toUpperCase()}</div>
      <div class="info">
        <div class="name">${escapeHtml(user.name || 'User')}</div>
        <div class="role">${escapeHtml(user.email || '')}</div>
      </div>`;
  }
}

/* ---------- Logout ---------- */
function setupLogout() {
  document.querySelectorAll('[data-logout]').forEach(btn => {
    btn.addEventListener('click', () => {
      confirmModal('Sign out?', 'You will be signed out of the demo session.', () => {
        Storage.logout();
        window.location.href = 'index.html';
      });
    });
  });
}

/* ---------- Sidebar toggle (mobile) ---------- */
function setupSidebarToggle() {
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.querySelector('.sidebar-overlay');
  const toggleBtn = document.querySelector('[data-sidebar-toggle]');
  if (!sidebar) return;

  let overlayEl = overlay;
  if (!overlayEl) {
    overlayEl = document.createElement('div');
    overlayEl.className = 'sidebar-overlay';
    document.body.appendChild(overlayEl);
  }
  overlayEl.addEventListener('click', close);

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlayEl.classList.toggle('active', sidebar.classList.contains('open'));
    });
  }

  function close() {
    sidebar.classList.remove('open');
    overlayEl.classList.remove('active');
  }
}

/* ---------- Navbar scroll effect (landing) ---------- */
function setupNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });
}

/* ---------- Mobile nav toggle (landing) ---------- */
function setupMobileNav() {
  const btn = document.querySelector('.mobile-menu-btn');
  const links = document.querySelector('.nav-links');
  if (!btn || !links) return;
  btn.addEventListener('click', () => {
    if (links.style.display === 'flex') {
      links.style.display = '';
    } else {
      links.style.display = 'flex';
      links.style.position = 'absolute';
      links.style.top = '100%';
      links.style.left = '0';
      links.style.right = '0';
      links.style.flexDirection = 'column';
      links.style.background = 'rgba(10,14,26,0.95)';
      links.style.padding = '16px';
      links.style.backdropFilter = 'blur(20px)';
      links.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
    }
  });
}

/* ============================================================
   3. AUTH PAGE HANDLERS (login.html / signup.html / forgot.html)
   ============================================================ */
function initAuthPages() {
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const forgotForm = document.getElementById('forgotForm');

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      if (!email || !password) {
        showToast('Please fill in all fields', 'error');
        return;
      }
      Storage.setUser({ email, name: email.split('@')[0], createdAt: Date.now() });
      showToast('Signed in (prototype mode)', 'success');
      setTimeout(() => window.location.href = 'dashboard.html', 500);
    });
  }

  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      if (!name || !email || !password) {
        showToast('Please fill in all fields', 'error');
        return;
      }
      Storage.setUser({ name, email, createdAt: Date.now() });
      showToast('Account created (prototype mode)', 'success');
      setTimeout(() => window.location.href = 'dashboard.html', 600);
    });
  }

  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value.trim();
      if (!email) {
        showToast('Enter your email', 'error');
        return;
      }
      showToast('Prototype only: no email was actually sent.', 'info', 4000);
    });
  }
}

/* ============================================================
   4. RECORDING STUDIO (recording.html only)
   MediaRecorder + waveform + highlights
   ============================================================ */
const Recorder = (() => {
  let mediaRecorder = null;
  let stream = null;
  let chunks = [];
  let mode = 'microphone';
  let state = 'idle'; // idle | recording | paused | stopped
  let startedAt = 0;
  let elapsed = 0;
  let timerInterval = null;
  let audioContext = null;
  let analyser = null;
  let vizRAF = null;
  let blobUrl = null;
  let blob = null;
  let highlights = [];
  let els = {};

  function init() {
    els = {
      btnStart: document.getElementById('btnStart'),
      btnPause: document.getElementById('btnPause'),
      btnStop: document.getElementById('btnStop'),
      btnHighlight: document.getElementById('btnHighlight'),
      recStatus: document.getElementById('recStatus'),
      recStatusText: document.getElementById('recStatusText'),
      recTimer: document.getElementById('recTimer'),
      vizCanvas: document.getElementById('vizCanvas'),
      playbackBox: document.getElementById('playbackBox'),
      playbackAudio: document.getElementById('playbackAudio'),
      btnDownloadAudio: document.getElementById('btnDownloadAudio'),
      btnSaveMeeting: document.getElementById('btnSaveMeeting'),
      liveIndicator: document.getElementById('liveIndicator'),
      highlightList: document.getElementById('highlightList'),
      hlCount: document.getElementById('hlCount'),
      speechWarning: document.getElementById('speechWarning')
    };

    if (!els.btnStart) return; // not on recording page

    document.querySelectorAll('.mode-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        if (state === 'recording' || state === 'paused') {
          showToast('Stop the current recording before changing mode', 'error');
          return;
        }
        document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        mode = tab.dataset.mode;
      });
    });

    els.btnStart.addEventListener('click', startRecording);
    els.btnPause.addEventListener('click', togglePause);
    els.btnStop.addEventListener('click', stopRecording);
    els.btnHighlight.addEventListener('click', addHighlight);
    els.btnDownloadAudio.addEventListener('click', downloadAudio);
    els.btnSaveMeeting.addEventListener('click', saveMeeting);

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) els.speechWarning.style.display = 'block';

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    drawIdleWaveform();
  }

  function resizeCanvas() {
    if (!els.vizCanvas) return;
    const rect = els.vizCanvas.parentElement.getBoundingClientRect();
    els.vizCanvas.width = rect.width * devicePixelRatio;
    els.vizCanvas.height = rect.height * devicePixelRatio;
    els.vizCanvas.style.width = rect.width + 'px';
    els.vizCanvas.style.height = rect.height + 'px';
    if (state === 'idle' || state === 'stopped') drawIdleWaveform();
  }

  function drawIdleWaveform() {
    const c = els.vizCanvas;
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
    ctx.lineWidth = 2 * devicePixelRatio;
    ctx.beginPath();
    for (let x = 0; x < w; x += 4) ctx.lineTo(x, h / 2);
    ctx.stroke();
  }

  async function startRecording() {
    try {
      if (mode === 'microphone') {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } else {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        stream.getVideoTracks().forEach(t => t.stop());
        if (stream.getAudioTracks().length === 0) {
          throw new Error('No audio track shared. Make sure to check "Share tab audio".');
        }
      }

      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      chunks = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : (MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '');
      mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      mediaRecorder.onstop = onRecordingStop;
      mediaRecorder.start(200);

      state = 'recording';
      startedAt = Date.now();
      elapsed = 0;
      updateUI();
      startTimer();
      drawLiveWaveform();

      if (window.VinxaTranscription) window.VinxaTranscription.start();
      showToast('Recording started', 'success');
    } catch (err) {
      console.error(err);
      let msg = 'Could not start recording.';
      if (err.name === 'NotAllowedError') msg = 'Permission denied. Please allow access and try again.';
      else if (err.name === 'NotFoundError') msg = 'No microphone found.';
      else if (err.message) msg = err.message;
      showToast(msg, 'error', 5000);
      cleanupStream();
    }
  }

  function togglePause() {
    if (!mediaRecorder) return;
    if (state === 'recording') {
      mediaRecorder.pause();
      state = 'paused';
      stopTimer();
      if (window.VinxaTranscription) window.VinxaTranscription.pause();
      updateUI();
    } else if (state === 'paused') {
      mediaRecorder.resume();
      state = 'recording';
      startedAt = Date.now() - elapsed * 1000;
      startTimer();
      if (window.VinxaTranscription) window.VinxaTranscription.resume();
      updateUI();
    }
  }

  function stopRecording() {
    if (!mediaRecorder) return;
    if (mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    state = 'stopped';
    stopTimer();
    cancelAnimationFrame(vizRAF);
    if (window.VinxaTranscription) window.VinxaTranscription.stop();
    cleanupStream();
    updateUI();
  }

  function onRecordingStop() {
    blob = new Blob(chunks, { type: 'audio/webm' });
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    blobUrl = URL.createObjectURL(blob);
    els.playbackAudio.src = blobUrl;
    els.playbackBox.classList.remove('hidden');
    showToast('Recording stopped', 'success');
  }

  function cleanupStream() {
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    if (audioContext && audioContext.state !== 'closed') {
      audioContext.close().catch(() => {});
      audioContext = null;
    }
  }

  function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
      if (state === 'recording') {
        elapsed = (Date.now() - startedAt) / 1000;
        els.recTimer.textContent = formatDuration(elapsed);
      }
    }, 250);
  }

  function stopTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  }

  function updateUI() {
    const isRec = state === 'recording';
    const isPaused = state === 'paused';
    const isIdle = state === 'idle';

    els.btnStart.disabled = isRec || isPaused;
    els.btnPause.disabled = isIdle || state === 'stopped';
    els.btnStop.disabled = isIdle || state === 'stopped';
    els.btnHighlight.disabled = !isRec && !isPaused;
    els.btnStart.classList.toggle('recording', isRec);

    els.recStatus.className = 'recording-status' + (isRec ? ' recording' : isPaused ? ' paused' : '');
    els.recStatusText.textContent = isRec ? 'Recording' : isPaused ? 'Paused' : state === 'stopped' ? 'Stopped' : 'Ready';
    els.liveIndicator.classList.toggle('hidden', !isRec);
  }

  function drawLiveWaveform() {
    const c = els.vizCanvas;
    if (!c || !analyser) return;
    const ctx = c.getContext('2d');
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    function draw() {
      if (state !== 'recording' && state !== 'paused') return;
      vizRAF = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);
      const w = c.width, h = c.height;
      ctx.clearRect(0, 0, w, h);
      const barWidth = (w / bufferLength) * 2.5;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * h * 0.8;
        const gradient = ctx.createLinearGradient(0, h / 2 - barHeight / 2, 0, h / 2 + barHeight / 2);
        gradient.addColorStop(0, '#3b82f6');
        gradient.addColorStop(1, '#8b5cf6');
        ctx.fillStyle = gradient;
        ctx.fillRect(x, (h - barHeight) / 2, barWidth - 1, barHeight);
        x += barWidth;
      }
    }
    draw();
  }

  function addHighlight() {
    const desc = prompt('Highlight description (optional):', '');
    if (desc === null) return;
    const time = Math.round(elapsed);
    highlights.push({ time, text: desc.trim() || `Highlight at ${formatDuration(time)}` });
    renderHighlights();
    showToast('Highlight saved', 'success');
  }

  function renderHighlights() {
    if (!els.highlightList) return;
    els.hlCount.textContent = highlights.length;
    if (highlights.length === 0) {
      els.highlightList.innerHTML = '<p style="font-size:13px;color:var(--text-muted)">No highlights yet. Click the star button during recording.</p>';
      return;
    }
    els.highlightList.innerHTML = highlights.map(h => `
      <div class="highlight-item">
        <span class="hl-time">${formatDuration(h.time)}</span>
        <span class="hl-text">${escapeHtml(h.text)}</span>
      </div>`).join('');
  }

  function downloadAudio() {
    if (!blobUrl) return;
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `vinxa-recording-${Date.now()}.webm`;
    a.click();
  }

  function saveMeeting() {
    const transcript = window.VinxaTranscription ? window.VinxaTranscription.getTranscript() : [];
    const title = prompt('Meeting title:', 'Meeting ' + new Date().toLocaleDateString());
    if (!title) return;

    const meeting = {
      id: Storage.generateId(),
      title: title.trim(),
      date: new Date().toISOString(),
      duration: Math.round(elapsed),
      transcript,
      highlights,
      summary: transcript.length
        ? 'Recording captured with ' + transcript.length + ' transcript entries. Generate AI notes to create a summary.'
        : 'Recording captured. No live transcript available in this browser.',
      decisions: [], actionItems: [], followUps: [], keyPoints: []
    };
    Storage.addMeeting(meeting);
    showToast('Meeting saved!', 'success');
    setTimeout(() => window.location.href = 'meetings.html', 800);
  }

  return { init, getElapsed: () => elapsed, getHighlights: () => highlights };
})();

/* ============================================================
   5. TRANSCRIPTION (recording.html only)
   Uses Web Speech API where supported
   ============================================================ */
const Transcription = (() => {
  let recognition = null;
  let active = false;
  let paused = false;
  let entries = [];
  let startTime = 0;
  let speaker = 'Speaker 1';
  let searchTerm = '';
  let supported = false;

  function init() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    supported = !!SR;
    const body = document.getElementById('transcriptBody');
    if (!body) return;

    if (supported) {
      recognition = new SR();
      const settings = Storage.getSettings();
      recognition.lang = settings.language || 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        if (paused) return;
        let finalText = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalText += event.results[i][0].transcript.trim() + ' ';
          }
        }
        if (finalText.trim()) addEntry(finalText.trim(), speaker);
      };

      recognition.onerror = (e) => {
        if (e.error === 'not-allowed') {
          showToast('Microphone permission denied for transcription', 'error');
          active = false;
        } else if (e.error !== 'no-speech') {
          console.warn('Speech recognition error:', e.error);
        }
      };

      recognition.onend = () => {
        if (active && !paused) {
          try { recognition.start(); } catch (e) {}
        }
      };
    }

    const sel = document.getElementById('speakerSelect');
    if (sel) sel.addEventListener('change', (e) => { speaker = e.target.value; });

    const search = document.getElementById('transcriptSearch');
    if (search) search.addEventListener('input', (e) => {
      searchTerm = e.target.value.toLowerCase();
      render();
    });

    const copyBtn = document.getElementById('btnCopyTranscript');
    if (copyBtn) copyBtn.addEventListener('click', () => {
      if (entries.length === 0) { showToast('No transcript to copy', 'error'); return; }
      copyToClipboard(entries.map(e => `${e.speaker} | ${formatDuration(e.time)}\n"${e.text}"`).join('\n\n'));
    });

    const dlBtn = document.getElementById('btnDownloadTranscript');
    if (dlBtn) dlBtn.addEventListener('click', () => {
      if (entries.length === 0) { showToast('No transcript to download', 'error'); return; }
      downloadFile(`transcript-${Date.now()}.txt`, entries.map(e => `${e.speaker} | ${formatDuration(e.time)}\n"${e.text}"`).join('\n\n'));
      showToast('Transcript downloaded', 'success');
    });
  }

  function start() {
    if (!supported) return;
    entries = [];
    startTime = Date.now();
    active = true;
    paused = false;
    render();
    try { recognition.start(); } catch (e) {}
  }

  function pause() { paused = true; }
  function resume() { paused = false; }
  function stop() {
    active = false;
    paused = false;
    if (recognition) try { recognition.stop(); } catch (e) {}
  }

  function addEntry(text, spk) {
    const time = Math.round((Date.now() - startTime) / 1000);
    entries.push({ speaker: spk, time, text });
    render();
  }

  function render() {
    const body = document.getElementById('transcriptBody');
    if (!body) return;
    const count = document.getElementById('transcriptCount');
    if (count) count.textContent = `${entries.length} entries`;

    const filtered = searchTerm
      ? entries.filter(e => e.text.toLowerCase().includes(searchTerm) || e.speaker.toLowerCase().includes(searchTerm))
      : entries;

    if (filtered.length === 0) {
      body.innerHTML = `<div class="empty-state" style="padding:24px"><p style="font-size:13px;color:var(--text-muted)">${supported ? 'Transcript will appear here when you start recording.' : 'Live transcription is not supported in this browser.'}</p></div>`;
      return;
    }

    body.innerHTML = filtered.map(e => `
      <div class="transcript-entry">
        <div class="te-header">
          <span class="te-speaker">${escapeHtml(e.speaker)}</span>
          <span class="te-time">${formatDuration(e.time)}</span>
        </div>
        <div class="te-text" contenteditable="true" data-index="${entries.indexOf(e)}">${escapeHtml(e.text)}</div>
      </div>`).join('');

    body.querySelectorAll('.te-text').forEach(el => {
      el.addEventListener('blur', () => {
        const idx = parseInt(el.dataset.index, 10);
        if (!isNaN(idx) && entries[idx]) entries[idx].text = el.textContent.trim();
      });
    });

    body.scrollTop = body.scrollHeight;
  }

  function getTranscript() { return entries.slice(); }
  function isSupported() { return supported; }

  return { init, start, pause, resume, stop, getTranscript, isSupported };
})();

window.VinxaTranscription = Transcription;

/* ============================================================
   6. MEETINGS LISTING (meetings.html only)
   ============================================================ */
function initMeetingsPage() {
  const grid = document.getElementById('meetingsGrid');
  if (!grid) return;
  if (!requireAuth()) return;

  let search = '';
  let filterDays = 'all';
  let sortBy = 'newest';

  function render() {
    let meetings = Storage.getMeetings();

    if (filterDays !== 'all') {
      const cutoff = Date.now() - parseInt(filterDays, 10) * 86400000;
      meetings = meetings.filter(m => new Date(m.date).getTime() >= cutoff);
    }

    if (search) {
      const q = search.toLowerCase();
      meetings = meetings.filter(m =>
        (m.title || '').toLowerCase().includes(q) ||
        (m.summary || '').toLowerCase().includes(q)
      );
    }

    if (sortBy === 'newest') meetings.sort((a, b) => new Date(b.date) - new Date(a.date));
    else if (sortBy === 'oldest') meetings.sort((a, b) => new Date(a.date) - new Date(b.date));
    else if (sortBy === 'duration') meetings.sort((a, b) => (b.duration || 0) - (a.duration || 0));
    else if (sortBy === 'title') meetings.sort((a, b) => (a.title || '').localeCompare(b.title || ''));

    if (meetings.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><h3>No meetings found</h3><p>Try adjusting filters or start a new recording.</p><a href="recording.html" class="btn btn-primary btn-sm">Start Recording</a></div>`;
      return;
    }

    grid.innerHTML = meetings.map(m => `
      <div class="meeting-card" data-id="${m.id}">
        <div class="meeting-card-header">
          <div>
            <h3>${escapeHtml(m.title || 'Untitled Meeting')}</h3>
            <div class="meeting-date">${formatDate(m.date)} · ${formatDuration(m.duration || 0)}</div>
          </div>
          <div class="card-menu">
            <button class="card-menu-btn" data-menu="${m.id}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>
            </button>
            <div class="card-menu-dropdown" id="menu-${m.id}">
              <button data-action="view-transcript" data-id="${m.id}">View Transcript</button>
              <button data-action="view-notes" data-id="${m.id}">View Notes</button>
              <button data-action="rename" data-id="${m.id}">Rename</button>
              <button data-action="share" data-id="${m.id}">Copy Share Link</button>
              <button data-action="delete" data-id="${m.id}" class="danger">Delete</button>
            </div>
          </div>
        </div>
        <p class="meeting-summary">${escapeHtml(m.summary || 'No summary available.')}</p>
        <div class="meeting-card-footer">
          <div class="stats">
            <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>${(m.transcript || []).length} lines</span>
            <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/></svg>${(m.actionItems || []).length} actions</span>
          </div>
          <a href="notes.html?id=${m.id}" class="btn btn-ghost btn-sm">Open →</a>
        </div>
      </div>`).join('');

    grid.querySelectorAll('[data-menu]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.menu;
        const menu = document.getElementById('menu-' + id);
        document.querySelectorAll('.card-menu-dropdown').forEach(m => { if (m !== menu) m.classList.remove('active'); });
        menu.classList.toggle('active');
      });
    });

    grid.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = btn.dataset.action;
        const id = btn.dataset.id;
        document.querySelectorAll('.card-menu-dropdown').forEach(m => m.classList.remove('active'));

        if (action === 'view-transcript' || action === 'view-notes') {
          window.location.href = 'notes.html?id=' + id;
        } else if (action === 'rename') {
          const m = Storage.getMeeting(id);
          promptModal('Rename meeting', m.title, (newTitle) => {
            if (newTitle) {
              Storage.updateMeeting(id, { title: newTitle });
              showToast('Meeting renamed', 'success');
              render();
            }
          });
        } else if (action === 'share') {
          const url = window.location.origin + window.location.pathname.replace('meetings.html', 'share.html') + '?id=' + id;
          copyToClipboard(url);
        } else if (action === 'delete') {
          confirmModal('Delete meeting?', 'This will remove the meeting from LocalStorage.', () => {
            Storage.deleteMeeting(id);
            showToast('Meeting deleted', 'success');
            render();
          });
        }
      });
    });
  }

  document.addEventListener('click', () => {
    document.querySelectorAll('.card-menu-dropdown').forEach(m => m.classList.remove('active'));
  });

  const searchEl = document.getElementById('meetingSearch');
  const filterEl = document.getElementById('filterDate');
  const sortEl = document.getElementById('sortBy');
  if (searchEl) searchEl.addEventListener('input', (e) => { search = e.target.value; render(); });
  if (filterEl) filterEl.addEventListener('change', (e) => { filterDays = e.target.value; render(); });
  if (sortEl) sortEl.addEventListener('change', (e) => { sortBy = e.target.value; render(); });

  render();
}

/* ============================================================
   7. AI NOTES + ASK YOUR MEETING (notes.html only)
   Sample mode — no real AI model
   ============================================================ */
function initNotesPage() {
  const select = document.getElementById('meetingSelect');
  if (!select) return;
  if (!requireAuth()) return;

  const meetings = Storage.getMeetings();
  const params = new URLSearchParams(location.search);
  const initialId = params.get('id');

  if (meetings.length === 0) {
    document.getElementById('notesEmpty').classList.remove('hidden');
    select.innerHTML = '<option>No meetings</option>';
    select.disabled = true;
    return;
  }

  select.innerHTML = meetings.map(m => `<option value="${m.id}">${m.title} (${formatDate(m.date)})</option>`).join('');
  if (initialId && meetings.some(m => m.id === initialId)) select.value = initialId;

  let currentId = select.value;

  function renderMeeting() {
    const m = Storage.getMeeting(currentId);
    if (!m) return;

    document.getElementById('notesEmpty').classList.add('hidden');
    document.getElementById('notesLayout').classList.remove('hidden');

    document.getElementById('notesSummary').textContent = m.summary || 'No summary yet. Click "Generate Notes".';
    document.getElementById('notesOverview').textContent =
      `${m.title} was held on ${formatDate(m.date)} and lasted ${formatDuration(m.duration || 0)}. ` +
      `${(m.transcript || []).length} transcript lines were captured.`;

    renderList('notesKeyPoints', m.keyPoints || []);
    renderList('notesDecisions', m.decisions || []);
    renderActions(m.actionItems || []);
    renderList('notesFollowUps', m.followUps || []);
    renderHighlights(m.highlights || []);

    document.getElementById('infoTitle').textContent = m.title;
    document.getElementById('infoDate').textContent = formatDate(m.date);
    document.getElementById('infoDuration').textContent = formatDuration(m.duration || 0);
    document.getElementById('infoTranscriptCount').textContent = (m.transcript || []).length + ' lines';

    document.getElementById('chatMessages').innerHTML = `
      <div class="chat-message bot">
        <div class="msg-avatar">AI</div>
        <div class="msg-bubble"><span class="sample-tag">SAMPLE MODE</span><br>Ask me anything about "${escapeHtml(m.title)}" based on its saved transcript.</div>
      </div>`;
  }

  function renderList(id, items) {
    const el = document.getElementById(id);
    if (!items || items.length === 0) {
      el.innerHTML = '<p style="font-size:13px;color:var(--text-muted)">No items available.</p>';
      return;
    }
    el.innerHTML = '<ul>' + items.map(i => `<li>${escapeHtml(typeof i === 'string' ? i : i.text || '')}</li>`).join('') + '</ul>';
  }

  function renderActions(items) {
    const el = document.getElementById('notesActions');
    if (!items || items.length === 0) {
      el.innerHTML = '<p style="font-size:13px;color:var(--text-muted)">No action items.</p>';
      return;
    }
    el.innerHTML = '<ul>' + items.map(i =>
      `<li>${i.done ? '✅' : '⬜'} ${escapeHtml(i.text)}${i.owner ? ' — <strong>' + escapeHtml(i.owner) + '</strong>' : ''}</li>`
    ).join('') + '</ul>';
  }

  function renderHighlights(items) {
    const el = document.getElementById('notesHighlights');
    if (!items || items.length === 0) {
      el.innerHTML = '<p style="font-size:13px;color:var(--text-muted)">No highlights.</p>';
      return;
    }
    el.innerHTML = '<ul>' + items.map(h =>
      `<li>⏱️ ${formatDuration(h.time)} — ${escapeHtml(h.text)}</li>`
    ).join('') + '</ul>';
  }

  document.getElementById('btnGenerate').addEventListener('click', () => {
    const m = Storage.getMeeting(currentId);
    if (!m) return;
    if (!m.summary || m.summary.startsWith('Recording captured')) {
      m.summary = `[Sample-generated] This meeting covered ${(m.transcript || []).length} discussion points. ` +
        (m.decisions && m.decisions.length ? `Key decisions: ${m.decisions.join('; ')}. ` : '') +
        (m.actionItems && m.actionItems.length ? `Action items were assigned to the team.` : '');
      Storage.updateMeeting(currentId, { summary: m.summary });
    }
    renderMeeting();
    showToast('Notes generated (sample mode)', 'success');
  });

  document.getElementById('btnCopyNotes').addEventListener('click', () => {
    copyToClipboard(notesToText(Storage.getMeeting(currentId)));
  });

  document.getElementById('btnDownloadNotes').addEventListener('click', () => {
    const m = Storage.getMeeting(currentId);
    downloadFile(`notes-${m.title.replace(/\s+/g, '-')}.txt`, notesToText(m));
    showToast('Notes downloaded', 'success');
  });

  document.getElementById('btnPrintNotes').addEventListener('click', () => window.print());

  document.getElementById('btnShareNotes').addEventListener('click', () => {
    const url = window.location.origin + window.location.pathname.replace('notes.html', 'share.html') + '?id=' + currentId;
    copyToClipboard(url);
  });

  document.getElementById('btnDeleteMeeting').addEventListener('click', () => {
    confirmModal('Delete meeting?', 'This cannot be undone.', () => {
      Storage.deleteMeeting(currentId);
      showToast('Meeting deleted', 'success');
      setTimeout(() => window.location.reload(), 500);
    });
  });

  document.getElementById('btnAskMeeting').addEventListener('click', () => {
    document.getElementById('chatInput').focus();
  });

  const chatInput = document.getElementById('chatInput');
  const chatMessages = document.getElementById('chatMessages');
  document.getElementById('chatSend').addEventListener('click', sendChat);
  chatInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChat(); });
  document.querySelectorAll('.suggested-q').forEach(el => {
    el.addEventListener('click', () => { chatInput.value = el.textContent; sendChat(); });
  });

  function sendChat() {
    const q = chatInput.value.trim();
    if (!q) return;
    chatInput.value = '';
    appendMsg('user', q);
    setTimeout(() => appendMsg('bot', answerFromMeeting(q, Storage.getMeeting(currentId)), true), 500);
  }

  function appendMsg(role, text, sample = false) {
    const div = document.createElement('div');
    div.className = 'chat-message ' + role;
    div.innerHTML = `
      <div class="msg-avatar">${role === 'user' ? 'U' : 'AI'}</div>
      <div class="msg-bubble">${sample ? '<span class="sample-tag">SAMPLE MODE</span><br>' : ''}${escapeHtml(text)}</div>`;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function answerFromMeeting(q, m) {
    if (!m) return 'No meeting loaded.';
    const lq = q.toLowerCase();

    if (lq.includes('decide') || lq.includes('decision')) {
      return m.decisions && m.decisions.length
        ? 'Decisions from the saved notes:\n• ' + m.decisions.join('\n• ')
        : 'No decisions were recorded for this meeting.';
    }
    if (lq.includes('action') || lq.includes('task') || lq.includes('pending') || lq.includes('assign')) {
      return m.actionItems && m.actionItems.length
        ? 'Action items:\n' + m.actionItems.map(a => `• ${a.text}${a.owner ? ' (' + a.owner + ')' : ''}${a.done ? ' ✅' : ''}`).join('\n')
        : 'No action items were recorded.';
    }
    if (lq.includes('summar')) return m.summary || 'No summary saved.';
    if (lq.includes('follow') || lq.includes('question')) {
      return m.followUps && m.followUps.length
        ? 'Follow-up questions:\n• ' + m.followUps.join('\n• ')
        : 'No follow-up questions were recorded.';
    }
    const words = lq.split(/\s+/).filter(w => w.length > 3);
    const matches = (m.transcript || []).filter(t => words.some(w => t.text.toLowerCase().includes(w)));
    if (matches.length) {
      return 'Based on the saved transcript:\n' + matches.slice(0, 3).map(t =>
        `"${t.text}" — ${t.speaker} at ${formatDuration(t.time)}`
      ).join('\n');
    }
    return 'I could not find relevant information in the saved transcript for this meeting. (Sample mode only answers from locally stored data.)';
  }

  select.addEventListener('change', () => {
    currentId = select.value;
    history.replaceState(null, '', '?id=' + currentId);
    renderMeeting();
  });

  renderMeeting();
}

/* ---------- Notes → text (used by download/copy) ---------- */
function notesToText(m) {
  if (!m) return '';
  let t = `VINXA WEB — Meeting Notes\n${'='.repeat(40)}\n\n`;
  t += `Title: ${m.title}\nDate: ${formatDate(m.date)}\nDuration: ${formatDuration(m.duration || 0)}\n\n`;
  t += `EXECUTIVE SUMMARY\n${'-'.repeat(40)}\n${m.summary || 'N/A'}\n\n`;
  t += `IMPORTANT DECISIONS\n${'-'.repeat(40)}\n${(m.decisions || []).map(d => '• ' + d).join('\n') || 'None recorded'}\n\n`;
  t += `ACTION ITEMS\n${'-'.repeat(40)}\n${(m.actionItems || []).map(a => `• [${a.done ? 'x' : ' '}] ${a.text}${a.owner ? ' (' + a.owner + ')' : ''}`).join('\n') || 'None recorded'}\n\n`;
  t += `KEY DISCUSSION POINTS\n${'-'.repeat(40)}\n${(m.keyPoints || []).map(k => '• ' + k).join('\n') || 'None recorded'}\n\n`;
  t += `FOLLOW-UP QUESTIONS\n${'-'.repeat(40)}\n${(m.followUps || []).map(f => '• ' + f).join('\n') || 'None recorded'}\n\n`;
  t += `HIGHLIGHTS\n${'-'.repeat(40)}\n${(m.highlights || []).map(h => `• ${formatDuration(h.time)} — ${h.text}`).join('\n') || 'None recorded'}\n\n`;
  t += `---\nGenerated by VINXA WEB (prototype, sample mode)\n`;
  return t;
}

/* ============================================================
   8. ANALYTICS (analytics.html and dashboard.html)
   ============================================================ */
function renderAnalytics() {
  const meetings = Storage.getMeetings();
  const total = meetings.length;
  const totalSeconds = meetings.reduce((a, m) => a + (m.duration || 0), 0);
  const totalActions = meetings.reduce((a, m) => a + ((m.actionItems || []).length), 0);
  const doneActions = meetings.reduce((a, m) => a + ((m.actionItems || []).filter(x => x.done).length), 0);

  const els = {
    aTotalMeetings: document.getElementById('aTotalMeetings'),
    aTotalHours: document.getElementById('aTotalHours'),
    aActionsDone: document.getElementById('aActionsDone'),
    aAvgDuration: document.getElementById('aAvgDuration')
  };
  if (!els.aTotalMeetings) return;

  els.aTotalMeetings.textContent = total;
  els.aTotalHours.textContent = (totalSeconds / 3600).toFixed(1) + 'h';
  els.aActionsDone.textContent = totalActions ? Math.round((doneActions / totalActions) * 100) + '%' : '0%';
  els.aAvgDuration.textContent = total ? Math.round(totalSeconds / total / 60) + 'm' : '0m';

  // Weekly line chart
  const labels = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const counts = [0,0,0,0,0,0,0];
  const today = new Date();
  meetings.forEach(m => {
    const d = new Date(m.date);
    if ((today - d) / 86400000 < 7) counts[(d.getDay() + 6) % 7]++;
  });

  const ctx1 = document.getElementById('chartWeekly');
  if (ctx1 && window.Chart) new Chart(ctx1, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Meetings',
        data: counts,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
        fill: true, tension: 0.4,
        pointBackgroundColor: '#3b82f6', pointRadius: 5
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', stepSize: 1 } }
      }
    }
  });

  // Duration doughnut
  const buckets = { '<10m': 0, '10-20m': 0, '20-40m': 0, '40m+': 0 };
  meetings.forEach(m => {
    const mins = (m.duration || 0) / 60;
    if (mins < 10) buckets['<10m']++;
    else if (mins < 20) buckets['10-20m']++;
    else if (mins < 40) buckets['20-40m']++;
    else buckets['40m+']++;
  });

  const ctx2 = document.getElementById('chartDuration');
  if (ctx2 && window.Chart) new Chart(ctx2, {
    type: 'doughnut',
    data: {
      labels: Object.keys(buckets),
      datasets: [{
        data: Object.values(buckets),
        backgroundColor: ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b'],
        borderColor: 'rgba(10,14,26,0.8)', borderWidth: 2
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#94a3b8', font: { size: 12 } } } }
    }
  });

  // Topics bar chart (sample keyword extraction)
  const topics = {};
  meetings.forEach(m => {
    (m.keyPoints || []).forEach(kp => {
      kp.toLowerCase().split(/\s+/).filter(w => w.length > 4)
        .forEach(w => { topics[w] = (topics[w] || 0) + 1; });
    });
  });
  const topTopics = Object.entries(topics).sort((a, b) => b[1] - a[1]).slice(0, 8);

  const ctx3 = document.getElementById('chartTopics');
  if (ctx3 && window.Chart) new Chart(ctx3, {
    type: 'bar',
    data: {
      labels: topTopics.map(t => t[0]),
      datasets: [{
        label: 'Mentions',
        data: topTopics.map(t => t[1]),
        backgroundColor: 'rgba(139, 92, 246, 0.6)',
        borderColor: '#8b5cf6', borderWidth: 1, borderRadius: 6
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } }
      }
    }
  });
}

/* ============================================================
   9. SHARED BOOT — runs on every page
   Detects which page loaded, then runs shared + page-specific init
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Shared UI
  setupNavbarScroll();
  setupMobileNav();
  setupSidebarToggle();
  setupLogout();
  renderUserMini();

  // Auth pages
  initAuthPages();

  // Recording page
  if (document.getElementById('btnStart')) {
    Recorder.init();
    Transcription.init();
  }

  // Meetings page
  if (document.getElementById('meetingsGrid')) {
    initMeetingsPage();
  }

  // Notes page
  if (document.getElementById('meetingSelect')) {
    initNotesPage();
  }

  // Analytics page
  if (document.getElementById('aTotalMeetings')) {
    if (requireAuth()) renderAnalytics();
  }
});