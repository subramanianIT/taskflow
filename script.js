/* ============================================================
   TASKFLOW — Application Logic & Real-Time Firestore Engine
   Firebase Firestore v13.5.1 • Modular CDN • Chart.js • Lucide
   ============================================================ */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  writeBatch,
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyCknk28Cd4G4O4r4d1wFoXmqVKpqNmu8t4",
  authDomain: "taskflow-24004.firebaseapp.com",
  projectId: "taskflow-24004",
  storageBucket: "taskflow-24004.firebasestorage.app",
  messagingSenderId: "163461185316",
  appId: "1:163461185316:web:2238629bd3c6755a80fdb1"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const tasksCol = collection(db, 'tasks');

(() => {
  'use strict';

  const STORAGE_KEYS = {
    TASKS: 'taskflow_tasks_v1',
    PREFS: 'taskflow_prefs_v1',
    NOTIF_READ: 'taskflow_notif_read_v1',
  };

  const CURRENT_USER = 'Subramanian M';
  const PAGE_SIZE = 6;
  const TODAY_ISO = '2026-12-29';

  // 4 Switchable High-Resolution IT Background Photo Themes (Unsplash)
  const IT_THEMES = [
    {
      id: 'cyber-server',
      name: 'Cyber Server Matrix',
      desc: 'Glowing dark server racks & fiber optics',
      url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=2070&q=80',
      fallback: 'radial-gradient(circle at 20% 25%, #1e1b4b 0%, #0b1120 55%, #020617 100%)',
    },
    {
      id: 'dev-desk',
      name: 'Minimal Dev Desk',
      desc: 'Clean dual-monitor coding workspace',
      url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=2070&q=80',
      fallback: 'radial-gradient(circle at 75% 20%, #0c4a6e 0%, #0f172a 60%, #020617 100%)',
    },
    {
      id: 'neural-mesh',
      name: 'Cloud Neural Mesh',
      desc: 'Abstract 3D data network & cloud nodes',
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2070&q=80',
      fallback: 'radial-gradient(circle at 50% 35%, #312e81 0%, #0f172a 55%, #020617 100%)',
    },
    {
      id: 'code-terminal',
      name: 'Code Terminal Dark',
      desc: 'Sleek dark IDE & syntax code close-up',
      url: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=2070&q=80',
      fallback: 'radial-gradient(circle at 30% 65%, #1e293b 0%, #0f172a 60%, #020617 100%)',
    },
  ];

  const DEFAULT_PREFS = {
    themeId: 'cyber-server',
    blur: 18,
    overlay: 62,
  };

  // Pre-populated 8 Realistic Engineering Tasks
  const SAMPLE_TASKS = [
    {
      id: 'TF-101',
      title: 'Design Company Website',
      description: 'Finalize high-contrast SaaS landing page mockups, responsive breakpoints, and component tokens in Figma.',
      assignee: 'Maya Chen',
      startDate: '2026-12-10',
      dueDate: '2026-12-22',
      priority: 'High',
      status: 'Completed',
      prevStatus: 'In Progress',
    },
    {
      id: 'TF-102',
      title: 'Develop Login Page',
      description: 'Build OAuth2 SSO login UI, client-side validation, password visibility toggle, and session persistence.',
      assignee: 'Subramanian M',
      startDate: '2026-12-16',
      dueDate: '2026-12-30',
      priority: 'High',
      status: 'In Progress',
      prevStatus: 'In Progress',
    },
    {
      id: 'TF-103',
      title: 'Fix Dashboard UI Bugs',
      description: 'Resolve chart resize flicker on Safari, align KPI trend badges, and tighten mobile drawer z-index stacking.',
      assignee: 'Devon Brooks',
      startDate: '2026-12-18',
      dueDate: '2026-12-26',
      priority: 'High',
      status: 'Overdue',
      prevStatus: 'Overdue',
    },
    {
      id: 'TF-104',
      title: 'Build REST API Integration',
      description: 'Wire task CRUD endpoints with retry backoff, request cancellation, and structured error toast reporting.',
      assignee: 'Subramanian M',
      startDate: '2026-12-20',
      dueDate: '2027-01-04',
      priority: 'High',
      status: 'In Progress',
      prevStatus: 'In Progress',
    },
    {
      id: 'TF-105',
      title: 'Prepare Project Documentation',
      description: 'Write architecture overview, deployment checklist, environment variable specs, and API contract examples.',
      assignee: 'Priya Nair',
      startDate: '2026-12-23',
      dueDate: '2027-01-06',
      priority: 'Medium',
      status: 'Pending',
      prevStatus: 'Pending',
    },
    {
      id: 'TF-106',
      title: 'Test Mobile Responsiveness',
      description: 'Run viewport verification across iPhone, Android, and iPad breakpoints to guarantee zero horizontal overflow.',
      assignee: 'Jordan Lee',
      startDate: '2026-12-19',
      dueDate: '2026-12-28',
      priority: 'Medium',
      status: 'Completed',
      prevStatus: 'In Progress',
    },
    {
      id: 'TF-107',
      title: 'Deploy Website to Firebase',
      description: 'Configure firebase.json caching headers, preview channel workflow, and automated production rollout.',
      assignee: 'Samir Patel',
      startDate: '2026-12-27',
      dueDate: '2026-12-31',
      priority: 'Low',
      status: 'Pending',
      prevStatus: 'Pending',
    },
    {
      id: 'TF-108',
      title: 'Review Application Performance',
      description: 'Audit Lighthouse metrics, optimize blur GPU compositing layers, and trim redundant Chart.js repaints.',
      assignee: 'Subramanian M',
      startDate: '2026-12-15',
      dueDate: '2026-12-27',
      priority: 'Medium',
      status: 'Overdue',
      prevStatus: 'Overdue',
    },
  ];

  // Application State
  const state = {
    tasks: [],
    prefs: { ...DEFAULT_PREFS },
    activeNav: 'dashboard',
    searchQuery: '',
    statusFilter: 'all',
    priorityFilter: 'all',
    sortKey: 'id',
    sortDir: 'asc',
    currentPage: 1,
    calYear: 2026,
    calMonth: 11, // 0-indexed -> December
    pendingDeleteId: null,
    notifRead: false,
    charts: {
      weekly: null,
      status: null,
      priority: null,
    },
  };

  // DOM Cache
  const el = {};

  function cacheDom() {
    const ids = [
      'bgImageLayer', 'sidebar', 'sidebarBackdrop', 'sidebarCloseBtn', 'menuToggleBtn',
      'topbarTitle', 'topbarSubtitle', 'globalSearchWrap', 'globalSearchInput', 'globalSearchDropdown', 'searchKbd',
      'themeQuickBtn', 'themePopover', 'themePopoverList',
      'notifBtn', 'notifDot', 'notifPopover', 'notifList', 'markNotifReadBtn',
      'helpBtn', 'helpModal', 'closeHelpModalBtn',
      'profileMenuBtn', 'profilePopover', 'sidebarProfileBtn',
      'view-dashboard', 'view-calendar', 'view-settings',
      'heroTitle', 'heroSubtitle', 'liveDatePill', 'liveDateText', 'createTaskBtn',
      'kpiGrid', 'analyticsSection',
      'kpiTotal', 'kpiTotalBadge', 'kpiCompleted', 'kpiCompletedBadge',
      'kpiProgress', 'kpiProgressBadge', 'kpiOverdue', 'kpiOverdueBadge', 'kpiOverdueTrend',
      'doughnutTotal', 'sprintCardBtn', 'sprintPctLabel', 'sprintProgressFill', 'sprintSubLabel',
      'tableTitle', 'tableCountPill', 'tableSearchInput', 'statusFilter', 'priorityFilter',
      'clearFiltersBtn', 'taskTableBody', 'tableEmptyState', 'emptyResetBtn',
      'tableFooter', 'tableShowingText', 'paginationControls',
      'badge-my-tasks', 'badge-all-tasks', 'badge-in-progress', 'badge-pending', 'badge-completed',
      'calPrevBtn', 'calNextBtn', 'calTodayBtn', 'calMonthTitle', 'calendarGrid', 'calendarCreateBtn',
      'settingsThemeGallery', 'activeThemeBadge', 'blurRange', 'blurValueLabel',
      'overlayRange', 'overlayValueLabel', 'settingsBackBtn', 'settingsCloseBtn', 'resetAppearanceBtn',
      'settingsTaskCount', 'settingsThemeKey', 'settingsPersistenceLabel', 'settingsExportBtn', 'settingsResetDataBtn',
      'taskModal', 'taskModalEyebrow', 'taskModalTitle', 'closeTaskModalBtn', 'taskForm',
      'editingTaskId', 'taskTitleInput', 'titleError', 'taskDescInput', 'taskAssigneeInput',
      'taskPriorityInput', 'taskStartDateInput', 'taskDueDateInput', 'dueDateError',
      'taskStatusInput', 'cancelTaskBtn', 'saveTaskBtn',
      'confirmModal', 'confirmTitle', 'confirmMessage', 'cancelConfirmBtn', 'acceptConfirmBtn',
      'toastContainer',
    ];
    ids.forEach((id) => {
      el[id] = document.getElementById(id);
    });
  }

  function cloneTasks(list) {
    return (list || []).map((t) => ({ ...t }));
  }

  // Persistence Helpers
  function loadState() {
    try {
      const savedTasks = localStorage.getItem(STORAGE_KEYS.TASKS);
      state.tasks = savedTasks ? JSON.parse(savedTasks) : cloneTasks(SAMPLE_TASKS);
      if (!Array.isArray(state.tasks) || state.tasks.length === 0) state.tasks = cloneTasks(SAMPLE_TASKS);
      // Migrate legacy demo assignee name to current profile
      let migrated = false;
      state.tasks.forEach((t) => {
        if (t && t.assignee === 'Alex Rivera') {
          t.assignee = CURRENT_USER;
          migrated = true;
        }
      });
      if (migrated) saveTasks();
    } catch {
      state.tasks = cloneTasks(SAMPLE_TASKS);
    }

    try {
      const savedPrefs = localStorage.getItem(STORAGE_KEYS.PREFS);
      state.prefs = savedPrefs ? { ...DEFAULT_PREFS, ...JSON.parse(savedPrefs) } : { ...DEFAULT_PREFS };
    } catch {
      state.prefs = { ...DEFAULT_PREFS };
    }

    try {
      state.notifRead = localStorage.getItem(STORAGE_KEYS.NOTIF_READ) === '1';
    } catch {
      state.notifRead = false;
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(state.tasks));
  }

  function savePrefs() {
    localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(state.prefs));
  }

  // Utility Helpers
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const parts = String(name || 'U').trim().split(/\s+/);
    return (parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '');
  }

  function getAvatarGradient(name) {
    const gradients = [
      'linear-gradient(135deg, #6366f1, #38bdf8)',
      'linear-gradient(135deg, #8b5cf6, #ec4899)',
      'linear-gradient(135deg, #0ea5e9, #10b981)',
      'linear-gradient(135deg, #f59e0b, #f43f5e)',
      'linear-gradient(135deg, #14b8a6, #6366f1)',
      'linear-gradient(135deg, #3b82f6, #8b5cf6)',
    ];
    let hash = 0;
    for (let i = 0; i < String(name).length; i++) {
      hash = (hash * 31 + name.charCodeAt(i)) % gradients.length;
    }
    return gradients[Math.abs(hash) % gradients.length];
  }

  function formatDateDisplay(iso) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return iso;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[m - 1]} ${String(d).padStart(2, '0')}, ${y}`;
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function generateNextTaskId() {
    let maxNum = 100;
    state.tasks.forEach((t) => {
      const m = String(t.id).match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    return `TF-${maxNum + 1}`;
  }

  // Toast Notifications
  function showToast(message, type = 'success') {
    const iconMap = {
      success: 'check-circle-2',
      error: 'alert-circle',
      info: 'sparkles',
    };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-icon"><i data-lucide="${iconMap[type] || 'info'}"></i></div>
      <div class="toast-body">${escapeHtml(message)}</div>
    `;
    el.toastContainer.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      toast.classList.add('leaving');
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  // Theme & Glass Appearance Application
  function applyAppearance(notify = false) {
    const theme = IT_THEMES.find((t) => t.id === state.prefs.themeId) || IT_THEMES[0];
    state.prefs.themeId = theme.id;

    document.documentElement.style.setProperty('--glass-blur', `${state.prefs.blur}px`);
    document.documentElement.style.setProperty('--overlay-opacity', (state.prefs.overlay / 100).toFixed(2));

    el.bgImageLayer.style.backgroundImage = `url("${theme.url}"), ${theme.fallback}`;

    if (el.blurRange) el.blurRange.value = state.prefs.blur;
    if (el.blurValueLabel) el.blurValueLabel.textContent = `${state.prefs.blur}px`;
    if (el.overlayRange) el.overlayRange.value = state.prefs.overlay;
    if (el.overlayValueLabel) el.overlayValueLabel.textContent = `${state.prefs.overlay}%`;
    if (el.activeThemeBadge) el.activeThemeBadge.textContent = theme.name;
    if (el.settingsThemeKey) el.settingsThemeKey.textContent = theme.id;

    renderThemeControls();
    savePrefs();

    if (notify) {
      showToast(`Theme switched to ${theme.name}`, 'info');
    }
  }

  function renderThemeControls() {
    // Quick Popover List
    if (el.themePopoverList) {
      el.themePopoverList.innerHTML = IT_THEMES.map((t) => {
        const active = t.id === state.prefs.themeId;
        return `
          <button type="button" class="theme-popover-item ${active ? 'active' : ''}" data-theme-id="${t.id}">
            <div class="theme-mini-thumb" style="background-image: url('${t.url}'), ${t.fallback};"></div>
            <div class="theme-mini-meta">
              <span class="theme-mini-name">${escapeHtml(t.name)}</span>
              <span class="theme-mini-desc">${escapeHtml(t.desc)}</span>
            </div>
            ${active ? '<span class="theme-active-dot"></span>' : ''}
          </button>
        `;
      }).join('');
    }

    // Settings Visual Gallery
    if (el.settingsThemeGallery) {
      el.settingsThemeGallery.innerHTML = IT_THEMES.map((t) => {
        const active = t.id === state.prefs.themeId;
        return `
          <button type="button" class="theme-card ${active ? 'active' : ''}" data-theme-id="${t.id}">
            <div class="theme-card-preview" style="background-image: url('${t.url}'), ${t.fallback};">
              ${active ? '<span class="theme-check-badge">ACTIVE</span>' : ''}
            </div>
            <div class="theme-card-info">
              <span class="theme-card-name">${escapeHtml(t.name)}</span>
              <span class="theme-card-desc">${escapeHtml(t.desc)}</span>
            </div>
          </button>
        `;
      }).join('');
    }
  }

  // Navigation & View Switching
  const NAV_META = {
    dashboard: {
      view: 'dashboard',
      topbarTitle: 'Dashboard',
      topbarSubtitle: 'Engineering Sprint Command Center',
      heroTitle: 'Good Morning! <span class="wave">👋</span>',
      heroSubtitle: "Here's what's happening with your engineering sprints today.",
      tableTitle: 'Engineering Tasks',
      showKpi: true,
      showAnalytics: true,
      statusPreset: 'all',
    },
    'my-tasks': {
      view: 'dashboard',
      topbarTitle: 'My Tasks',
      topbarSubtitle: `Assigned to ${CURRENT_USER}`,
      heroTitle: 'My Assigned Tasks',
      heroSubtitle: `Focused engineering queue assigned directly to ${CURRENT_USER}.`,
      tableTitle: `Tasks for ${CURRENT_USER}`,
      showKpi: true,
      showAnalytics: false,
      statusPreset: 'all',
    },
    'all-tasks': {
      view: 'dashboard',
      topbarTitle: 'All Tasks',
      topbarSubtitle: 'Complete Sprint Backlog',
      heroTitle: 'All Engineering Tasks',
      heroSubtitle: 'Full searchable directory across every team member and priority.',
      tableTitle: 'All Tasks Directory',
      showKpi: false,
      showAnalytics: false,
      statusPreset: 'all',
    },
    'in-progress': {
      view: 'dashboard',
      topbarTitle: 'In Progress',
      topbarSubtitle: 'Active Development Stream',
      heroTitle: 'In Progress Tasks',
      heroSubtitle: 'Items currently being engineered, reviewed, or integrated.',
      tableTitle: 'Active In-Progress Queue',
      showKpi: false,
      showAnalytics: false,
      statusPreset: 'In Progress',
    },
    pending: {
      view: 'dashboard',
      topbarTitle: 'Pending',
      topbarSubtitle: 'Upcoming & Queued Items',
      heroTitle: 'Pending Tasks',
      heroSubtitle: 'Scheduled sprint deliverables waiting to start development.',
      tableTitle: 'Pending Queue',
      showKpi: false,
      showAnalytics: false,
      statusPreset: 'Pending',
    },
    completed: {
      view: 'dashboard',
      topbarTitle: 'Completed',
      topbarSubtitle: 'Shipped & Verified Work',
      heroTitle: 'Completed Tasks',
      heroSubtitle: 'Finished tasks delivered during the current release cycle.',
      tableTitle: 'Shipped Tasks Archive',
      showKpi: false,
      showAnalytics: false,
      statusPreset: 'Completed',
    },
    calendar: {
      view: 'calendar',
      topbarTitle: 'Calendar',
      topbarSubtitle: 'Monthly Deadline Timeline',
    },
    settings: {
      view: 'settings',
      topbarTitle: 'Settings',
      topbarSubtitle: 'IT Themes, Glass Blur & Data Controls',
    },
  };

  function navigateTo(navId) {
    const meta = NAV_META[navId] || NAV_META.dashboard;
    state.activeNav = navId;
    state.currentPage = 1;

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === navId);
    });

    el.topbarTitle.textContent = meta.topbarTitle;
    el.topbarSubtitle.textContent = meta.topbarSubtitle;

    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const targetView = el[`view-${meta.view}`];
    if (targetView) targetView.classList.add('active');

    if (meta.view === 'dashboard') {
      el.heroTitle.innerHTML = meta.heroTitle;
      el.heroSubtitle.textContent = meta.heroSubtitle;
      el.tableTitle.textContent = meta.tableTitle;
      el.kpiGrid.classList.toggle('hidden', !meta.showKpi);
      el.analyticsSection.classList.toggle('hidden', !meta.showAnalytics);

      state.statusFilter = meta.statusPreset;
      el.statusFilter.value = meta.statusPreset;

      if (meta.showAnalytics) {
        requestAnimationFrame(() => updateCharts());
      }
      renderTable();
    } else if (meta.view === 'calendar') {
      renderCalendar();
    } else if (meta.view === 'settings') {
      el.settingsTaskCount.textContent = String(state.tasks.length);
      renderThemeControls();
    }

    closeSidebarDrawer();
    closeAllPopovers();
    refreshIcons();
  }

  // Mobile Sidebar Drawer
  function openSidebarDrawer() {
    el.sidebar.classList.add('open');
    el.sidebarBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebarDrawer() {
    el.sidebar.classList.remove('open');
    el.sidebarBackdrop.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Popovers
  function closeAllPopovers() {
    [el.themePopover, el.notifPopover, el.profilePopover].forEach((p) => {
      if (p) p.classList.add('hidden');
    });
    [el.themeQuickBtn, el.notifBtn, el.profileMenuBtn].forEach((b) => {
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }

  function togglePopover(popover, triggerBtn) {
    const isHidden = popover.classList.contains('hidden');
    closeAllPopovers();
    if (isHidden) {
      popover.classList.remove('hidden');
      triggerBtn.setAttribute('aria-expanded', 'true');
    }
  }

  // Notifications
  function renderNotifications() {
    const overdue = state.tasks.filter((t) => t.status === 'Overdue');
    const dueSoon = state.tasks.filter((t) => t.status !== 'Completed' && t.dueDate >= TODAY_ISO && t.dueDate <= '2026-12-31');

    const items = [];
    overdue.forEach((t) => {
      items.push({
        color: 'var(--rose)',
        text: `<strong>#${escapeHtml(t.id)}</strong> ${escapeHtml(t.title)} is overdue.`,
        time: `Due ${formatDateDisplay(t.dueDate)}`,
      });
    });
    dueSoon.forEach((t) => {
      items.push({
        color: 'var(--amber)',
        text: `<strong>#${escapeHtml(t.id)}</strong> ${escapeHtml(t.title)} is due soon.`,
        time: `Due ${formatDateDisplay(t.dueDate)}`,
      });
    });

    if (items.length === 0) {
      items.push({
        color: 'var(--emerald)',
        text: 'All sprint tasks are on schedule. Great engineering pace!',
        time: 'Just now',
      });
    }

    el.notifList.innerHTML = items.slice(0, 6).map((item) => `
      <div class="notif-item">
        <span class="notif-dot-inline" style="background: ${item.color};"></span>
        <div>
          <div class="notif-text">${item.text}</div>
          <div class="notif-time">${item.time}</div>
        </div>
      </div>
    `).join('');

    const showDot = !state.notifRead && overdue.length > 0;
    el.notifDot.classList.toggle('hidden', !showDot);
  }

  // KPI & Sidebar Badge Calculations
  function updateStatsAndBadges() {
    const total = state.tasks.length;
    const completed = state.tasks.filter((t) => t.status === 'Completed').length;
    const inProgress = state.tasks.filter((t) => t.status === 'In Progress').length;
    const pending = state.tasks.filter((t) => t.status === 'Pending').length;
    const overdue = state.tasks.filter((t) => t.status === 'Overdue').length;
    const myTasks = state.tasks.filter((t) => t.assignee === CURRENT_USER).length;

    const pct = (n) => (total === 0 ? 0 : Math.round((n / total) * 100));

    el.kpiTotal.textContent = String(total);
    el.kpiTotalBadge.textContent = total > 0 ? `+${Math.max(4, total * 2)}%` : '0%';
    el.kpiCompleted.textContent = String(completed);
    el.kpiCompletedBadge.textContent = `${pct(completed)}%`;
    el.kpiProgress.textContent = String(inProgress);
    el.kpiProgressBadge.textContent = `${pct(inProgress)}%`;
    el.kpiOverdue.textContent = String(overdue);
    el.kpiOverdueBadge.textContent = `${pct(overdue)}%`;

    el.kpiOverdueTrend.innerHTML = overdue === 0
      ? '<i data-lucide="check-circle-2"></i> all clear'
      : '<i data-lucide="trending-down"></i> needs attention';
    el.kpiOverdueTrend.className = `kpi-trend ${overdue === 0 ? 'trend-up' : 'trend-down'}`;

    // Sidebar badges
    el['badge-my-tasks'].textContent = String(myTasks);
    el['badge-all-tasks'].textContent = String(total);
    el['badge-in-progress'].textContent = String(inProgress);
    el['badge-pending'].textContent = String(pending);
    el['badge-completed'].textContent = String(completed);

    // Sprint progress bar
    const sprintPct = pct(completed);
    el.sprintPctLabel.textContent = `${sprintPct}%`;
    el.sprintProgressFill.style.width = `${sprintPct}%`;
    el.sprintSubLabel.textContent = `${completed} / ${total} tasks shipped`;

    if (el.settingsTaskCount) el.settingsTaskCount.textContent = String(total);
    if (el.doughnutTotal) el.doughnutTotal.textContent = String(total);
  }

  // Chart.js Visualizations (Dark Glass Styled)
  function initOrUpdateCharts() {
    if (!window.Chart) return;

    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    const counts = {
      completed: state.tasks.filter((t) => t.status === 'Completed').length,
      inProgress: state.tasks.filter((t) => t.status === 'In Progress').length,
      pending: state.tasks.filter((t) => t.status === 'Pending').length,
      overdue: state.tasks.filter((t) => t.status === 'Overdue').length,
      high: state.tasks.filter((t) => t.priority === 'High').length,
      medium: state.tasks.filter((t) => t.priority === 'Medium').length,
      low: state.tasks.filter((t) => t.priority === 'Low').length,
    };

    const weeklyCompleted = [2, 3, 2, 4, 3, Math.max(1, counts.completed), counts.completed + 1];
    const weeklyCreated = [3, 2, 4, 3, 5, Math.max(2, counts.inProgress + 1), Math.max(2, counts.pending + 1)];

    const sharedTooltip = {
      backgroundColor: 'rgba(15, 23, 42, 0.92)',
      borderColor: 'rgba(255, 255, 255, 0.16)',
      borderWidth: 1,
      titleColor: '#f8fafc',
      bodyColor: '#cbd5e1',
      padding: 10,
      cornerRadius: 10,
      titleFont: { family: "'JetBrains Mono', monospace", size: 11, weight: '600' },
      bodyFont: { family: "'Inter', sans-serif", size: 12 },
    };

    // 1. Weekly Productivity Line Chart
    const weeklyCtx = document.getElementById('weeklyChart');
    if (weeklyCtx) {
      const ctx2d = weeklyCtx.getContext('2d');
      const cyanGrad = ctx2d.createLinearGradient(0, 0, 0, 220);
      cyanGrad.addColorStop(0, 'rgba(56, 189, 248, 0.32)');
      cyanGrad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

      const violetGrad = ctx2d.createLinearGradient(0, 0, 0, 220);
      violetGrad.addColorStop(0, 'rgba(139, 92, 246, 0.25)');
      violetGrad.addColorStop(1, 'rgba(139, 92, 246, 0.0)');

      if (!state.charts.weekly) {
        state.charts.weekly = new Chart(ctx2d, {
          type: 'line',
          data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [
              {
                label: 'Completed',
                data: weeklyCompleted,
                borderColor: '#38bdf8',
                backgroundColor: cyanGrad,
                borderWidth: 2.5,
                fill: true,
                tension: 0.42,
                pointRadius: 3.5,
                pointHoverRadius: 6,
                pointBackgroundColor: '#38bdf8',
                pointBorderColor: '#0f172a',
                pointBorderWidth: 2,
              },
              {
                label: 'Logged',
                data: weeklyCreated,
                borderColor: '#8b5cf6',
                backgroundColor: violetGrad,
                borderWidth: 2,
                borderDash: [4, 4],
                fill: true,
                tension: 0.42,
                pointRadius: 3,
                pointHoverRadius: 5,
                pointBackgroundColor: '#8b5cf6',
                pointBorderColor: '#0f172a',
                pointBorderWidth: 2,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: {
                position: 'top',
                align: 'end',
                labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, color: '#cbd5e1', font: { size: 11.5 } },
              },
              tooltip: sharedTooltip,
            },
            scales: {
              x: {
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                ticks: { font: { family: "'JetBrains Mono', monospace", size: 11 }, color: '#94a3b8' },
              },
              y: {
                beginAtZero: true,
                grid: { color: 'rgba(255, 255, 255, 0.06)' },
                ticks: { stepSize: 1, font: { family: "'JetBrains Mono', monospace", size: 11 }, color: '#94a3b8' },
              },
            },
          },
        });
      } else {
        state.charts.weekly.data.datasets[0].data = weeklyCompleted;
        state.charts.weekly.data.datasets[1].data = weeklyCreated;
        state.charts.weekly.update();
      }
    }

    // 2. Status Distribution Doughnut Chart
    const statusCtx = document.getElementById('statusChart');
    if (statusCtx) {
      const statusData = [counts.completed, counts.inProgress, counts.pending, counts.overdue];
      if (!state.charts.status) {
        state.charts.status = new Chart(statusCtx.getContext('2d'), {
          type: 'doughnut',
          data: {
            labels: ['Completed', 'In Progress', 'Pending', 'Overdue'],
            datasets: [
              {
                data: statusData,
                backgroundColor: ['#10b981', '#3b82f6', '#64748b', '#f43f5e'],
                borderColor: 'rgba(15, 23, 42, 0.85)',
                borderWidth: 3,
                hoverOffset: 7,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
              legend: {
                position: 'bottom',
                labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, padding: 12, color: '#cbd5e1', font: { size: 11 } },
              },
              tooltip: sharedTooltip,
            },
          },
        });
      } else {
        state.charts.status.data.datasets[0].data = statusData;
        state.charts.status.update();
      }
    }

    // 3. Priority Distribution Bar Chart
    const prioCtx = document.getElementById('priorityChart');
    if (prioCtx) {
      const prioData = [counts.high, counts.medium, counts.low];
      if (!state.charts.priority) {
        state.charts.priority = new Chart(prioCtx.getContext('2d'), {
          type: 'bar',
          data: {
            labels: ['High', 'Medium', 'Low'],
            datasets: [
              {
                label: 'Tasks',
                data: prioData,
                backgroundColor: ['rgba(244, 63, 94, 0.78)', 'rgba(245, 158, 11, 0.78)', 'rgba(16, 185, 129, 0.78)'],
                borderColor: ['#f43f5e', '#f59e0b', '#10b981'],
                borderWidth: 1.5,
                borderRadius: 10,
                borderSkipped: false,
                barThickness: 34,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: sharedTooltip,
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: { font: { family: "'JetBrains Mono', monospace", size: 11.5 }, color: '#cbd5e1' },
              },
              y: {
                beginAtZero: true,
                grid: { color: 'rgba(255, 255, 255, 0.06)' },
                ticks: { stepSize: 1, font: { family: "'JetBrains Mono', monospace", size: 11 }, color: '#94a3b8' },
              },
            },
          },
        });
      } else {
        state.charts.priority.data.datasets[0].data = prioData;
        state.charts.priority.update();
      }
    }
  }

  function updateCharts() {
    initOrUpdateCharts();
  }

  // Filtering & Sorting
  function taskMatchesQuery(t, query) {
    const rawQ = String(query || '').trim().toLowerCase();
    if (!rawQ) return true;
    const q = rawQ.replace(/^#/, '');
    const hay = `${t.id || ''} #${t.id || ''} ${t.title || ''} ${t.description || ''} ${t.assignee || ''} ${t.priority || ''} ${t.status || ''}`.toLowerCase();
    return hay.includes(rawQ) || hay.includes(q);
  }

  function getFilteredTasks() {
    const rawQ = String(state.searchQuery || '').trim();
    const prioRank = { High: 3, Medium: 2, Low: 1 };
    const statusRank = { Overdue: 4, 'In Progress': 3, Pending: 2, Completed: 1 };

    let list = state.tasks.filter((t) => {
      if (rawQ) {
        if (!taskMatchesQuery(t, rawQ)) return false;
      } else {
        if (state.activeNav === 'my-tasks' && t.assignee !== CURRENT_USER) return false;
      }
      if (state.statusFilter !== 'all' && !rawQ && t.status !== state.statusFilter) return false;
      if (state.priorityFilter !== 'all' && t.priority !== state.priorityFilter) return false;
      return true;
    });

    list.sort((a, b) => {
      let cmp = 0;
      const key = state.sortKey;
      if (key === 'priority') {
        cmp = (prioRank[a.priority] || 0) - (prioRank[b.priority] || 0);
      } else if (key === 'status') {
        cmp = (statusRank[a.status] || 0) - (statusRank[b.status] || 0);
      } else if (key === 'id') {
        const na = parseInt(String(a.id).replace(/\D/g, ''), 10) || 0;
        const nb = parseInt(String(b.id).replace(/\D/g, ''), 10) || 0;
        cmp = na - nb;
      } else {
        cmp = String(a[key] || '').localeCompare(String(b[key] || ''));
      }
      return state.sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }

  // Render Task Table
  function renderTable() {
    const filtered = getFilteredTasks();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.currentPage > totalPages) state.currentPage = totalPages;

    const startIdx = (state.currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    el.tableCountPill.textContent = `${total} ${total === 1 ? 'item' : 'items'}`;

    // Sort indicator classes
    document.querySelectorAll('.task-table th.sortable').forEach((th) => {
      th.classList.remove('sort-asc', 'sort-desc');
      if (th.dataset.sort === state.sortKey) {
        th.classList.add(state.sortDir === 'asc' ? 'sort-asc' : 'sort-desc');
      }
    });

    if (total === 0) {
      el.taskTableBody.innerHTML = '';
      el.tableEmptyState.classList.remove('hidden');
      el.tableFooter.classList.add('hidden');
      refreshIcons();
      return;
    }

    el.tableEmptyState.classList.add('hidden');
    el.tableFooter.classList.remove('hidden');

    el.taskTableBody.innerHTML = pageItems.map((t) => {
      const done = t.status === 'Completed';
      const prioCls = `priority-${t.priority.toLowerCase()}`;
      const statusCls = `status-${t.status.toLowerCase().replace(/\s+/g, '-')}`;
      const isOverdue = t.status === 'Overdue';

      return `
        <tr class="${done ? 'task-row-done' : ''}" data-task-id="${escapeHtml(t.id)}">
          <td class="col-check">
            <input
              type="checkbox"
              class="task-check"
              data-action="toggle-complete"
              data-id="${escapeHtml(t.id)}"
              ${done ? 'checked' : ''}
              aria-label="Mark ${escapeHtml(t.title)} as completed"
            />
          </td>
          <td>
            <div class="task-cell">
              <div class="task-cell-top">
                <span class="task-id">#${escapeHtml(t.id)}</span>
                <span class="task-name">${escapeHtml(t.title)}</span>
              </div>
              <span class="task-desc-preview">${escapeHtml(t.description || 'No description provided.')}</span>
            </div>
          </td>
          <td>
            <div class="assignee-cell">
              <span class="assignee-avatar" style="background: ${getAvatarGradient(t.assignee)};">${escapeHtml(getInitials(t.assignee))}</span>
              <span class="assignee-name">${escapeHtml(t.assignee)}</span>
            </div>
          </td>
          <td>
            <span class="pill ${prioCls}">
              <span class="pill-dot"></span>${escapeHtml(t.priority)}
            </span>
          </td>
          <td class="due-cell ${isOverdue ? 'overdue-text' : ''}">${formatDateDisplay(t.dueDate)}</td>
          <td>
            <span class="pill ${statusCls}">${escapeHtml(t.status)}</span>
          </td>
          <td class="col-actions">
            <div class="row-actions">
              <button type="button" class="action-btn edit" data-action="edit" data-id="${escapeHtml(t.id)}" title="Edit task" aria-label="Edit ${escapeHtml(t.title)}">
                <i data-lucide="pencil"></i>
              </button>
              <button type="button" class="action-btn delete" data-action="delete" data-id="${escapeHtml(t.id)}" title="Delete task" aria-label="Delete ${escapeHtml(t.title)}">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Showing range & Pagination
    const endIdx = Math.min(startIdx + PAGE_SIZE, total);
    el.tableShowingText.textContent = `Showing ${startIdx + 1}–${endIdx} of ${total}`;

    let pagHtml = `<button type="button" class="page-btn" data-page="${state.currentPage - 1}" ${state.currentPage === 1 ? 'disabled' : ''}>Prev</button>`;
    for (let p = 1; p <= totalPages; p++) {
      pagHtml += `<button type="button" class="page-btn ${p === state.currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`;
    }
    pagHtml += `<button type="button" class="page-btn" data-page="${state.currentPage + 1}" ${state.currentPage === totalPages ? 'disabled' : ''}>Next</button>`;
    el.paginationControls.innerHTML = pagHtml;

    refreshIcons();
  }

  // Render Monthly Calendar
  function renderCalendar() {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];
    el.calMonthTitle.textContent = `${months[state.calMonth]} ${state.calYear}`;

    const firstDay = new Date(state.calYear, state.calMonth, 1).getDay();
    const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
    const prevMonthDays = new Date(state.calYear, state.calMonth, 0).getDate();

    const cells = [];
    // Leading days from previous month
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const pm = state.calMonth === 0 ? 12 : state.calMonth;
      const py = state.calMonth === 0 ? state.calYear - 1 : state.calYear;
      const iso = `${py}-${String(pm).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso, outside: true });
    }
    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso, outside: false });
    }
    // Trailing days to complete grid
    const remainder = (7 - (cells.length % 7)) % 7;
    for (let d = 1; d <= remainder; d++) {
      const nm = state.calMonth === 11 ? 1 : state.calMonth + 2;
      const ny = state.calMonth === 11 ? state.calYear + 1 : state.calYear;
      const iso = `${ny}-${String(nm).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, iso, outside: true });
    }

    el.calendarGrid.innerHTML = cells.map((cell) => {
      const isToday = cell.iso === TODAY_ISO;
      const dayTasks = state.tasks.filter((t) => t.dueDate === cell.iso);
      const chips = dayTasks.slice(0, 3).map((t) => `
        <div class="cal-event-chip prio-${t.priority.toLowerCase()}" data-cal-task="${escapeHtml(t.id)}" title="#${escapeHtml(t.id)} — ${escapeHtml(t.title)} (${escapeHtml(t.status)})">
          #${escapeHtml(t.id)} ${escapeHtml(t.title)}
        </div>
      `).join('');
      const more = dayTasks.length > 3 ? `<div class="cal-event-chip prio-low">+${dayTasks.length - 3} more</div>` : '';

      return `
        <div class="cal-day ${cell.outside ? 'outside' : ''} ${isToday ? 'today' : ''}" data-cal-date="${cell.iso}">
          <div class="cal-day-num">
            <span>${cell.day}</span>
            ${isToday ? '<span class="today-tag">TODAY</span>' : ''}
          </div>
          <div class="cal-events">${chips}${more}</div>
        </div>
      `;
    }).join('');
  }

  // Full Re-Render Sync
  function syncAll() {
    saveTasks();
    updateStatsAndBadges();
    updateCharts();
    renderTable();
    renderCalendar();
    renderNotifications();
    refreshIcons();
  }

  // Real-time Firestore listener (auto-seeds sample tasks if collection is empty)
  let firestoreUnsub = null;
  let hasSeededCloud = false;

  function setPersistenceBadge(text, isError = false) {
    if (!el.settingsPersistenceLabel) return;
    el.settingsPersistenceLabel.textContent = text;
    el.settingsPersistenceLabel.classList.toggle('text-emerald', !isError);
    el.settingsPersistenceLabel.style.color = isError ? 'var(--amber)' : '';
  }

  function startFirestoreSync() {
    if (firestoreUnsub) return;
    setPersistenceBadge('Connecting...');

    firestoreUnsub = onSnapshot(
      tasksCol,
      async (snapshot) => {
        // If collection is completely empty on first connect, seed sample engineering tasks once
        if (snapshot.empty && !hasSeededCloud) {
          hasSeededCloud = true;
          try {
            const batch = writeBatch(db);
            SAMPLE_TASKS.forEach((task) => {
              const ref = doc(tasksCol);
              batch.set(ref, {
                ...task,
                createdAt: Date.now(),
              });
            });
            await batch.commit();
            showToast('Initialized sample tasks in Firebase Firestore.', 'info');
            return;
          } catch (err) {
            console.error('Firestore seed error:', err);
            setPersistenceBadge('Local Fallback', true);
            showToast('Could not seed Firestore — check Firestore rules.', 'error');
            return;
          }
        }

        const cloudTasks = [];
        snapshot.forEach((snapDoc) => {
          const data = snapDoc.data() || {};
          cloudTasks.push({
            docId: snapDoc.id,
            id: data.id || snapDoc.id.slice(0, 6).toUpperCase(),
            title: data.title || 'Untitled Task',
            description: data.description || '',
            assignee: data.assignee === 'Alex Rivera' ? CURRENT_USER : (data.assignee || CURRENT_USER),
            startDate: data.startDate || TODAY_ISO,
            dueDate: data.dueDate || TODAY_ISO,
            priority: data.priority || 'Medium',
            status: data.status || 'Pending',
            prevStatus: data.prevStatus || (data.status === 'Completed' ? 'In Progress' : (data.status || 'Pending')),
            createdAt: data.createdAt || 0,
          });
        });

        state.tasks = cloudTasks;
        setPersistenceBadge('Firestore Live');
        syncAll();
        if (String(state.searchQuery || '').trim()) {
          renderGlobalSearchDropdown();
        }
      },
      (err) => {
        console.error('Firestore onSnapshot error:', err);
        setPersistenceBadge('Offline Cache', true);
        showToast('Firestore sync error — showing cached tasks.', 'error');
      }
    );
  }

  // Modals: Create / Edit Task
  function openTaskModal(task = null, presetDueDate = '') {
    el.titleError.classList.add('hidden');
    el.dueDateError.classList.add('hidden');

    if (task) {
      el.taskModalEyebrow.textContent = `EDIT #${task.id}`;
      el.taskModalTitle.textContent = 'Edit Task';
      el.editingTaskId.value = task.id;
      el.taskTitleInput.value = task.title;
      el.taskDescInput.value = task.description || '';
      el.taskAssigneeInput.value = task.assignee;
      el.taskPriorityInput.value = task.priority;
      el.taskStartDateInput.value = task.startDate || TODAY_ISO;
      el.taskDueDateInput.value = task.dueDate || TODAY_ISO;
      el.taskStatusInput.value = task.status;
    } else {
      el.taskModalEyebrow.textContent = 'NEW TASK';
      el.taskModalTitle.textContent = 'Create New Task';
      el.editingTaskId.value = '';
      el.taskForm.reset();
      el.taskAssigneeInput.value = CURRENT_USER;
      el.taskPriorityInput.value = 'Medium';
      el.taskStartDateInput.value = TODAY_ISO;
      el.taskDueDateInput.value = presetDueDate || TODAY_ISO;
      el.taskStatusInput.value = 'Pending';
    }

    el.taskModal.classList.remove('hidden');
    setTimeout(() => el.taskTitleInput.focus(), 60);
    refreshIcons();
  }

  function closeTaskModal() {
    el.taskModal.classList.add('hidden');
  }

  async function handleTaskSubmit(e) {
    e.preventDefault();
    const title = el.taskTitleInput.value.trim();
    const dueDate = el.taskDueDateInput.value;
    let valid = true;

    if (!title) {
      el.titleError.classList.remove('hidden');
      valid = false;
    } else {
      el.titleError.classList.add('hidden');
    }

    if (!dueDate) {
      el.dueDateError.classList.remove('hidden');
      valid = false;
    } else {
      el.dueDateError.classList.add('hidden');
    }

    if (!valid) {
      showToast('Please fill in the required fields.', 'error');
      return;
    }

    const editId = el.editingTaskId.value;
    const payload = {
      title,
      description: el.taskDescInput.value.trim(),
      assignee: el.taskAssigneeInput.value.trim() || CURRENT_USER,
      priority: el.taskPriorityInput.value,
      startDate: el.taskStartDateInput.value || TODAY_ISO,
      dueDate,
      status: el.taskStatusInput.value,
    };

    const submitBtn = el.saveTaskBtn;
    if (submitBtn) submitBtn.disabled = true;

    try {
      if (editId) {
        const existing = state.tasks.find((t) => t.id === editId);
        if (existing && existing.docId) {
          await updateDoc(doc(db, 'tasks', existing.docId), payload);
        } else {
          // Fallback local update if no docId yet
          const idx = state.tasks.findIndex((t) => t.id === editId);
          if (idx !== -1) state.tasks[idx] = { ...state.tasks[idx], ...payload };
          syncAll();
        }
        showToast(`Updated #${editId} — ${title}`, 'success');
      } else {
        const newId = generateNextTaskId();
        const newTask = {
          id: newId,
          ...payload,
          prevStatus: payload.status === 'Completed' ? 'In Progress' : payload.status,
          createdAt: Date.now(),
        };
        await addDoc(tasksCol, newTask);
        showToast(`Created #${newId} — ${title}`, 'success');
      }
      closeTaskModal();
    } catch (err) {
      console.error('Firestore save error:', err);
      showToast('Failed to save task to Firestore. Check connection/rules.', 'error');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  // Custom Delete Confirmation Modal
  function openConfirmDelete(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    state.pendingDeleteId = taskId;
    el.confirmTitle.textContent = `Delete #${task.id}?`;
    el.confirmMessage.textContent = `"${task.title}" will be permanently removed from your workspace.`;
    el.confirmModal.classList.remove('hidden');
    refreshIcons();
  }

  function closeConfirmModal() {
    state.pendingDeleteId = null;
    el.confirmModal.classList.add('hidden');
  }

  async function executeDelete() {
    if (!state.pendingDeleteId) return;
    const id = state.pendingDeleteId;
    const target = state.tasks.find((t) => t.id === id);
    closeConfirmModal();

    try {
      if (target && target.docId) {
        await deleteDoc(doc(db, 'tasks', target.docId));
      } else {
        state.tasks = state.tasks.filter((t) => t.id !== id);
        syncAll();
      }
      showToast(`Deleted task #${id}`, 'info');
    } catch (err) {
      console.error('Firestore delete error:', err);
      showToast(`Failed to delete #${id} from Firestore.`, 'error');
    }
  }

  // Toggle Complete
  async function toggleTaskCompleted(taskId, checked) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;

    const prevStatus = checked
      ? (task.status !== 'Completed' ? task.status : (task.prevStatus || 'In Progress'))
      : task.prevStatus;
    const nextStatus = checked
      ? 'Completed'
      : (task.prevStatus && task.prevStatus !== 'Completed' ? task.prevStatus : 'In Progress');

    try {
      if (task.docId) {
        await updateDoc(doc(db, 'tasks', task.docId), {
          status: nextStatus,
          prevStatus,
        });
      } else {
        task.status = nextStatus;
        task.prevStatus = prevStatus;
        syncAll();
      }
      showToast(
        checked ? `Completed #${task.id} — ${task.title}` : `Reopened #${task.id} as ${nextStatus}`,
        checked ? 'success' : 'info'
      );
    } catch (err) {
      console.error('Firestore toggle error:', err);
      showToast('Failed to update task status in Firestore.', 'error');
      renderTable();
    }
  }

  // Export JSON & Reset Demo Data
  function exportTasksJson() {
    const blob = new Blob([JSON.stringify(state.tasks, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-export-${TODAY_ISO}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported tasks JSON backup.', 'success');
  }

  function renderGlobalSearchDropdown() {
    if (!el.globalSearchDropdown) return;
    const rawQ = String(state.searchQuery || '').trim();
    if (!rawQ) {
      el.globalSearchDropdown.classList.add('hidden');
      el.globalSearchDropdown.innerHTML = '';
      return;
    }

    const matches = state.tasks.filter((t) => taskMatchesQuery(t, rawQ));
    el.globalSearchDropdown.classList.remove('hidden');

    if (matches.length === 0) {
      el.globalSearchDropdown.innerHTML = `<div class="search-dropdown-empty">No tasks match "<strong>${escapeHtml(rawQ)}</strong>"</div>`;
      return;
    }

    const rows = matches.slice(0, 8).map((t) => {
      const prioCls = `priority-${t.priority.toLowerCase()}`;
      return `
        <button type="button" class="search-result-item" data-search-id="${escapeHtml(t.id)}">
          <div class="search-result-top">
            <span class="task-id">#${escapeHtml(t.id)}</span>
            <span class="search-result-title">${escapeHtml(t.title)}</span>
          </div>
          <div class="search-result-meta">
            <span>${escapeHtml(t.assignee)}</span>
            <span class="pill ${prioCls}" style="padding: 1px 7px; font-size: 10px;">${escapeHtml(t.priority)}</span>
            <span>${escapeHtml(t.status)}</span>
          </div>
        </button>
      `;
    }).join('');

    el.globalSearchDropdown.innerHTML = `
      <div class="search-dropdown-head">
        <span>MATCHING TASKS</span>
        <span class="mono">${matches.length} found</span>
      </div>
      ${rows}
    `;
  }

  function hideGlobalSearchDropdown() {
    if (el.globalSearchDropdown) el.globalSearchDropdown.classList.add('hidden');
  }

  async function resetDemoTasks() {
    state.currentPage = 1;
    state.notifRead = false;
    localStorage.setItem(STORAGE_KEYS.NOTIF_READ, '0');

    try {
      const snap = await getDocs(tasksCol);
      const batch = writeBatch(db);
      snap.forEach((d) => batch.delete(d.ref));
      SAMPLE_TASKS.forEach((task) => {
        const ref = doc(tasksCol);
        batch.set(ref, { ...task, createdAt: Date.now() });
      });
      hasSeededCloud = true;
      await batch.commit();
      showToast('Restored 8 sample engineering tasks to Firestore.', 'info');
    } catch (err) {
      console.error('Firestore reset error:', err);
      showToast('Failed to reset Firestore demo tasks.', 'error');
    }
  }

  function clearAllFilters() {
    state.searchQuery = '';
    state.statusFilter = 'all';
    state.priorityFilter = 'all';
    state.currentPage = 1;
    if (el.globalSearchInput) el.globalSearchInput.value = '';
    if (el.tableSearchInput) el.tableSearchInput.value = '';
    el.statusFilter.value = 'all';
    el.priorityFilter.value = 'all';
    hideGlobalSearchDropdown();
    renderTable();
  }

  // Event Binding
  function bindEvents() {
    // Sidebar navigation
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(btn.dataset.nav);
      });
    });

    // Mobile drawer
    el.menuToggleBtn.addEventListener('click', openSidebarDrawer);
    el.sidebarCloseBtn.addEventListener('click', closeSidebarDrawer);
    el.sidebarBackdrop.addEventListener('click', closeSidebarDrawer);
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024 && el.sidebar.classList.contains('open')) {
        closeSidebarDrawer();
      }
    });

    // Global & Table Search sync (immediate filtering + live dropdown + restore on empty)
    const handleSearchInput = (value, source) => {
      state.searchQuery = value;
      if (source !== 'global' && el.globalSearchInput) el.globalSearchInput.value = value;
      if (source !== 'table' && el.tableSearchInput) el.tableSearchInput.value = value;
      state.currentPage = 1;

      if (source === 'global') {
        renderGlobalSearchDropdown();
      } else {
        hideGlobalSearchDropdown();
      }

      if (state.activeNav === 'calendar' || state.activeNav === 'settings') {
        return;
      }
      renderTable();
    };

    ['input', 'keyup', 'search'].forEach((evt) => {
      if (el.globalSearchInput) {
        el.globalSearchInput.addEventListener(evt, (e) => handleSearchInput(e.target.value, 'global'));
      }
      if (el.tableSearchInput) {
        el.tableSearchInput.addEventListener(evt, (e) => handleSearchInput(e.target.value, 'table'));
      }
    });

    if (el.globalSearchInput) {
      el.globalSearchInput.addEventListener('focus', () => {
        if (String(state.searchQuery || '').trim()) renderGlobalSearchDropdown();
      });
    }

    if (el.globalSearchDropdown) {
      el.globalSearchDropdown.addEventListener('click', (e) => {
        const item = e.target.closest('[data-search-id]');
        if (!item) return;
        const task = state.tasks.find((t) => t.id === item.dataset.searchId);
        hideGlobalSearchDropdown();
        if (task) {
          if (state.activeNav === 'calendar' || state.activeNav === 'settings') {
            navigateTo('all-tasks');
          } else {
            renderTable();
          }
          openTaskModal(task);
        }
      });
    }

    // Engineering Sprint Card button
    if (el.sprintCardBtn) {
      el.sprintCardBtn.addEventListener('click', () => {
        navigateTo('dashboard');
        state.searchQuery = '';
        state.priorityFilter = 'all';
        state.statusFilter = 'In Progress';
        if (el.globalSearchInput) el.globalSearchInput.value = '';
        if (el.tableSearchInput) el.tableSearchInput.value = '';
        if (el.priorityFilter) el.priorityFilter.value = 'all';
        if (el.statusFilter) el.statusFilter.value = 'In Progress';
        renderTable();
        el.tableTitle.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        showToast('Showing active Engineering Sprint 14 tasks (In Progress).', 'info');
      });
    }

    el.statusFilter.addEventListener('change', (e) => {
      state.statusFilter = e.target.value;
      state.currentPage = 1;
      renderTable();
    });

    el.priorityFilter.addEventListener('change', (e) => {
      state.priorityFilter = e.target.value;
      state.currentPage = 1;
      renderTable();
    });

    el.clearFiltersBtn.addEventListener('click', clearAllFilters);
    el.emptyResetBtn.addEventListener('click', clearAllFilters);

    // KPI Card click quick-filter
    document.querySelectorAll('[data-kpi-filter]').forEach((card) => {
      card.addEventListener('click', () => {
        const filter = card.dataset.kpiFilter;
        state.statusFilter = filter;
        el.statusFilter.value = filter;
        state.currentPage = 1;
        renderTable();
        el.tableTitle.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    // Column sorting
    document.querySelectorAll('.task-table th.sortable').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.dataset.sort;
        if (state.sortKey === key) {
          state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          state.sortKey = key;
          state.sortDir = 'asc';
        }
        renderTable();
      });
    });

    // Table row delegation (checkbox, edit, delete)
    el.taskTableBody.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;
      const id = target.dataset.id;

      if (action === 'toggle-complete') {
        toggleTaskCompleted(id, target.checked);
      } else if (action === 'edit') {
        const task = state.tasks.find((t) => t.id === id);
        if (task) openTaskModal(task);
      } else if (action === 'delete') {
        openConfirmDelete(id);
      }
    });

    // Pagination delegation
    el.paginationControls.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      state.currentPage = parseInt(btn.dataset.page, 10);
      renderTable();
    });

    // Popovers
    el.themeQuickBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePopover(el.themePopover, el.themeQuickBtn);
    });
    el.notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePopover(el.notifPopover, el.notifBtn);
    });
    el.profileMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      togglePopover(el.profilePopover, el.profileMenuBtn);
    });
    el.sidebarProfileBtn.addEventListener('click', () => navigateTo('settings'));

    el.markNotifReadBtn.addEventListener('click', () => {
      state.notifRead = true;
      localStorage.setItem(STORAGE_KEYS.NOTIF_READ, '1');
      el.notifDot.classList.add('hidden');
      showToast('Notifications marked as read.', 'info');
    });

    // Theme switching delegation (both popover and settings gallery)
    document.addEventListener('click', (e) => {
      const themeBtn = e.target.closest('[data-theme-id]');
      if (themeBtn) {
        state.prefs.themeId = themeBtn.dataset.themeId;
        applyAppearance(true);
        return;
      }

      const profileAction = e.target.closest('[data-action]');
      if (profileAction && el.profilePopover.contains(profileAction)) {
        const act = profileAction.dataset.action;
        closeAllPopovers();
        if (act === 'goto-my-tasks') navigateTo('my-tasks');
        else if (act === 'goto-settings') navigateTo('settings');
        else if (act === 'export-json') exportTasksJson();
        else if (act === 'reset-data') resetDemoTasks();
        return;
      }

      if (!e.target.closest('.popover-anchor')) {
        closeAllPopovers();
      }
      if (!e.target.closest('#globalSearchWrap')) {
        hideGlobalSearchDropdown();
      }
    });

    // Create task triggers
    el.createTaskBtn.addEventListener('click', () => openTaskModal());
    el.calendarCreateBtn.addEventListener('click', () => openTaskModal());

    // Task modal controls
    el.closeTaskModalBtn.addEventListener('click', closeTaskModal);
    el.cancelTaskBtn.addEventListener('click', closeTaskModal);
    el.taskForm.addEventListener('submit', handleTaskSubmit);
    el.taskModal.addEventListener('click', (e) => {
      if (e.target === el.taskModal) closeTaskModal();
    });

    // Confirm modal controls
    el.cancelConfirmBtn.addEventListener('click', closeConfirmModal);
    el.acceptConfirmBtn.addEventListener('click', executeDelete);
    el.confirmModal.addEventListener('click', (e) => {
      if (e.target === el.confirmModal) closeConfirmModal();
    });

    // Help modal controls
    el.helpBtn.addEventListener('click', () => {
      closeAllPopovers();
      el.helpModal.classList.remove('hidden');
      refreshIcons();
    });
    el.closeHelpModalBtn.addEventListener('click', () => el.helpModal.classList.add('hidden'));
    el.helpModal.addEventListener('click', (e) => {
      if (e.target === el.helpModal) el.helpModal.classList.add('hidden');
    });

    // Calendar navigation & day clicks
    el.calPrevBtn.addEventListener('click', () => {
      state.calMonth -= 1;
      if (state.calMonth < 0) {
        state.calMonth = 11;
        state.calYear -= 1;
      }
      renderCalendar();
    });
    el.calNextBtn.addEventListener('click', () => {
      state.calMonth += 1;
      if (state.calMonth > 11) {
        state.calMonth = 0;
        state.calYear += 1;
      }
      renderCalendar();
    });
    el.calTodayBtn.addEventListener('click', () => {
      state.calYear = 2026;
      state.calMonth = 11;
      renderCalendar();
    });
    el.calendarGrid.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-cal-task]');
      if (chip) {
        const task = state.tasks.find((t) => t.id === chip.dataset.calTask);
        if (task) openTaskModal(task);
        return;
      }
      const dayCell = e.target.closest('[data-cal-date]');
      if (dayCell) {
        openTaskModal(null, dayCell.dataset.calDate);
      }
    });

    // Settings live sliders
    el.blurRange.addEventListener('input', (e) => {
      state.prefs.blur = parseInt(e.target.value, 10);
      applyAppearance(false);
    });
    el.overlayRange.addEventListener('input', (e) => {
      state.prefs.overlay = parseInt(e.target.value, 10);
      applyAppearance(false);
    });
    el.resetAppearanceBtn.addEventListener('click', () => {
      state.prefs = { ...DEFAULT_PREFS };
      applyAppearance(false);
      showToast('Appearance reset to default glass settings.', 'info');
    });
    // Settings Exit buttons
    if (el.settingsBackBtn) {
      el.settingsBackBtn.addEventListener('click', () => navigateTo('dashboard'));
    }
    if (el.settingsCloseBtn) {
      el.settingsCloseBtn.addEventListener('click', () => navigateTo('dashboard'));
    }

    el.settingsExportBtn.addEventListener('click', exportTasksJson);
    el.settingsResetDataBtn.addEventListener('click', resetDemoTasks);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const globalVisible = el.globalSearchInput && el.globalSearchInput.offsetParent !== null;
        const targetSearch = globalVisible ? el.globalSearchInput : el.tableSearchInput;
        if (targetSearch) {
          targetSearch.focus();
          targetSearch.select();
        }
        return;
      }

      if (e.key === 'Escape') {
        const hadOverlay =
          !el.taskModal.classList.contains('hidden') ||
          !el.confirmModal.classList.contains('hidden') ||
          !el.helpModal.classList.contains('hidden') ||
          el.sidebar.classList.contains('open') ||
          !el.themePopover.classList.contains('hidden') ||
          !el.notifPopover.classList.contains('hidden') ||
          !el.profilePopover.classList.contains('hidden');

        closeAllPopovers();
        hideGlobalSearchDropdown();
        closeTaskModal();
        closeConfirmModal();
        el.helpModal.classList.add('hidden');
        closeSidebarDrawer();

        if (!hadOverlay && state.activeNav === 'settings') {
          navigateTo('dashboard');
        }
        return;
      }

      if (!typing && e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (el.taskModal.classList.contains('hidden')) {
          e.preventDefault();
          openTaskModal();
        }
      }

      if (isMac && el.searchKbd) {
        el.searchKbd.textContent = '⌘ K';
      }
    });
  }

  // Bootstrap Application
  function init() {
    cacheDom();
    loadState();

    // Platform shortcut badge
    if (/Mac|iPhone|iPad/.test(navigator.platform) && el.searchKbd) {
      el.searchKbd.textContent = '⌘ K';
    }

    el.liveDateText.textContent = formatDateDisplay(TODAY_ISO);

    applyAppearance(false);
    bindEvents();
    syncAll();
    refreshIcons();
    startFirestoreSync();

    // Ensure Lucide & Chart.js render even if module finishes before CDN scripts
    window.addEventListener('load', () => {
      refreshIcons();
      updateCharts();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
