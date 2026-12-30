/* ============================================================
   TASKFLOW OPS — Office Operations Management System
   Firebase JS SDK v13.5.1 Modular CDN (Auth + Cloud Firestore)
   ============================================================ */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

// Existing Firebase Project Configuration (taskflow-24004)
const firebaseConfig = {
  apiKey: "AIzaSyCknk28Cd4G4O4r4d1wFoXmqVKpqNmu8t4",
  authDomain: "taskflow-24004.firebaseapp.com",
  projectId: "taskflow-24004",
  storageBucket: "taskflow-24004.firebasestorage.app",
  messagingSenderId: "163461185316",
  appId: "1:163461185316:web:2238629bd3c6755a80fdb1"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

// Firestore Collections
const usersCol = collection(db, 'users');
const teamsCol = collection(db, 'teams');
const tasksCol = collection(db, 'tasks');
const attendanceCol = collection(db, 'attendance');
const leavesCol = collection(db, 'leaves');
const meetingsCol = collection(db, 'meetings');
const announcementsCol = collection(db, 'announcements');
const holidaysCol = collection(db, 'holidays');

(() => {
  'use strict';

  const STORAGE_KEYS = {
    PREFS: 'taskflow_prefs_v1',
    NOTIF_READ: 'taskflow_notif_read_v1',
  };

  const PAGE_SIZE = 8;

  // 4 Switchable High-Resolution IT Background Photo Themes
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

  const DEFAULT_PREFS = { themeId: 'cyber-server', blur: 18, overlay: 62 };

  // Central Reactive Application State
  const state = {
    currentUser: null,
    userProfile: null,
    allUsers: [],       // All users in Firestore (Directory)
    employees: [],      // Users with role == 'employee'
    teams: [],          // Firestore teams collection
    rawTasks: [],       // All tasks snapshot (filtered into state.tasks by role/team)
    tasks: [],
    attendance: [],
    leaves: [],
    meetings: [],
    announcements: [],
    holidays: [],
    prefs: { ...DEFAULT_PREFS },
    activeNav: 'dashboard',
    searchQuery: '',
    employeeFilter: 'all',
    statusFilter: 'all',
    priorityFilter: 'all',
    sortKey: 'id',
    sortDir: 'asc',
    currentPage: 1,
    attDateFilter: '',
    perfMonth: '',
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(),
    pendingDeleteId: null,
    notifRead: false,
  };

  let unsubs = [];
  const el = {};

  // ============================================================
  // DOM CACHE & DATE HELPERS
  // ============================================================
  function cacheDom() {
    const ids = [
      'bgImageLayer', 'sidebar', 'sidebarBackdrop', 'sidebarCloseBtn', 'menuToggleBtn',
      'authOverlay', 'authTabLogin', 'authTabSignup', 'authError', 'loginForm', 'signupForm',
      'loginEmail', 'loginPassword', 'loginSubmitBtn',
      'signupName', 'signupDept', 'signupPhone', 'signupEmail', 'signupPassword', 'signupSubmitBtn', 'authLoading',
      'appShell', 'roleChip', 'navTasksLabel',
      'sidebarAvatar', 'sidebarProfileName', 'sidebarProfileRole', 'sidebarProfileBtn',
      'topbarAvatar', 'topbarProfileName', 'topbarProfileRole',
      'popoverAvatar', 'popoverProfileName', 'popoverProfileEmail',
      'topbarTitle', 'topbarSubtitle', 'globalSearchWrap', 'globalSearchInput', 'globalSearchDropdown', 'searchKbd',
      'themeQuickBtn', 'themePopover', 'themePopoverList',
      'notifBtn', 'notifDot', 'notifPopover', 'notifList', 'markNotifReadBtn',
      'profileMenuBtn', 'profilePopover',
      'view-dashboard', 'view-teams', 'view-attendance', 'view-performance', 'view-leaves', 'view-comms', 'view-directory', 'view-calendar', 'view-settings',
      'heroTitle', 'heroSubtitle', 'liveDateText', 'createTaskBtn', 'createTaskBtnLabel', 'exportTasksCsvBtn',
      'quickAttBanner', 'quickAttTitle', 'quickAttSub', 'quickAttGotoBtn',
      'kpiGrid', 'kpiCompleted', 'kpiCompletedBadge', 'kpiProgress', 'kpiProgressBadge',
      'kpiPending', 'kpiPendingBadge', 'kpiOverdue', 'kpiOverdueBadge', 'kpiOverdueTrend',
      'sprintCardBtn', 'sprintPctLabel', 'sprintProgressFill', 'sprintSubLabel',
      'tableTitle', 'tableCountPill', 'tableSearchInput', 'employeeFilter', 'statusFilter', 'priorityFilter',
      'clearFiltersBtn', 'taskTableBody', 'tableEmptyState', 'emptyResetBtn',
      'tableFooter', 'tableShowingText', 'paginationControls',
      'badge-all-tasks', 'badge-teams', 'badge-pending-leaves',
      // Teams & Team Task Modal
      'createTeamBtn', 'assignTeamTaskBtn', 'teamsHeroTitle', 'teamsHeroSubtitle', 'teamsGrid',
      'teamModal', 'teamModalEyebrow', 'teamModalTitle', 'closeTeamModalBtn', 'teamForm',
      'editingTeamId', 'teamNameInput', 'teamProjectInput', 'teamDescInput', 'teamMembersChecklist', 'cancelTeamBtn', 'saveTeamBtn',
      'teamTaskModal', 'closeTeamTaskModalBtn', 'teamTaskForm', 'teamTaskTitleInput', 'teamTaskTitleError',
      'teamTaskDescInput', 'teamTaskTeamSelect', 'teamTaskTeamError', 'teamTaskPriorityInput',
      'teamTaskStartDateInput', 'teamTaskDueDateInput', 'teamTaskDueError', 'teamTaskStatusInput', 'cancelTeamTaskBtn', 'saveTeamTaskBtn',
      // Attendance
      'exportAttendanceCsvBtn', 'employeeAttendancePanel', 'adminAttendancePanel',
      'empAttDateLabel', 'empAttStatusPill', 'empCheckInTime', 'empCheckOutTime', 'empTotalHours',
      'empEodNoteInput', 'empCheckInBtn', 'empCheckOutBtn', 'empSaveEodBtn', 'empAttendanceBody',
      'adminAttCountPill', 'adminAttDateFilter', 'adminAttAllDatesBtn', 'adminAttendanceBody',
      // Performance & Individual Performance Modal
      'perfMonthInput', 'exportPerfCsvBtn', 'topPerformerBanner', 'topPerfHighlightName', 'topPerfHighlightBadge',
      'topPerfHighlightOnTime', 'topPerfHighlightDone', 'topPerfHighlightHours',
      'perfTopBadge', 'perfTopName', 'perfOnTimeRate', 'perfAvgHours', 'perfTasksRatio', 'perfTasksDone', 'perfMonthLabel', 'perfTableBody',
      'perfDetailModal', 'perfDetailMonth', 'perfDetailName', 'perfDetailMeta', 'closePerfDetailBtn', 'closePerfDetailFooterBtn',
      'perfDetailIndicatorWrap', 'perfDetailBarFill', 'perfDetAssigned', 'perfDetCompleted', 'perfDetOnTime', 'perfDetOverdue', 'perfDetHours',
      'perfDetailTasksBody', 'perfDetailAttBody',
      // Leaves
      'leavesSubtitle', 'employeeLeaveFormCard', 'leaveForm', 'leaveTypeInput', 'leaveFromInput', 'leaveToInput', 'leaveReasonInput',
      'submitLeaveBtn', 'leaveListTitle', 'leaveCountPill', 'leaveTableBody',
      // Comms
      'meetingForm', 'editingMeetingId', 'meetingTitleInput', 'meetingLinkInput', 'meetingDateInput', 'meetingTimeInput', 'meetingSubmitBtn', 'meetingCancelEditBtn', 'meetingsList',
      'announcementForm', 'editingAnnId', 'annTitleInput', 'annPriorityInput', 'annMessageInput', 'annSubmitBtn', 'annCancelEditBtn', 'announcementsList',
      // Directory & Holidays
      'holidayForm', 'editingHolidayId', 'holidayDateInput', 'holidayNameInput', 'holidaySubmitBtn', 'holidayCancelEditBtn', 'holidaysList', 'directoryCountPill', 'directoryTableBody',
      // Calendar & Settings
      'calPrevBtn', 'calNextBtn', 'calTodayBtn', 'calMonthTitle', 'calendarGrid', 'calendarCreateBtn', 'calendarCreateBtnLabel',
      'profileUpdateForm', 'profileDeptInput', 'profilePhoneInput', 'saveProfileBtn',
      'settingsThemeGallery', 'activeThemeBadge', 'blurRange', 'blurValueLabel',
      'overlayRange', 'overlayValueLabel', 'settingsBackBtn', 'resetAppearanceBtn',
      // Modals
      'taskModal', 'taskModalEyebrow', 'taskModalTitle', 'closeTaskModalBtn', 'taskForm',
      'editingTaskId', 'taskTitleInput', 'titleError', 'taskDescInput',
      'assigneeFieldGroup', 'taskAssigneeSelect', 'assigneeError',
      'taskPriorityInput', 'taskStartDateInput',
      'taskDueDateInput', 'dueDateError', 'taskStatusInput', 'cancelTaskBtn', 'saveTaskBtn',
      'reportModal', 'reportModalEyebrow', 'reportModalTitle', 'closeReportModalBtn', 'reportForm',
      'reportTaskDocId', 'reportTaskIdBadge', 'reportTaskDueBadge', 'reportTaskDesc',
      'reportStatusSelect', 'reportNotesInput', 'cancelReportBtn', 'saveReportBtn',
      'confirmModal', 'confirmTitle', 'confirmMessage', 'cancelConfirmBtn', 'acceptConfirmBtn',
      'toastContainer',
    ];
    ids.forEach((id) => { el[id] = document.getElementById(id); });
  }

  function isAdmin() {
    return state.userProfile?.role === 'admin';
  }

  function getTodayIso() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  function getCurrentMonthIso() {
    return getTodayIso().slice(0, 7);
  }

  function formatTimeNow() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function formatDateDisplay(iso) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return iso;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[m - 1]} ${String(d).padStart(2, '0')}, ${y}`;
  }

  function formatMonthDisplay(ym) {
    if (!ym) return '—';
    const [y, m] = ym.split('-').map(Number);
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return y && m ? `${months[m - 1]} ${y}` : ym;
  }

  // Automatic Overdue calculation: dueDate < today and status != "Completed"
  function getEffectiveStatus(task) {
    if (!task) return 'Pending';
    if (task.status === 'Completed') return 'Completed';
    if (task.dueDate && task.dueDate < getTodayIso()) return 'Overdue';
    return task.status || 'Pending';
  }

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
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase();
  }

  function getAvatarGradient(name) {
    const gradients = [
      'linear-gradient(135deg, #6366f1, #38bdf8)',
      'linear-gradient(135deg, #8b5cf6, #ec4899)',
      'linear-gradient(135deg, #0ea5e9, #10b981)',
      'linear-gradient(135deg, #f59e0b, #f43f5e)',
      'linear-gradient(135deg, #14b8a6, #6366f1)',
    ];
    let hash = 0;
    const s = String(name || '');
    for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) % gradients.length;
    return gradients[Math.abs(hash) % gradients.length];
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showToast(message, type = 'success') {
    const iconMap = { success: 'check-circle-2', error: 'alert-circle', info: 'sparkles' };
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

  // Plain JS CSV Export Helper (UTF-8 BOM for clean Excel compatibility)
  function downloadCsv(filename, headers, rows) {
    const escapeCsv = (val) => {
      const s = String(val ?? '').replace(/\r?\n/g, ' ');
      return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [
      headers.map(escapeCsv).join(','),
      ...rows.map((r) => r.map(escapeCsv).join(',')),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename}`, 'success');
  }

  // ============================================================
  // APPEARANCE / THEMES
  // ============================================================
  function loadPrefs() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PREFS);
      state.prefs = saved ? { ...DEFAULT_PREFS, ...JSON.parse(saved) } : { ...DEFAULT_PREFS };
      state.notifRead = localStorage.getItem(STORAGE_KEYS.NOTIF_READ) === '1';
    } catch {
      state.prefs = { ...DEFAULT_PREFS };
    }
  }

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
    renderThemeControls();
    localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(state.prefs));
    if (notify) showToast(`Theme switched to ${theme.name}`, 'info');
  }

  function renderThemeControls() {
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

  // ============================================================
  // FIREBASE AUTHENTICATION & REAL-TIME LISTENERS
  // ============================================================
  function switchAuthTab(mode) {
    const isLogin = mode === 'login';
    el.authTabLogin.classList.toggle('active', isLogin);
    el.authTabSignup.classList.toggle('active', !isLogin);
    el.loginForm.classList.toggle('hidden', !isLogin);
    el.signupForm.classList.toggle('hidden', isLogin);
    showAuthError('');
  }

  function showAuthError(message) {
    el.authError.textContent = message || '';
    el.authError.classList.toggle('hidden', !message);
  }

  function friendlyAuthError(err) {
    const code = err?.code || '';
    if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
      return 'Invalid email or password.';
    }
    if (code.includes('email-already-in-use')) return 'An account with this email already exists.';
    if (code.includes('weak-password')) return 'Password must be at least 6 characters.';
    if (code.includes('invalid-email')) return 'Please enter a valid email address.';
    return err?.message || 'Authentication failed.';
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    const email = el.loginEmail.value.trim();
    const password = el.loginPassword.value;
    if (!email || !password) return showAuthError('Please enter both email and password.');
    showAuthError('');
    el.loginSubmitBtn.disabled = true;
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      showAuthError(friendlyAuthError(err));
    } finally {
      el.loginSubmitBtn.disabled = false;
    }
  }

  async function handleSignupSubmit(e) {
    e.preventDefault();
    const name = el.signupName.value.trim();
    const department = el.signupDept.value.trim() || 'Operations';
    const phone = el.signupPhone.value.trim() || '';
    const email = el.signupEmail.value.trim();
    const password = el.signupPassword.value;
    if (!name || !email || !password) return showAuthError('Please fill in name, email, and password.');
    if (password.length < 6) return showAuthError('Password must be at least 6 characters.');

    showAuthError('');
    el.signupSubmitBtn.disabled = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        name,
        email,
        department,
        phone,
        role: 'employee',
        createdAt: Date.now(),
      });
      showToast(`Welcome to TASKFLOW OPS, ${name}!`, 'success');
    } catch (err) {
      showAuthError(friendlyAuthError(err));
    } finally {
      el.signupSubmitBtn.disabled = false;
    }
  }

  async function handleSignOut() {
    cleanupFirestoreListeners();
    try {
      await signOut(auth);
      showToast('Signed out.', 'info');
    } catch {
      showToast('Could not sign out.', 'error');
    }
  }

  function cleanupFirestoreListeners() {
    unsubs.forEach((fn) => { try { fn(); } catch {} });
    unsubs = [];
  }

  function startUserSubscriptions(user) {
    cleanupFirestoreListeners();
    const userRef = doc(db, 'users', user.uid);

    const uUnsub = onSnapshot(userRef, async (snap) => {
      if (!snap.exists()) {
        const fallback = {
          uid: user.uid,
          name: user.displayName || user.email?.split('@')[0] || 'Employee',
          email: user.email || '',
          department: 'Operations',
          phone: '',
          role: 'employee',
          createdAt: Date.now(),
        };
        try { await setDoc(userRef, fallback); } catch {}
        state.userProfile = fallback;
      } else {
        const d = snap.data();
        state.userProfile = {
          uid: d.uid || user.uid,
          name: d.name || user.displayName || 'User',
          email: d.email || user.email || '',
          department: d.department || 'Operations',
          phone: d.phone || '',
          role: String(d.role || '').toLowerCase().trim() === 'admin' ? 'admin' : 'employee',
        };
      }

      el.authOverlay.classList.add('hidden');
      el.appShell.classList.remove('hidden');
      applyRoleToUI();
      startModuleListeners();
    });
    unsubs.push(uUnsub);
  }

  function applyRoleToUI() {
    const p = state.userProfile;
    if (!p) return;
    const admin = isAdmin();
    document.body.classList.toggle('role-admin', admin);
    document.body.classList.toggle('role-employee', !admin);

    const initials = getInitials(p.name);
    const roleLabel = admin ? 'Admin / Manager' : 'Employee';
    el.sidebarAvatar.textContent = initials;
    el.sidebarProfileName.textContent = p.name;
    el.sidebarProfileRole.textContent = roleLabel;
    el.topbarAvatar.textContent = initials;
    el.topbarProfileName.textContent = p.name;
    el.topbarProfileRole.textContent = admin ? 'Manager' : 'Employee';
    el.popoverAvatar.textContent = initials;
    el.popoverProfileName.textContent = p.name;
    el.popoverProfileEmail.textContent = p.email;
    el.roleChip.textContent = admin ? 'ADMIN / MANAGER' : 'EMPLOYEE';
    el.roleChip.classList.toggle('is-admin', admin);

    el.navTasksLabel.textContent = admin ? 'All Tasks' : 'My Tasks';
    el.createTaskBtnLabel.textContent = admin ? 'Assign Task' : 'Add Self-Task';
    el.calendarCreateBtnLabel.textContent = admin ? 'Assign Task' : 'Add Self-Task';
    el.profileDeptInput.value = p.department || '';
    el.profilePhoneInput.value = p.phone || '';

    // Explicitly sync role-gated forms/panels and re-render all views immediately
    el.employeeLeaveFormCard?.classList.toggle('hidden', admin);
    el.adminAttendancePanel?.classList.toggle('hidden', !admin);
    el.employeeAttendancePanel?.classList.toggle('hidden', admin);
    el.meetingForm?.classList.toggle('hidden', !admin);
    el.announcementForm?.classList.toggle('hidden', !admin);
    el.holidayForm?.classList.toggle('hidden', !admin);

    // Redirect away from admin-only view if role changed
    if (!admin && state.activeNav === 'performance') state.activeNav = 'dashboard';
    navigateTo(state.activeNav);
    renderLeaves();
    renderMeetings();
    renderAnnouncements();
    renderHolidays();
    renderAttendance();
    renderTeams();
    renderDirectory();
  }

  function startModuleListeners() {
    // Keep only the first listener (userDoc) when refreshing module listeners
    while (unsubs.length > 1) {
      const fn = unsubs.pop();
      try { fn(); } catch {}
    }

    const admin = isAdmin();
    const uid = state.currentUser.uid;

    // 1. Users Directory (all users for Contacts Directory & Admin assignment)
    unsubs.push(onSnapshot(usersCol, (snap) => {
      const list = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          uid: data.uid || d.id,
          name: data.name || data.email || 'Team Member',
          email: data.email || '',
          department: data.department || 'Operations',
          phone: data.phone || '—',
          role: String(data.role || '').toLowerCase().trim() === 'admin' ? 'admin' : 'employee',
        });
      });
      list.sort((a, b) => a.name.localeCompare(b.name));
      state.allUsers = list;
      state.employees = list.filter((u) => u.role === 'employee');
      renderEmployeeDropdowns();
      renderDirectory();
      renderTeams();
      if (admin) renderPerformance();
    }));

    // 1B. Teams (Admin sees all; Employee sees teams they belong to)
    unsubs.push(onSnapshot(teamsCol, (snap) => {
      const list = [];
      snap.forEach((d) => {
        const data = d.data() || {};
        list.push({
          docId: d.id,
          name: data.name || 'Unnamed Team',
          project: data.project || '',
          description: data.description || '',
          memberUids: Array.isArray(data.memberUids) ? data.memberUids : [],
          createdAt: data.createdAt || 0,
        });
      });
      list.sort((a, b) => a.name.localeCompare(b.name));
      state.teams = list;
      renderEmployeeDropdowns();
      computeVisibleTasks();
      renderTeams();
      renderDirectory();
    }));

    // 2. Tasks (Admin sees all; Employee sees tasks assigned to them OR their team(s))
    unsubs.push(onSnapshot(tasksCol, (snap) => {
      const list = [];
      snap.forEach((d) => {
        const data = d.data() || {};
        list.push({
          docId: d.id,
          id: data.id || d.id.slice(0, 6).toUpperCase(),
          title: data.title || 'Untitled Task',
          description: data.description || '',
          assignedToType: data.assignedToType || data.assignmentType || (data.teamId ? 'team' : 'individual'),
          assignee: data.assignedToName || data.assignee || 'Unassigned',
          assignedToUid: data.assignedToUid || '',
          assignedToName: data.assignedToName || data.assignee || '',
          teamId: data.teamId || '',
          teamName: data.teamName || '',
          isSelfTask: Boolean(data.isSelfTask),
          startDate: data.startDate || getTodayIso(),
          dueDate: data.dueDate || getTodayIso(),
          priority: data.priority || 'Medium',
          status: data.status || 'Pending',
          completedDate: data.completedDate || '',
          employeeReport: data.employeeReport || '',
          createdAt: data.createdAt || 0,
        });
      });
      state.rawTasks = list;
      computeVisibleTasks();
      renderTeams();
      if (admin) renderPerformance();
    }));

    // 3. Attendance
    const attSource = admin ? attendanceCol : query(attendanceCol, where('uid', '==', uid));
    unsubs.push(onSnapshot(attSource, (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ docId: d.id, ...d.data() }));
      list.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || (b.checkInTime || 0) - (a.checkInTime || 0));
      state.attendance = list;
      renderAttendance();
      if (admin) renderPerformance();
    }));

    // 4. Leave Requests
    const leavesSource = admin ? leavesCol : query(leavesCol, where('uid', '==', uid));
    unsubs.push(onSnapshot(leavesSource, (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ docId: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      state.leaves = list;
      renderLeaves();
    }));

    // 5. Meetings
    unsubs.push(onSnapshot(meetingsCol, (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ docId: d.id, ...d.data() }));
      list.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.time || '').localeCompare(String(b.time || '')));
      state.meetings = list;
      renderMeetings();
    }));

    // 6. Announcements
    unsubs.push(onSnapshot(announcementsCol, (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ docId: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      state.announcements = list;
      renderAnnouncements();
    }));

    // 7. Holidays
    unsubs.push(onSnapshot(holidaysCol, (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ docId: d.id, ...d.data() }));
      list.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
      state.holidays = list;
      renderHolidays();
    }));
  }

  // ============================================================
  // NAVIGATION & POPOVERS
  // ============================================================
  function navigateTo(navId) {
    const admin = isAdmin();
    const firstName = (state.userProfile?.name || 'there').split(/\s+/)[0];
    if (navId === 'performance' && !admin) navId = 'dashboard';

    state.activeNav = navId;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === navId);
    });

    const viewMap = {
      dashboard: { elId: 'view-dashboard', title: admin ? 'Admin Dashboard' : 'Employee Dashboard', sub: 'Office Operations Command Center' },
      tasks: { elId: 'view-dashboard', title: admin ? 'All Tasks' : 'My Tasks', sub: admin ? 'Read-only status & employee reports' : 'Assigned, team & self-added tasks' },
      teams: { elId: 'view-teams', title: 'Teams & Team Tasks', sub: admin ? 'Manage teams, members & team progress' : 'Your teams, teammates & team tasks' },
      attendance: { elId: 'view-attendance', title: 'Attendance & EOD', sub: 'Daily check-in/out & end-of-day notes' },
      performance: { elId: 'view-performance', title: 'Monthly Performance', sub: 'Auto-calculated KPIs & delivery indicators' },
      leaves: { elId: 'view-leaves', title: 'Leave Requests', sub: admin ? 'Accept or reject employee leave requests' : 'Submit leave requests & track status' },
      comms: { elId: 'view-comms', title: 'Meetings & News', sub: 'Upcoming meetings & office announcements' },
      directory: { elId: 'view-directory', title: 'Holidays & Contacts', sub: 'Office holiday calendar & team directory' },
      calendar: { elId: 'view-calendar', title: 'Task Calendar', sub: 'Monthly deadline timeline' },
      settings: { elId: 'view-settings', title: 'Settings', sub: 'Profile contact info & IT glass themes' },
    };

    const meta = viewMap[navId] || viewMap.dashboard;
    el.topbarTitle.textContent = meta.title;
    el.topbarSubtitle.textContent = meta.sub;

    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    const target = el[meta.elId];
    if (target) target.classList.add('active');

    if (meta.elId === 'view-dashboard') {
      const showOverview = navId === 'dashboard';
      el.kpiGrid.classList.toggle('hidden', !showOverview);
      el.quickAttBanner.classList.toggle('hidden', admin || !showOverview);
      el.heroTitle.innerHTML = showOverview
        ? `${admin ? 'Welcome' : 'Good day'}, ${escapeHtml(firstName)}! <span class="wave">👋</span>`
        : (admin ? 'All Operations Tasks' : 'My Tasks & Self-Tasks');
      el.heroSubtitle.textContent = admin
        ? 'Assign tasks, track real-time completion, and export CSV reports.'
        : 'Manage your assigned tasks, add self-tasks, and submit progress notes.';
      el.tableTitle.textContent = admin ? 'All Employee Tasks (Read-Only Status)' : 'My Task Queue';
      renderTable();
    } else if (navId === 'performance') {
      renderPerformance();
    } else if (navId === 'calendar') {
      renderCalendar();
    }

    closeSidebarDrawer();
    closeAllPopovers();
    refreshIcons();
  }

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

  function closeAllPopovers() {
    [el.themePopover, el.notifPopover, el.profilePopover].forEach((p) => p && p.classList.add('hidden'));
    [el.themeQuickBtn, el.notifBtn, el.profileMenuBtn].forEach((b) => b && b.setAttribute('aria-expanded', 'false'));
  }

  function togglePopover(popover, btn) {
    const isHidden = popover.classList.contains('hidden');
    closeAllPopovers();
    if (isHidden) {
      popover.classList.remove('hidden');
      btn.setAttribute('aria-expanded', 'true');
    }
  }

  // ============================================================
  // 1. TASKS MODULE (STRICT ROLE PERMISSIONS)
  // ============================================================
  function renderEmployeeDropdowns() {
    if (el.taskAssigneeSelect) {
      const prev = el.taskAssigneeSelect.value;
      el.taskAssigneeSelect.innerHTML = state.employees.length === 0
        ? '<option value="">No employees registered yet</option>'
        : '<option value="">Select an employee...</option>' +
          state.employees.map((emp) => `<option value="${escapeHtml(emp.uid)}">${escapeHtml(emp.name)} (${escapeHtml(emp.email)})</option>`).join('');
      if (prev) el.taskAssigneeSelect.value = prev;
    }
    if (el.employeeFilter) {
      const prev = state.employeeFilter;
      el.employeeFilter.innerHTML = '<option value="all">All Employees</option>' +
        state.employees.map((emp) => `<option value="${escapeHtml(emp.uid)}">${escapeHtml(emp.name)}</option>`).join('');
      el.employeeFilter.value = prev;
    }
    if (el.teamTaskTeamSelect) {
      const prev = el.teamTaskTeamSelect.value;
      el.teamTaskTeamSelect.innerHTML = state.teams.length === 0
        ? '<option value="">No teams created yet</option>'
        : '<option value="">Select a team...</option>' +
          state.teams.map((tm) => `<option value="${escapeHtml(tm.docId)}">${escapeHtml(tm.name)} (${tm.memberUids.length} members)</option>`).join('');
      if (prev) el.teamTaskTeamSelect.value = prev;
    }
  }

  function computeVisibleTasks() {
    const admin = isAdmin();
    const uid = state.currentUser?.uid || '';
    // All Tasks / My Tasks page shows ONLY Individual Tasks (Team tasks live on the Teams page)
    const isIndividual = (t) => t.assignedToType !== 'team' && !t.teamId;
    state.tasks = admin
      ? state.rawTasks.filter(isIndividual)
      : state.rawTasks.filter((t) => isIndividual(t) && t.assignedToUid === uid);
    syncTasksUI();
  }

  function syncTasksUI() {
    const counts = { total: state.tasks.length, Completed: 0, 'In Progress': 0, Pending: 0, Overdue: 0 };
    state.tasks.forEach((t) => {
      const eff = getEffectiveStatus(t);
      if (counts[eff] !== undefined) counts[eff] += 1;
    });

    const total = counts.total;
    const pct = (n) => (total === 0 ? 0 : Math.round((n / total) * 100));

    el.kpiCompleted.textContent = String(counts.Completed);
    el.kpiCompletedBadge.textContent = `${pct(counts.Completed)}%`;
    el.kpiProgress.textContent = String(counts['In Progress']);
    el.kpiProgressBadge.textContent = `${pct(counts['In Progress'])}%`;
    el.kpiPending.textContent = String(counts.Pending);
    el.kpiPendingBadge.textContent = `${pct(counts.Pending)}%`;
    el.kpiOverdue.textContent = String(counts.Overdue);
    el.kpiOverdueBadge.textContent = `${pct(counts.Overdue)}%`;
    el.kpiOverdueTrend.innerHTML = counts.Overdue === 0
      ? '<i data-lucide="check-circle-2"></i> all clear'
      : '<i data-lucide="trending-down"></i> needs attention';
    el.kpiOverdueTrend.className = `kpi-trend ${counts.Overdue === 0 ? 'trend-up' : 'trend-down'}`;

    el['badge-all-tasks'].textContent = String(total);
    const donePct = pct(counts.Completed);
    el.sprintPctLabel.textContent = `${donePct}%`;
    el.sprintProgressFill.style.width = `${donePct}%`;
    el.sprintSubLabel.textContent = `${counts.Completed} / ${total} tasks completed`;

    renderNotifications();
    renderTable();
    renderCalendar();
    if (String(state.searchQuery || '').trim()) renderGlobalSearchDropdown();
    refreshIcons();
  }

  function taskMatchesQuery(t, queryStr) {
    const rawQ = String(queryStr || '').trim().toLowerCase();
    if (!rawQ) return true;
    const q = rawQ.replace(/^#/, '');
    const eff = getEffectiveStatus(t);
    const hay = `${t.id} #${t.id} ${t.title} ${t.description} ${t.assignee} ${t.employeeReport} ${t.priority} ${eff}`.toLowerCase();
    return hay.includes(rawQ) || hay.includes(q);
  }

  function getFilteredTasks() {
    const prioRank = { High: 3, Medium: 2, Low: 1 };
    const statusRank = { Overdue: 4, 'In Progress': 3, Pending: 2, Completed: 1 };

    const list = state.tasks.filter((t) => {
      const eff = getEffectiveStatus(t);
      if (state.searchQuery && !taskMatchesQuery(t, state.searchQuery)) return false;
      if (state.statusFilter !== 'all' && eff !== state.statusFilter) return false;
      if (isAdmin() && state.employeeFilter !== 'all' && t.assignedToUid !== state.employeeFilter) return false;
      if (state.priorityFilter !== 'all' && t.priority !== state.priorityFilter) return false;
      return true;
    });

    list.sort((a, b) => {
      let cmp = 0;
      const k = state.sortKey;
      if (k === 'priority') cmp = (prioRank[a.priority] || 0) - (prioRank[b.priority] || 0);
      else if (k === 'status') cmp = (statusRank[getEffectiveStatus(a)] || 0) - (statusRank[getEffectiveStatus(b)] || 0);
      else if (k === 'id') {
        cmp = (parseInt(String(a.id).replace(/\D/g, ''), 10) || 0) - (parseInt(String(b.id).replace(/\D/g, ''), 10) || 0);
      } else {
        cmp = String(a[k] || '').localeCompare(String(b[k] || ''));
      }
      return state.sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }

  function renderTable() {
    const filtered = getFilteredTasks();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.currentPage > totalPages) state.currentPage = totalPages;

    const startIdx = (state.currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);
    const admin = isAdmin();

    el.tableCountPill.textContent = `${total} ${total === 1 ? 'item' : 'items'}`;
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
      const eff = getEffectiveStatus(t);
      const done = eff === 'Completed';
      const prioCls = `priority-${String(t.priority || 'medium').toLowerCase()}`;
      const statusCls = `status-${eff.toLowerCase().replace(/\s+/g, '-')}`;
      const hasReport = Boolean(t.employeeReport && t.employeeReport.trim());

      // Strict Role Separation:
      // Admin: NO mark-complete checkbox, NO status dropdown, read-only report text
      const checkCell = admin
        ? '<td class="col-check"></td>'
        : `<td class="col-check"><input type="checkbox" class="task-check" data-action="toggle-complete" data-doc-id="${escapeHtml(t.docId)}" ${done ? 'checked' : ''} aria-label="Mark completed" /></td>`;

      const statusCell = admin
        ? `<span class="pill ${statusCls}">${escapeHtml(eff)}</span>`
        : `<div style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;">
             <span class="pill ${statusCls}">${escapeHtml(eff)}</span>
             <select class="status-inline-select" data-action="inline-status" data-doc-id="${escapeHtml(t.docId)}">
               <option value="Pending" ${t.status === 'Pending' ? 'selected' : ''}>Pending</option>
               <option value="In Progress" ${t.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
               <option value="Completed" ${t.status === 'Completed' ? 'selected' : ''}>Completed</option>
             </select>
           </div>`;

      const reportCell = admin
        ? `<div class="report-cell">
             ${hasReport ? `<div class="report-preview" title="${escapeHtml(t.employeeReport)}">${escapeHtml(t.employeeReport)}</div>` : '<div class="report-empty">No report submitted</div>'}
           </div>`
        : `<div class="report-cell">
             ${hasReport ? `<div class="report-preview" title="${escapeHtml(t.employeeReport)}">${escapeHtml(t.employeeReport)}</div>` : '<div class="report-empty">No report submitted</div>'}
             <button type="button" class="report-inline-btn" data-action="open-report" data-doc-id="${escapeHtml(t.docId)}">${hasReport ? 'Edit Note' : '+ Add Note'}</button>
           </div>`;

      const actionsCell = admin
        ? `<button type="button" class="action-btn edit" data-action="edit" data-doc-id="${escapeHtml(t.docId)}" title="Edit task"><i data-lucide="pencil"></i></button>
           <button type="button" class="action-btn delete" data-action="delete" data-doc-id="${escapeHtml(t.docId)}" title="Delete task"><i data-lucide="trash-2"></i></button>`
        : `<button type="button" class="action-btn edit" data-action="open-report" data-doc-id="${escapeHtml(t.docId)}" title="Update status & note"><i data-lucide="file-text"></i></button>`;

      const targetLabel = t.teamId ? `Team: ${t.teamName || 'Team'}` : t.assignee;
      return `
        <tr class="${done ? 'task-row-done' : ''}">
          ${checkCell}
          <td>
            <div class="task-cell">
              <div class="task-cell-top">
                <span class="task-id">#${escapeHtml(t.id)}</span>
                <span class="task-name">${escapeHtml(t.title)}</span>
                ${t.isSelfTask ? '<span class="self-task-badge">Self-Task</span>' : ''}
                ${t.teamId ? `<span class="team-badge">Team: ${escapeHtml(t.teamName || 'Team')}</span>` : ''}
              </div>
              <span class="task-desc-preview">${escapeHtml(t.description || 'No description provided.')}</span>
            </div>
          </td>
          <td>
            <div class="assignee-cell">
              <span class="assignee-avatar" style="background: ${getAvatarGradient(targetLabel)};">${escapeHtml(getInitials(t.teamId ? (t.teamName || 'TM') : targetLabel))}</span>
              <span class="assignee-name">${escapeHtml(targetLabel)}</span>
            </div>
          </td>
          <td><span class="pill ${prioCls}"><span class="pill-dot"></span>${escapeHtml(t.priority)}</span></td>
          <td class="due-cell ${eff === 'Overdue' ? 'overdue-text' : ''}">${formatDateDisplay(t.dueDate)}</td>
          <td>${statusCell}</td>
          <td>${reportCell}</td>
          <td class="col-actions"><div class="row-actions">${actionsCell}</div></td>
        </tr>
      `;
    }).join('');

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

  function generateNextTaskId() {
    let maxNum = 100;
    state.tasks.forEach((t) => {
      const m = String(t.id || '').match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    return `TF-${maxNum + 1}`;
  }

  function openTaskModal(task = null, presetDueDate = '') {
    const admin = isAdmin();
    el.titleError.classList.add('hidden');
    el.assigneeError.classList.add('hidden');
    el.dueDateError.classList.add('hidden');
    renderEmployeeDropdowns();

    // Employees can only ADD a Self-Task; Admin can assign or edit any individual task
    if (!admin && task) {
      openReportModal(task);
      return;
    }

    el.assigneeFieldGroup.classList.toggle('hidden', !admin);
    const today = getTodayIso();

    if (task && admin) {
      el.taskModalEyebrow.textContent = `EDIT #${task.id}`;
      el.taskModalTitle.textContent = 'Edit Individual Task';
      el.editingTaskId.value = task.docId;
      el.taskTitleInput.value = task.title;
      el.taskDescInput.value = task.description || '';
      el.taskAssigneeSelect.value = task.assignedToUid || '';
      el.taskPriorityInput.value = task.priority;
      el.taskStartDateInput.value = task.startDate || today;
      el.taskDueDateInput.value = task.dueDate || today;
      el.taskStatusInput.value = getEffectiveStatus(task);
    } else {
      el.taskModalEyebrow.textContent = admin ? 'INDIVIDUAL TASK' : 'SELF-TASK';
      el.taskModalTitle.textContent = admin ? 'Assign Individual Task' : 'Add Self-Task';
      el.editingTaskId.value = '';
      el.taskForm.reset();
      el.taskPriorityInput.value = 'Medium';
      el.taskStartDateInput.value = today;
      el.taskDueDateInput.value = presetDueDate || today;
      el.taskStatusInput.value = 'Pending';
    }

    el.taskModal.classList.remove('hidden');
    setTimeout(() => el.taskTitleInput.focus(), 60);
    refreshIcons();
  }

  async function handleTaskSubmit(e) {
    e.preventDefault();
    const admin = isAdmin();
    const title = el.taskTitleInput.value.trim();
    const dueDate = el.taskDueDateInput.value;
    const assignedToUid = admin ? el.taskAssigneeSelect.value : state.currentUser.uid;

    let valid = true;
    el.titleError.classList.toggle('hidden', Boolean(title));
    if (!title) valid = false;
    el.assigneeError.classList.toggle('hidden', !admin || Boolean(assignedToUid));
    if (admin && !assignedToUid) valid = false;
    el.dueDateError.classList.toggle('hidden', Boolean(dueDate));
    if (!dueDate) valid = false;
    if (!valid) return showToast('Please fill in all required fields.', 'error');

    const emp = admin ? state.employees.find((x) => x.uid === assignedToUid) : state.userProfile;
    const empName = emp ? emp.name : state.userProfile.name;
    const basePayload = {
      title,
      description: el.taskDescInput.value.trim(),
      assignedToType: 'individual',
      assignedToUid,
      assignedToName: empName,
      assignee: empName,
      teamId: '',
      teamName: '',
      priority: el.taskPriorityInput.value,
      startDate: el.taskStartDateInput.value || getTodayIso(),
      dueDate,
    };

    const editDocId = el.editingTaskId.value;
    el.saveTaskBtn.disabled = true;
    try {
      if (editDocId && admin) {
        await updateDoc(doc(db, 'tasks', editDocId), basePayload);
        showToast(`Updated ${title}`, 'success');
      } else {
        const newId = generateNextTaskId();
        await addDoc(tasksCol, {
          id: newId,
          ...basePayload,
          isSelfTask: !admin,
          status: 'Pending',
          completedDate: '',
          employeeReport: '',
          createdByUid: state.currentUser.uid,
          createdAt: Date.now(),
        });
        showToast(admin ? `Assigned #${newId} to ${basePayload.assignee}` : `Added Self-Task #${newId}`, 'success');
      }
      el.taskModal.classList.add('hidden');
    } catch (err) {
      console.error('Task save error:', err);
      showToast('Failed to save task.', 'error');
    } finally {
      el.saveTaskBtn.disabled = false;
    }
  }

  function openReportModal(task) {
    if (!task || isAdmin()) return;
    el.reportTaskDocId.value = task.docId;
    el.reportModalEyebrow.textContent = task.isSelfTask ? 'SELF-TASK REPORT' : 'MY PROGRESS REPORT';
    el.reportModalTitle.textContent = task.title;
    el.reportTaskIdBadge.textContent = `#${task.id}`;
    const eff = getEffectiveStatus(task);
    el.reportTaskDueBadge.textContent = `Due ${formatDateDisplay(task.dueDate)}`;
    el.reportTaskDueBadge.className = `pill status-${eff.toLowerCase().replace(/\s+/g, '-')}`;
    el.reportTaskDesc.textContent = task.description || 'No description provided.';
    el.reportStatusSelect.value = task.status === 'Overdue' ? 'Pending' : task.status;
    el.reportNotesInput.value = task.employeeReport || '';
    el.reportModal.classList.remove('hidden');
    setTimeout(() => el.reportNotesInput.focus(), 60);
    refreshIcons();
  }

  async function handleReportSubmit(e) {
    e.preventDefault();
    if (isAdmin()) return;
    const docId = el.reportTaskDocId.value;
    if (!docId) return;
    const status = el.reportStatusSelect.value;
    const employeeReport = el.reportNotesInput.value.trim();

    el.saveReportBtn.disabled = true;
    try {
      await updateDoc(doc(db, 'tasks', docId), {
        status,
        completedDate: status === 'Completed' ? getTodayIso() : '',
        employeeReport,
        reportUpdatedAt: Date.now(),
      });
      el.reportModal.classList.add('hidden');
      showToast('Progress report saved!', 'success');
    } catch {
      showToast('Failed to save progress report.', 'error');
    } finally {
      el.saveReportBtn.disabled = false;
    }
  }

  async function updateTaskStatus(docId, nextStatus) {
    if (isAdmin()) return;
    try {
      await updateDoc(doc(db, 'tasks', docId), {
        status: nextStatus,
        completedDate: nextStatus === 'Completed' ? getTodayIso() : '',
      });
      showToast(`Status updated to ${nextStatus}`, 'success');
    } catch {
      showToast('Failed to update status.', 'error');
      renderTable();
    }
  }

  function exportTasksCsv() {
    if (!isAdmin()) return;
    const headers = ['Task ID', 'Title', 'Type', 'Assigned To', 'Priority', 'Due Date', 'Status', 'Progress Report Note'];
    const rows = getFilteredTasks().map((t) => [
      t.id,
      t.title,
      t.isSelfTask ? 'Self-Task' : 'Assigned',
      t.assignee,
      t.priority,
      t.dueDate,
      getEffectiveStatus(t),
      t.employeeReport || '',
    ]);
    downloadCsv(`taskflow-tasks-${getTodayIso()}.csv`, headers, rows);
  }

  // ============================================================
  // 2. ATTENDANCE & DAILY EOD NOTE
  // ============================================================
  function renderAttendance() {
    const today = getTodayIso();
    const admin = isAdmin();

    if (!admin) {
      const uid = state.currentUser?.uid;
      const todayRec = state.attendance.find((a) => a.date === today && a.uid === uid);
      el.empAttDateLabel.textContent = formatDateDisplay(today);

      if (!todayRec) {
        el.empAttStatusPill.textContent = 'Not Checked In';
        el.empAttStatusPill.className = 'pill status-pending';
        el.empCheckInTime.textContent = '—';
        el.empCheckOutTime.textContent = '—';
        el.empTotalHours.textContent = '0.00 hrs';
        el.empEodNoteInput.value = '';
        el.empCheckInBtn.classList.remove('hidden');
        el.empCheckOutBtn.classList.add('hidden');
        el.empSaveEodBtn.classList.add('hidden');
        el.quickAttTitle.textContent = "Today's Shift — Not Checked In";
        el.quickAttSub.textContent = 'Click to log your Check-In time';
      } else if (!todayRec.checkOutTime) {
        el.empAttStatusPill.textContent = 'Checked In';
        el.empAttStatusPill.className = 'pill status-in-progress';
        el.empCheckInTime.textContent = todayRec.checkInLabel || '—';
        el.empCheckOutTime.textContent = 'Active';
        el.empTotalHours.textContent = 'In Progress';
        if (document.activeElement !== el.empEodNoteInput) el.empEodNoteInput.value = todayRec.eodNote || '';
        el.empCheckInBtn.classList.add('hidden');
        el.empCheckOutBtn.classList.remove('hidden');
        el.empSaveEodBtn.classList.add('hidden');
        el.quickAttTitle.textContent = `Checked In at ${todayRec.checkInLabel}`;
        el.quickAttSub.textContent = 'Remember to submit your Daily EOD Note before checking out';
      } else {
        el.empAttStatusPill.textContent = 'Completed';
        el.empAttStatusPill.className = 'pill status-completed';
        el.empCheckInTime.textContent = todayRec.checkInLabel || '—';
        el.empCheckOutTime.textContent = todayRec.checkOutLabel || '—';
        el.empTotalHours.textContent = `${Number(todayRec.totalHours || 0).toFixed(2)} hrs`;
        if (document.activeElement !== el.empEodNoteInput) el.empEodNoteInput.value = todayRec.eodNote || '';
        el.empCheckInBtn.classList.add('hidden');
        el.empCheckOutBtn.classList.add('hidden');
        el.empSaveEodBtn.classList.remove('hidden');
        el.quickAttTitle.textContent = `Shift Completed (${Number(todayRec.totalHours || 0).toFixed(2)} hrs)`;
        el.quickAttSub.textContent = `In: ${todayRec.checkInLabel} • Out: ${todayRec.checkOutLabel}`;
      }

      el.empAttendanceBody.innerHTML = state.attendance.length === 0
        ? '<tr><td colspan="5" class="ops-empty">No attendance records yet.</td></tr>'
        : state.attendance.slice(0, 12).map((a) => `
          <tr>
            <td class="mono">${escapeHtml(a.date)}</td>
            <td class="mono">${escapeHtml(a.checkInLabel || '—')}</td>
            <td class="mono">${escapeHtml(a.checkOutLabel || '—')}</td>
            <td class="mono">${a.totalHours ? `${Number(a.totalHours).toFixed(2)}h` : '—'}</td>
            <td>${escapeHtml(a.eodNote || '—')}</td>
          </tr>
        `).join('');
    } else {
      const dateFilter = state.attDateFilter;
      const filtered = dateFilter ? state.attendance.filter((a) => a.date === dateFilter) : state.attendance;
      el.adminAttCountPill.textContent = `${filtered.length} records`;
      el.adminAttendanceBody.innerHTML = filtered.length === 0
        ? '<tr><td colspan="6" class="ops-empty">No attendance records for this filter.</td></tr>'
        : filtered.map((a) => `
          <tr>
            <td><strong>${escapeHtml(a.userName || a.userEmail || 'Employee')}</strong></td>
            <td class="mono">${escapeHtml(a.date)}</td>
            <td class="mono">${escapeHtml(a.checkInLabel || '—')}</td>
            <td class="mono">${escapeHtml(a.checkOutLabel || '—')}</td>
            <td class="mono">${a.totalHours ? `${Number(a.totalHours).toFixed(2)} hrs` : '—'}</td>
            <td>${escapeHtml(a.eodNote || '—')}</td>
          </tr>
        `).join('');
    }
    refreshIcons();
  }

  async function handleCheckIn() {
    if (isAdmin()) return;
    const today = getTodayIso();
    const uid = state.currentUser.uid;
    const docId = `${uid}_${today}`;
    try {
      await setDoc(doc(db, 'attendance', docId), {
        uid,
        userName: state.userProfile.name,
        userEmail: state.userProfile.email,
        date: today,
        checkInTime: Date.now(),
        checkInLabel: formatTimeNow(),
        checkOutTime: null,
        checkOutLabel: '',
        totalHours: 0,
        eodNote: '',
        updatedAt: Date.now(),
      });
      showToast('Checked in for today!', 'success');
    } catch {
      showToast('Failed to check in.', 'error');
    }
  }

  async function handleCheckOut() {
    if (isAdmin()) return;
    const today = getTodayIso();
    const uid = state.currentUser.uid;
    const todayRec = state.attendance.find((a) => a.date === today && a.uid === uid);
    if (!todayRec) return;

    const nowMs = Date.now();
    const hours = Math.max(0, (nowMs - (todayRec.checkInTime || nowMs)) / 3600000);
    const eodNote = el.empEodNoteInput.value.trim();

    try {
      await updateDoc(doc(db, 'attendance', `${uid}_${today}`), {
        checkOutTime: nowMs,
        checkOutLabel: formatTimeNow(),
        totalHours: Number(hours.toFixed(2)),
        eodNote,
        updatedAt: nowMs,
      });
      showToast(`Checked out! Total: ${hours.toFixed(2)} hrs`, 'success');
    } catch {
      showToast('Failed to check out.', 'error');
    }
  }

  async function handleSaveEodNote() {
    if (isAdmin()) return;
    const today = getTodayIso();
    const uid = state.currentUser.uid;
    try {
      await updateDoc(doc(db, 'attendance', `${uid}_${today}`), {
        eodNote: el.empEodNoteInput.value.trim(),
        updatedAt: Date.now(),
      });
      showToast('Daily EOD note updated.', 'success');
    } catch {
      showToast('Could not update EOD note.', 'error');
    }
  }

  function exportAttendanceCsv() {
    if (!isAdmin()) return;
    const dateFilter = state.attDateFilter;
    const rowsData = dateFilter ? state.attendance.filter((a) => a.date === dateFilter) : state.attendance;
    const headers = ['Employee', 'Date', 'Check In', 'Check Out', 'Total Hours', 'Daily EOD Note'];
    const rows = rowsData.map((a) => [
      a.userName || a.userEmail || 'Employee',
      a.date,
      a.checkInLabel || '',
      a.checkOutLabel || '',
      Number(a.totalHours || 0).toFixed(2),
      a.eodNote || '',
    ]);
    downloadCsv(`taskflow-attendance-${dateFilter || 'all'}.csv`, headers, rows);
  }

  // ============================================================
  // 3. MONTHLY PERFORMANCE WITH INDICATORS (ADMIN ONLY)
  // ============================================================
  function computeMonthlyPerformance(monthIso) {
    const monthTasks = state.rawTasks.filter((t) => String(t.dueDate || '').startsWith(monthIso));
    const monthAtt = state.attendance.filter((a) => String(a.date || '').startsWith(monthIso));

    const rows = state.employees.map((emp) => {
      const empTeamIds = state.teams.filter((tm) => tm.memberUids.includes(emp.uid)).map((tm) => tm.docId);
      const empTasks = monthTasks.filter((t) => t.assignedToUid === emp.uid || (t.teamId && empTeamIds.includes(t.teamId)));
      const total = empTasks.length;
      const completed = empTasks.filter((t) => t.status === 'Completed').length;
      const overdue = empTasks.filter((t) => getEffectiveStatus(t) === 'Overdue').length;
      const onTime = empTasks.filter((t) => t.status === 'Completed' && (!t.completedDate || t.completedDate <= t.dueDate)).length;
      const onTimePct = total === 0 ? 0 : Math.round((onTime / total) * 100);

      const empAtt = monthAtt.filter((a) => a.uid === emp.uid || a.userId === emp.uid);
      const workHours = empAtt.reduce((sum, a) => sum + Number(a.totalHours || 0), 0);

      let indicator = { label: 'Needs Attention', cls: 'ind-attention', fill: 'fill-attention' };
      if (onTimePct >= 85) indicator = { label: 'Excellent', cls: 'ind-excellent', fill: 'fill-excellent' };
      else if (onTimePct >= 65) indicator = { label: 'Good', cls: 'ind-good', fill: 'fill-good' };

      return { emp, completed, total, overdue, onTimePct, workHours, indicator, empTasks, empAtt, shiftCount: empAtt.length };
    });

    rows.sort((a, b) => b.onTimePct - a.onTimePct || b.completed - a.completed);
    return { rows, monthTasks, monthAtt };
  }

  function renderPerformance() {
    if (!isAdmin()) return;
    const month = state.perfMonth || getCurrentMonthIso();
    el.perfMonthInput.value = month;
    el.perfMonthLabel.textContent = formatMonthDisplay(month);

    const { rows, monthTasks, monthAtt } = computeMonthlyPerformance(month);
    const totalTasks = monthTasks.length;
    const totalCompleted = monthTasks.filter((t) => t.status === 'Completed').length;
    const totalOnTime = monthTasks.filter((t) => t.status === 'Completed' && (!t.completedDate || t.completedDate <= t.dueDate)).length;
    const overallOnTime = totalTasks === 0 ? 0 : Math.round((totalOnTime / totalTasks) * 100);
    const totalHours = monthAtt.reduce((sum, a) => sum + Number(a.totalHours || 0), 0);
    const avgHours = monthAtt.length === 0 ? 0 : totalHours / monthAtt.length;

    const top = rows.find((r) => r.total > 0) || rows[0];
    el.perfTopName.textContent = top ? top.emp.name : '—';
    el.perfTopBadge.textContent = top ? `${top.onTimePct}% On-Time` : '—';
    el.perfOnTimeRate.textContent = `${overallOnTime}%`;
    el.perfAvgHours.textContent = `${avgHours.toFixed(1)}h`;
    el.perfTasksDone.textContent = String(totalCompleted);
    el.perfTasksRatio.textContent = `${totalCompleted} / ${totalTasks}`;

    if (top) {
      el.topPerformerBanner.dataset.perfUid = top.emp.uid;
      el.topPerfHighlightName.textContent = top.emp.name;
      el.topPerfHighlightName.dataset.perfUid = top.emp.uid;
      el.topPerfHighlightBadge.textContent = top.indicator.label;
      el.topPerfHighlightBadge.className = `legend-chip ${top.indicator.cls}`;
      el.topPerfHighlightOnTime.textContent = `${top.onTimePct}%`;
      el.topPerfHighlightDone.textContent = `${top.completed} / ${top.total}`;
      el.topPerfHighlightHours.textContent = `${top.workHours.toFixed(2)}h`;
    } else {
      delete el.topPerformerBanner.dataset.perfUid;
      el.topPerfHighlightName.textContent = '—';
      el.topPerfHighlightName.dataset.perfUid = '';
      el.topPerfHighlightBadge.textContent = '—';
      el.topPerfHighlightOnTime.textContent = '0%';
      el.topPerfHighlightDone.textContent = '0';
      el.topPerfHighlightHours.textContent = '0.00h';
    }

    el.perfTableBody.innerHTML = rows.length === 0
      ? '<tr><td colspan="5" class="ops-empty">No employees found for performance calculation.</td></tr>'
      : rows.map((r) => `
        <tr class="perf-row-clickable" data-perf-uid="${escapeHtml(r.emp.uid)}">
          <td>
            <button type="button" class="perf-emp-link" data-perf-uid="${escapeHtml(r.emp.uid)}" title="View ${escapeHtml(r.emp.name)} performance details">
              <span class="assignee-avatar" style="background: ${getAvatarGradient(r.emp.name)};">${escapeHtml(getInitials(r.emp.name))}</span>
              <span>${escapeHtml(r.emp.name)}</span>
            </button>
          </td>
          <td class="mono">${r.completed} / ${r.total}</td>
          <td class="mono">${r.workHours.toFixed(1)}h</td>
          <td>
            <div class="perf-bar-wrap">
              <div class="perf-bar-track">
                <div class="perf-bar-fill ${r.indicator.fill}" style="width: ${r.onTimePct}%;"></div>
              </div>
              <span class="mono" style="font-size:12px;font-weight:600;">${r.onTimePct}%</span>
            </div>
          </td>
          <td><span class="legend-chip ${r.indicator.cls}">${r.indicator.label}</span></td>
        </tr>
      `).join('');
  }

  function openPerfDetailModal(empUid) {
    if (!isAdmin() || !empUid) return;
    const month = state.perfMonth || getCurrentMonthIso();
    const { rows } = computeMonthlyPerformance(month);
    const rec = rows.find((r) => r.emp.uid === empUid);
    if (!rec) return;

    const userTeams = state.teams.filter((tm) => tm.memberUids.includes(empUid)).map((tm) => tm.name);
    el.perfDetailMonth.textContent = `${formatMonthDisplay(month).toUpperCase()} • INDIVIDUAL PERFORMANCE`;
    el.perfDetailName.textContent = `${rec.emp.name} — Performance (${formatMonthDisplay(month)})`;
    el.perfDetailMeta.textContent = `${rec.emp.department} (${rec.emp.role}) • Team: ${userTeams.length ? userTeams.join(', ') : 'Unassigned'}`;
    el.perfDetailIndicatorWrap.innerHTML = `<span class="legend-chip ${rec.indicator.cls}">${rec.indicator.label} (${rec.onTimePct}%)</span>`;
    el.perfDetailBarFill.className = `perf-bar-fill ${rec.indicator.fill}`;
    el.perfDetailBarFill.style.width = `${rec.onTimePct}%`;

    el.perfDetAssigned.textContent = String(rec.total);
    el.perfDetCompleted.textContent = String(rec.completed);
    el.perfDetOnTime.textContent = `${rec.onTimePct}%`;
    el.perfDetOverdue.textContent = String(rec.overdue);
    el.perfDetHours.textContent = `${rec.workHours.toFixed(2)}h`;

    el.perfDetailTasksBody.innerHTML = rec.empTasks.length === 0
      ? '<tr><td colspan="4" class="ops-empty">No tasks due this month.</td></tr>'
      : rec.empTasks.map((t) => {
          const eff = getEffectiveStatus(t);
          const statusCls = `status-${eff.toLowerCase().replace(/\s+/g, '-')}`;
          return `
            <tr>
              <td><strong>#${escapeHtml(t.id)}</strong> ${escapeHtml(t.title)}</td>
              <td class="mono">${formatDateDisplay(t.dueDate)}</td>
              <td><span class="pill ${statusCls}">${escapeHtml(eff)}</span></td>
              <td>${escapeHtml(t.employeeReport || '—')}</td>
            </tr>
          `;
        }).join('');

    el.perfDetailAttBody.innerHTML = rec.empAtt.length === 0
      ? '<tr><td colspan="5" class="ops-empty">No attendance records for this month.</td></tr>'
      : rec.empAtt.map((a) => `
          <tr>
            <td class="mono">${escapeHtml(a.date)}</td>
            <td class="mono">${escapeHtml(a.checkInLabel || '—')}</td>
            <td class="mono">${escapeHtml(a.checkOutLabel || '—')}</td>
            <td class="mono">${a.totalHours ? `${Number(a.totalHours).toFixed(2)}h` : '—'}</td>
            <td>${escapeHtml(a.eodNote || '—')}</td>
          </tr>
        `).join('');

    el.perfDetailModal.classList.remove('hidden');
    refreshIcons();
  }

  function closePerfDetailModal() {
    el.perfDetailModal.classList.add('hidden');
  }

  function exportPerformanceCsv() {
    if (!isAdmin()) return;
    const month = state.perfMonth || getCurrentMonthIso();
    const { rows } = computeMonthlyPerformance(month);
    const headers = ['Employee', 'Month', 'Tasks Completed', 'Total Tasks', 'On-Time %', 'Work Hours', 'Indicator'];
    const csvRows = rows.map((r) => [
      r.emp.name,
      month,
      r.completed,
      r.total,
      `${r.onTimePct}%`,
      r.workHours.toFixed(2),
      r.indicator.label,
    ]);
    downloadCsv(`taskflow-performance-${month}.csv`, headers, csvRows);
  }

  // ============================================================
  // 1B. TEAMS & TEAM TASKS MODULE
  // ============================================================
  function renderTeams() {
    if (!el.teamsGrid) return;
    const admin = isAdmin();
    const uid = state.currentUser?.uid || '';
    const visibleTeams = admin ? state.teams : state.teams.filter((tm) => tm.memberUids.includes(uid));

    if (el['badge-teams']) el['badge-teams'].textContent = String(visibleTeams.length);
    if (el.teamsHeroSubtitle) {
      el.teamsHeroSubtitle.textContent = admin
        ? 'Create teams, manage members, and track team task progress.'
        : 'View your teams, teammates, and team-assigned tasks.';
    }

    if (visibleTeams.length === 0) {
      el.teamsGrid.innerHTML = `<div class="ops-empty glass-panel">${admin ? 'No teams created yet. Click "+ Create Team" to get started.' : 'You have not been assigned to a team yet.'}</div>`;
      refreshIcons();
      return;
    }

    el.teamsGrid.innerHTML = visibleTeams.map((tm) => {
      const members = tm.memberUids
        .map((mUid) => state.allUsers.find((u) => u.uid === mUid))
        .filter(Boolean);
      const teamTasks = state.rawTasks.filter((t) => t.teamId === tm.docId);
      const doneCount = teamTasks.filter((t) => t.status === 'Completed').length;
      const pct = teamTasks.length === 0 ? 0 : Math.round((doneCount / teamTasks.length) * 100);

      const membersHtml = members.length === 0
        ? '<span class="report-empty">No members assigned</span>'
        : members.map((m) => `
            <span class="team-member-chip">
              <span class="team-member-dot" style="background:${getAvatarGradient(m.name)};">${escapeHtml(getInitials(m.name))}</span>
              <span>${escapeHtml(m.name)}</span>
              <span class="mono" style="font-size:10px;color:var(--text-muted);">(${escapeHtml(m.department)})</span>
            </span>
          `).join('');

      const tasksHtml = teamTasks.length === 0
        ? '<div class="ops-empty" style="padding:12px;">No tasks assigned to this team yet.</div>'
        : teamTasks.map((t) => {
            const eff = getEffectiveStatus(t);
            const statusCls = `status-${eff.toLowerCase().replace(/\s+/g, '-')}`;
            return `
              <div class="team-task-mini-item">
                <div class="team-task-mini-left">
                  <span class="team-task-mini-title">#${escapeHtml(t.id)} ${escapeHtml(t.title)}</span>
                  <span class="mono" style="font-size:11px;color:var(--text-muted);">Due ${formatDateDisplay(t.dueDate)}</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span class="pill ${statusCls}">${escapeHtml(eff)}</span>
                  ${!admin ? `<button type="button" class="report-inline-btn" data-team-report="${escapeHtml(t.docId)}">Update</button>` : ''}
                </div>
              </div>
            `;
          }).join('');

      return `
        <article class="team-card glass-panel">
          <div class="team-card-head">
            <div>
              <h3 class="team-card-title">${escapeHtml(tm.name)}</h3>
              ${tm.project ? `<div class="mono" style="font-size:11.5px;color:var(--cyan);margin-top:2px;">Project: ${escapeHtml(tm.project)}</div>` : ''}
              <p class="team-card-desc">${escapeHtml(tm.description || 'No description provided.')}</p>
            </div>
            ${admin ? `
              <div class="row-actions">
                <button type="button" class="action-btn edit" data-edit-team="${escapeHtml(tm.docId)}" title="Edit team"><i data-lucide="pencil"></i></button>
                <button type="button" class="action-btn delete" data-del-col="teams" data-doc-id="${escapeHtml(tm.docId)}" title="Delete team"><i data-lucide="trash-2"></i></button>
              </div>
            ` : ''}
          </div>

          <div class="team-members-wrap">${membersHtml}</div>

          <div class="team-progress-box">
            <div class="team-progress-head">
              <span>Team Progress (${doneCount}/${teamTasks.length} tasks)</span>
              <span class="mono" style="font-weight:700;color:#7dd3fc;">${pct}%</span>
            </div>
            <div class="sprint-progress-track">
              <div class="sprint-progress-fill" style="width:${pct}%;"></div>
            </div>
          </div>

          <div class="team-task-mini-list">${tasksHtml}</div>

          ${admin ? `
            <div class="team-card-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-assign-team="${escapeHtml(tm.docId)}">
                <i data-lucide="list-plus"></i>
                <span>+ Assign Task to Team</span>
              </button>
            </div>
          ` : ''}
        </article>
      `;
    }).join('');
    refreshIcons();
  }

  function openTeamModal(team = null) {
    if (!isAdmin()) return;
    el.teamModalEyebrow.textContent = team ? 'EDIT TEAM' : 'NEW TEAM';
    el.teamModalTitle.textContent = team ? `Edit ${team.name}` : 'Create Team';
    el.saveTeamBtn.innerHTML = '<i data-lucide="save"></i><span>Save Team</span>';
    el.editingTeamId.value = team ? team.docId : '';
    el.teamNameInput.value = team ? team.name : '';
    el.teamProjectInput.value = team ? (team.project || '') : '';
    el.teamDescInput.value = team ? (team.description || '') : '';

    const selected = new Set(team ? team.memberUids : []);
    el.teamMembersChecklist.innerHTML = state.employees.length === 0
      ? '<span class="report-empty">No employees registered yet.</span>'
      : state.employees.map((emp) => `
          <label class="team-check-row">
            <input type="checkbox" value="${escapeHtml(emp.uid)}" ${selected.has(emp.uid) ? 'checked' : ''} />
            <span>${escapeHtml(emp.name)}</span>
            <span class="mono" style="font-size:11px;color:var(--text-muted);margin-left:auto;">${escapeHtml(emp.department)}</span>
          </label>
        `).join('');

    el.teamModal.classList.remove('hidden');
    setTimeout(() => el.teamNameInput.focus(), 60);
    refreshIcons();
  }

  async function handleTeamSubmit(e) {
    e.preventDefault();
    if (!isAdmin()) return;
    const name = el.teamNameInput.value.trim();
    if (!name) return showToast('Please enter a team name.', 'error');

    const memberUids = Array.from(el.teamMembersChecklist.querySelectorAll('input[type="checkbox"]:checked')).map((cb) => cb.value);
    const payload = {
      name,
      project: el.teamProjectInput.value.trim(),
      description: el.teamDescInput.value.trim(),
      memberUids,
    };

    const editId = el.editingTeamId.value;
    el.saveTeamBtn.disabled = true;
    try {
      if (editId) {
        await updateDoc(doc(db, 'teams', editId), payload);
        showToast(`Updated team ${name}`, 'success');
      } else {
        await addDoc(teamsCol, { ...payload, createdAt: Date.now() });
        showToast(`Created team ${name}`, 'success');
      }
      el.teamModal.classList.add('hidden');
    } catch {
      showToast('Failed to save team.', 'error');
    } finally {
      el.saveTeamBtn.disabled = false;
    }
  }

  function openTeamTaskModal(presetTeamId = '') {
    if (!isAdmin()) return;
    el.teamTaskTitleError.classList.add('hidden');
    el.teamTaskTeamError.classList.add('hidden');
    el.teamTaskDueError.classList.add('hidden');
    renderEmployeeDropdowns();

    const today = getTodayIso();
    el.teamTaskForm.reset();
    if (presetTeamId) el.teamTaskTeamSelect.value = presetTeamId;
    el.teamTaskPriorityInput.value = 'Medium';
    el.teamTaskStartDateInput.value = today;
    el.teamTaskDueDateInput.value = today;
    el.teamTaskStatusInput.value = 'Pending';

    el.teamTaskModal.classList.remove('hidden');
    setTimeout(() => el.teamTaskTitleInput.focus(), 60);
    refreshIcons();
  }

  async function handleTeamTaskSubmit(e) {
    e.preventDefault();
    if (!isAdmin()) return;
    const title = el.teamTaskTitleInput.value.trim();
    const teamId = el.teamTaskTeamSelect.value;
    const dueDate = el.teamTaskDueDateInput.value;

    let valid = true;
    el.teamTaskTitleError.classList.toggle('hidden', Boolean(title));
    if (!title) valid = false;
    el.teamTaskTeamError.classList.toggle('hidden', Boolean(teamId));
    if (!teamId) valid = false;
    el.teamTaskDueError.classList.toggle('hidden', Boolean(dueDate));
    if (!dueDate) valid = false;
    if (!valid) return showToast('Please fill in all required fields.', 'error');

    const team = state.teams.find((tm) => tm.docId === teamId);
    const teamName = team ? team.name : 'Team';
    const newId = generateNextTaskId();

    el.saveTeamTaskBtn.disabled = true;
    try {
      await addDoc(tasksCol, {
        id: newId,
        title,
        description: el.teamTaskDescInput.value.trim(),
        assignedToType: 'team',
        teamId,
        teamName,
        assignedToUid: '',
        assignedToName: '',
        assignee: `Team: ${teamName}`,
        priority: el.teamTaskPriorityInput.value,
        startDate: el.teamTaskStartDateInput.value || getTodayIso(),
        dueDate,
        isSelfTask: false,
        status: 'Pending',
        completedDate: '',
        employeeReport: '',
        createdByUid: state.currentUser.uid,
        createdAt: Date.now(),
      });
      el.teamTaskModal.classList.add('hidden');
      showToast(`Assigned #${newId} to Team: ${teamName}`, 'success');
    } catch {
      showToast('Failed to assign team task.', 'error');
    } finally {
      el.saveTeamTaskBtn.disabled = false;
    }
  }

  // ============================================================
  // 4. LEAVE REQUESTS (EMPLOYEE SUBMITS; ADMIN ACCEPTS/REJECTS)
  // ============================================================
  function renderLeaves() {
    const admin = isAdmin();
    const pendingCount = state.leaves.filter((l) => (l.status || 'Pending') === 'Pending').length;
    el['badge-pending-leaves'].textContent = String(pendingCount);
    el.leaveListTitle.textContent = admin ? 'All Employee Leave Requests' : 'My Leave Requests';
    el.leavesSubtitle.textContent = admin
      ? 'Review employee leave requests and Accept or Reject pending requests.'
      : 'Submit a new leave request and track its approval status.';
    el.leaveCountPill.textContent = `${state.leaves.length} requests`;

    el.leaveTableBody.innerHTML = state.leaves.length === 0
      ? `<tr><td colspan="${admin ? 6 : 4}" class="ops-empty">No leave requests found.</td></tr>`
      : state.leaves.map((l) => {
          const st = l.status || 'Pending';
          const statusCls = (st === 'Accepted' || st === 'Approved')
            ? 'status-completed'
            : (st === 'Rejected' ? 'status-overdue' : 'status-pending');
          const isPending = st === 'Pending';

          return `
            <tr>
              ${admin ? `<td><strong>${escapeHtml(l.userName || l.userEmail)}</strong></td>` : ''}
              <td><span class="pill priority-medium">${escapeHtml(l.leaveType)}</span></td>
              <td class="mono">${escapeHtml(l.fromDate)} → ${escapeHtml(l.toDate)}</td>
              <td>${escapeHtml(l.reason)}</td>
              <td><span class="pill ${statusCls}">${escapeHtml(st)}</span></td>
              ${admin ? `
                <td class="col-actions">
                  ${isPending
                    ? `<div class="decision-btns">
                         <button type="button" class="btn btn-emerald btn-xs" data-leave-action="Accepted" data-doc-id="${escapeHtml(l.docId)}">Accept</button>
                         <button type="button" class="btn btn-danger btn-xs" data-leave-action="Rejected" data-doc-id="${escapeHtml(l.docId)}">Reject</button>
                       </div>`
                    : `<span class="mono" style="font-size:11px;color:var(--text-muted);">Reviewed</span>`
                  }
                </td>
              ` : ''}
            </tr>
          `;
        }).join('');
    refreshIcons();
  }

  async function handleLeaveSubmit(e) {
    e.preventDefault();
    if (isAdmin()) return;
    const leaveType = el.leaveTypeInput.value;
    const fromDate = el.leaveFromInput.value;
    const toDate = el.leaveToInput.value;
    const reason = el.leaveReasonInput.value.trim();
    if (!fromDate || !toDate || !reason) return showToast('Please fill in dates and reason.', 'error');

    el.submitLeaveBtn.disabled = true;
    try {
      await addDoc(leavesCol, {
        uid: state.currentUser.uid,
        userName: state.userProfile.name,
        userEmail: state.userProfile.email,
        leaveType,
        fromDate,
        toDate,
        reason,
        status: 'Pending',
        createdAt: Date.now(),
      });
      el.leaveForm.reset();
      showToast('Leave request submitted!', 'success');
    } catch {
      showToast('Failed to submit leave request.', 'error');
    } finally {
      el.submitLeaveBtn.disabled = false;
    }
  }

  // ============================================================
  // 5. MEETINGS & ANNOUNCEMENTS (ADMIN FULL CONTROL, EMPLOYEE READ-ONLY)
  // ============================================================
  function renderMeetings() {
    const admin = isAdmin();
    el.meetingsList.innerHTML = state.meetings.length === 0
      ? '<div class="ops-empty">No upcoming meetings scheduled.</div>'
      : state.meetings.map((m) => `
        <div class="ops-list-item">
          <div>
            <div class="ops-list-title">${escapeHtml(m.title)}</div>
            <div class="ops-list-meta mono">${formatDateDisplay(m.date)} • ${escapeHtml(m.time || 'TBD')}</div>
            ${m.link ? `<a href="${escapeHtml(m.link)}" target="_blank" rel="noopener noreferrer" class="report-inline-btn">Join Meeting Link ↗</a>` : ''}
          </div>
          ${admin ? `
            <div class="row-actions">
              <button type="button" class="action-btn edit" data-edit-meeting="${escapeHtml(m.docId)}" title="Edit meeting"><i data-lucide="pencil"></i></button>
              <button type="button" class="action-btn delete" data-del-col="meetings" data-doc-id="${escapeHtml(m.docId)}" title="Delete meeting"><i data-lucide="trash-2"></i></button>
            </div>
          ` : ''}
        </div>
      `).join('');
    refreshIcons();
  }

  function resetMeetingForm() {
    el.editingMeetingId.value = '';
    el.meetingForm.reset();
    el.meetingSubmitBtn.innerHTML = '<i data-lucide="plus"></i><span>Add Meeting</span>';
    el.meetingCancelEditBtn.classList.add('hidden');
    refreshIcons();
  }

  function renderAnnouncements() {
    const admin = isAdmin();
    el.announcementsList.innerHTML = state.announcements.length === 0
      ? '<div class="ops-empty">No company announcements posted.</div>'
      : state.announcements.map((a) => `
        <div class="ops-list-item">
          <div>
            <div class="ops-list-title">
              ${escapeHtml(a.title)}
              ${a.priority === 'Important' ? '<span class="pill status-overdue">Important</span>' : ''}
            </div>
            <div class="ops-list-body">${escapeHtml(a.message)}</div>
          </div>
          ${admin ? `
            <div class="row-actions">
              <button type="button" class="action-btn edit" data-edit-ann="${escapeHtml(a.docId)}" title="Edit announcement"><i data-lucide="pencil"></i></button>
              <button type="button" class="action-btn delete" data-del-col="announcements" data-doc-id="${escapeHtml(a.docId)}" title="Delete announcement"><i data-lucide="trash-2"></i></button>
            </div>
          ` : ''}
        </div>
      `).join('');
    refreshIcons();
  }

  function resetAnnouncementForm() {
    el.editingAnnId.value = '';
    el.announcementForm.reset();
    el.annSubmitBtn.innerHTML = '<i data-lucide="megaphone"></i><span>Post Announcement</span>';
    el.annCancelEditBtn.classList.add('hidden');
    refreshIcons();
  }

  // ============================================================
  // 6. HOLIDAY CALENDAR & CONTACTS DIRECTORY (ADMIN FULL CONTROL, EMPLOYEE READ-ONLY)
  // ============================================================
  function renderHolidays() {
    const admin = isAdmin();
    el.holidaysList.innerHTML = state.holidays.length === 0
      ? '<div class="ops-empty">No upcoming office holidays listed.</div>'
      : state.holidays.map((h) => `
        <div class="ops-list-item">
          <div>
            <div class="ops-list-title">${escapeHtml(h.name)}</div>
            <div class="ops-list-meta mono">${formatDateDisplay(h.date)}</div>
          </div>
          ${admin ? `
            <div class="row-actions">
              <button type="button" class="action-btn edit" data-edit-holiday="${escapeHtml(h.docId)}" title="Edit holiday"><i data-lucide="pencil"></i></button>
              <button type="button" class="action-btn delete" data-del-col="holidays" data-doc-id="${escapeHtml(h.docId)}" title="Delete holiday"><i data-lucide="trash-2"></i></button>
            </div>
          ` : ''}
        </div>
      `).join('');
    refreshIcons();
  }

  function resetHolidayForm() {
    el.editingHolidayId.value = '';
    el.holidayForm.reset();
    el.holidaySubmitBtn.innerHTML = '<i data-lucide="plus"></i><span>Add Holiday</span>';
    el.holidayCancelEditBtn.classList.add('hidden');
    refreshIcons();
  }

  function renderDirectory() {
    el.directoryCountPill.textContent = `${state.allUsers.length} members`;
    el.directoryTableBody.innerHTML = state.allUsers.length === 0
      ? '<tr><td colspan="5" class="ops-empty">No team members found.</td></tr>'
      : state.allUsers.map((u) => {
        const userTeams = state.teams.filter((tm) => tm.memberUids.includes(u.uid)).map((tm) => tm.name);
        const teamLabel = userTeams.length > 0 ? userTeams.join(', ') : '—';
        return `
          <tr>
            <td>
              <div class="assignee-cell">
                <span class="assignee-avatar" style="background: ${getAvatarGradient(u.name)};">${escapeHtml(getInitials(u.name))}</span>
                <span class="assignee-name">${escapeHtml(u.name)}</span>
              </div>
            </td>
            <td>${userTeams.length > 0 ? `<span class="team-badge">${escapeHtml(teamLabel)}</span>` : '<span class="report-empty">Unassigned</span>'}</td>
            <td>${escapeHtml(u.department)} <span class="mono" style="font-size:11px;color:var(--text-muted);">(${escapeHtml(u.role)})</span></td>
            <td class="mono">${escapeHtml(u.email)}</td>
            <td class="mono">${escapeHtml(u.phone || '—')}</td>
          </tr>
        `;
      }).join('');
  }

  // ============================================================
  // CALENDAR, NOTIFICATIONS, GLOBAL SEARCH & MODALS
  // ============================================================
  function renderNotifications() {
    const overdue = state.tasks.filter((t) => getEffectiveStatus(t) === 'Overdue');
    const items = overdue.slice(0, 5).map((t) => ({
      color: 'var(--rose)',
      text: `<strong>#${escapeHtml(t.id)}</strong> ${escapeHtml(t.title)} is overdue.`,
      time: `Due ${formatDateDisplay(t.dueDate)}`,
    }));
    if (items.length === 0) {
      items.push({ color: 'var(--emerald)', text: 'All tasks are on schedule.', time: 'Live' });
    }
    el.notifList.innerHTML = items.map((item) => `
      <div class="notif-item">
        <span class="notif-dot-inline" style="background: ${item.color};"></span>
        <div>
          <div class="notif-text">${item.text}</div>
          <div class="notif-time">${item.time}</div>
        </div>
      </div>
    `).join('');
    el.notifDot.classList.toggle('hidden', state.notifRead || overdue.length === 0);
  }

  function renderCalendar() {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    el.calMonthTitle.textContent = `${months[state.calMonth]} ${state.calYear}`;
    const today = getTodayIso();
    const firstDay = new Date(state.calYear, state.calMonth, 1).getDay();
    const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
    const prevMonthDays = new Date(state.calYear, state.calMonth, 0).getDate();

    const cells = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const pm = state.calMonth === 0 ? 12 : state.calMonth;
      const py = state.calMonth === 0 ? state.calYear - 1 : state.calYear;
      cells.push({ day: d, iso: `${py}-${String(pm).padStart(2, '0')}-${String(d).padStart(2, '0')}`, outside: true });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, outside: false });
    }
    const remainder = (7 - (cells.length % 7)) % 7;
    for (let d = 1; d <= remainder; d++) {
      const nm = state.calMonth === 11 ? 1 : state.calMonth + 2;
      const ny = state.calMonth === 11 ? state.calYear + 1 : state.calYear;
      cells.push({ day: d, iso: `${ny}-${String(nm).padStart(2, '0')}-${String(d).padStart(2, '0')}`, outside: true });
    }

    el.calendarGrid.innerHTML = cells.map((cell) => {
      const dayTasks = state.tasks.filter((t) => t.dueDate === cell.iso);
      const chips = dayTasks.slice(0, 3).map((t) => `
        <div class="cal-event-chip prio-${String(t.priority || 'medium').toLowerCase()}" data-cal-doc="${escapeHtml(t.docId)}">
          #${escapeHtml(t.id)} ${escapeHtml(t.title)}
        </div>
      `).join('');
      return `
        <div class="cal-day ${cell.outside ? 'outside' : ''} ${cell.iso === today ? 'today' : ''}" data-cal-date="${cell.iso}">
          <div class="cal-day-num"><span>${cell.day}</span>${cell.iso === today ? '<span class="today-tag">TODAY</span>' : ''}</div>
          <div class="cal-events">${chips}</div>
        </div>
      `;
    }).join('');
  }

  function renderGlobalSearchDropdown() {
    const rawQ = String(state.searchQuery || '').trim();
    if (!rawQ) return el.globalSearchDropdown.classList.add('hidden');
    const matches = state.tasks.filter((t) => taskMatchesQuery(t, rawQ));
    el.globalSearchDropdown.classList.remove('hidden');
    if (matches.length === 0) {
      el.globalSearchDropdown.innerHTML = `<div class="search-dropdown-empty">No tasks match "${escapeHtml(rawQ)}"</div>`;
      return;
    }
    el.globalSearchDropdown.innerHTML = matches.slice(0, 6).map((t) => `
      <button type="button" class="search-result-item" data-search-doc="${escapeHtml(t.docId)}">
        <div class="search-result-top"><span class="task-id">#${escapeHtml(t.id)}</span><span class="search-result-title">${escapeHtml(t.title)}</span></div>
        <div class="search-result-meta"><span>${escapeHtml(t.assignee)}</span><span>${escapeHtml(getEffectiveStatus(t))}</span></div>
      </button>
    `).join('');
  }

  function openConfirmDelete(docId) {
    const task = state.tasks.find((t) => t.docId === docId);
    if (!task) return;
    state.pendingDeleteId = docId;
    el.confirmTitle.textContent = `Delete #${task.id}?`;
    el.confirmMessage.textContent = `"${task.title}" will be permanently removed from Firestore.`;
    el.confirmModal.classList.remove('hidden');
    refreshIcons();
  }

  async function executeDelete() {
    if (!state.pendingDeleteId || !isAdmin()) return;
    const docId = state.pendingDeleteId;
    state.pendingDeleteId = null;
    el.confirmModal.classList.add('hidden');
    try {
      await deleteDoc(doc(db, 'tasks', docId));
      showToast('Task deleted.', 'info');
    } catch {
      showToast('Failed to delete task.', 'error');
    }
  }

  // ============================================================
  // EVENT BINDINGS
  // ============================================================
  function bindEvents() {
    el.authTabLogin.addEventListener('click', () => switchAuthTab('login'));
    el.authTabSignup.addEventListener('click', () => switchAuthTab('signup'));
    el.loginForm.addEventListener('submit', handleLoginSubmit);
    el.signupForm.addEventListener('submit', handleSignupSubmit);

    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', (e) => { e.preventDefault(); navigateTo(btn.dataset.nav); });
    });

    el.menuToggleBtn.addEventListener('click', openSidebarDrawer);
    el.sidebarCloseBtn.addEventListener('click', closeSidebarDrawer);
    el.sidebarBackdrop.addEventListener('click', closeSidebarDrawer);
    el.quickAttGotoBtn.addEventListener('click', () => navigateTo('attendance'));

    const handleSearch = (val, src) => {
      state.searchQuery = val;
      if (src !== 'global') el.globalSearchInput.value = val;
      if (src !== 'table') el.tableSearchInput.value = val;
      state.currentPage = 1;
      if (src === 'global') renderGlobalSearchDropdown();
      else el.globalSearchDropdown.classList.add('hidden');
      renderTable();
    };
    el.globalSearchInput.addEventListener('input', (e) => handleSearch(e.target.value, 'global'));
    el.tableSearchInput.addEventListener('input', (e) => handleSearch(e.target.value, 'table'));
    el.globalSearchDropdown.addEventListener('click', (e) => {
      const item = e.target.closest('[data-search-doc]');
      if (!item) return;
      const task = state.tasks.find((t) => t.docId === item.dataset.searchDoc);
      el.globalSearchDropdown.classList.add('hidden');
      if (task) isAdmin() ? openTaskModal(task) : openReportModal(task);
    });

    el.employeeFilter.addEventListener('change', (e) => { state.employeeFilter = e.target.value; state.currentPage = 1; renderTable(); });
    el.statusFilter.addEventListener('change', (e) => { state.statusFilter = e.target.value; state.currentPage = 1; renderTable(); });
    el.priorityFilter.addEventListener('change', (e) => { state.priorityFilter = e.target.value; state.currentPage = 1; renderTable(); });

    const resetFilters = () => {
      state.searchQuery = ''; state.employeeFilter = 'all'; state.statusFilter = 'all'; state.priorityFilter = 'all'; state.currentPage = 1;
      el.globalSearchInput.value = ''; el.tableSearchInput.value = ''; el.employeeFilter.value = 'all'; el.statusFilter.value = 'all'; el.priorityFilter.value = 'all';
      renderTable();
    };
    el.clearFiltersBtn.addEventListener('click', resetFilters);
    el.emptyResetBtn.addEventListener('click', resetFilters);

    document.querySelectorAll('[data-kpi-filter]').forEach((card) => {
      card.addEventListener('click', () => {
        state.statusFilter = card.dataset.kpiFilter;
        el.statusFilter.value = state.statusFilter;
        state.currentPage = 1;
        renderTable();
      });
    });

    document.querySelectorAll('.task-table th.sortable').forEach((th) => {
      th.addEventListener('click', () => {
        const k = th.dataset.sort;
        if (state.sortKey === k) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        else { state.sortKey = k; state.sortDir = 'asc'; }
        renderTable();
      });
    });

    el.taskTableBody.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target || target.tagName === 'SELECT') return;
      const docId = target.dataset.docId;
      const task = state.tasks.find((t) => t.docId === docId);
      if (target.dataset.action === 'toggle-complete' && task && !isAdmin()) {
        updateTaskStatus(docId, target.checked ? 'Completed' : 'In Progress');
      } else if (target.dataset.action === 'edit' && task && isAdmin()) {
        openTaskModal(task);
      } else if (target.dataset.action === 'open-report' && task && !isAdmin()) {
        openReportModal(task);
      } else if (target.dataset.action === 'delete' && isAdmin()) {
        openConfirmDelete(docId);
      }
    });

    el.taskTableBody.addEventListener('change', (e) => {
      if (e.target.dataset.action === 'inline-status' && !isAdmin()) {
        updateTaskStatus(e.target.dataset.docId, e.target.value);
      }
    });

    el.paginationControls.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      state.currentPage = parseInt(btn.dataset.page, 10);
      renderTable();
    });

    // CSV Exports
    el.exportTasksCsvBtn.addEventListener('click', exportTasksCsv);
    el.exportAttendanceCsvBtn.addEventListener('click', exportAttendanceCsv);
    el.exportPerfCsvBtn.addEventListener('click', exportPerformanceCsv);

    // Attendance
    el.empCheckInBtn.addEventListener('click', handleCheckIn);
    el.empCheckOutBtn.addEventListener('click', handleCheckOut);
    el.empSaveEodBtn.addEventListener('click', handleSaveEodNote);
    el.adminAttDateFilter.addEventListener('change', (e) => { state.attDateFilter = e.target.value; renderAttendance(); });
    el.adminAttAllDatesBtn.addEventListener('click', () => { state.attDateFilter = ''; el.adminAttDateFilter.value = ''; renderAttendance(); });

    // Performance & Individual Performance Modal
    el.perfMonthInput.addEventListener('change', (e) => { state.perfMonth = e.target.value; renderPerformance(); });
    el.topPerformerBanner.addEventListener('click', () => {
      if (el.topPerformerBanner.dataset.perfUid) openPerfDetailModal(el.topPerformerBanner.dataset.perfUid);
    });
    el.perfTableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-perf-uid]');
      if (btn) openPerfDetailModal(btn.dataset.perfUid);
    });
    el.closePerfDetailBtn.addEventListener('click', closePerfDetailModal);
    el.closePerfDetailFooterBtn.addEventListener('click', closePerfDetailModal);
    el.perfDetailModal.addEventListener('click', (e) => {
      if (e.target === el.perfDetailModal) closePerfDetailModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el.perfDetailModal.classList.contains('hidden')) closePerfDetailModal();
    });

    // Teams
    el.createTeamBtn.addEventListener('click', () => openTeamModal());
    el.assignTeamTaskBtn.addEventListener('click', () => openTeamTaskModal());
    el.closeTeamModalBtn.addEventListener('click', () => el.teamModal.classList.add('hidden'));
    el.cancelTeamBtn.addEventListener('click', () => el.teamModal.classList.add('hidden'));
    el.teamForm.addEventListener('submit', handleTeamSubmit);
    el.closeTeamTaskModalBtn.addEventListener('click', () => el.teamTaskModal.classList.add('hidden'));
    el.cancelTeamTaskBtn.addEventListener('click', () => el.teamTaskModal.classList.add('hidden'));
    el.teamTaskForm.addEventListener('submit', handleTeamTaskSubmit);
    el.teamsGrid.addEventListener('click', (e) => {
      const assignBtn = e.target.closest('[data-assign-team]');
      if (assignBtn && isAdmin()) {
        openTeamTaskModal(assignBtn.dataset.assignTeam);
        return;
      }
      const editBtn = e.target.closest('[data-edit-team]');
      if (editBtn && isAdmin()) {
        const tm = state.teams.find((x) => x.docId === editBtn.dataset.editTeam);
        if (tm) openTeamModal(tm);
        return;
      }
      const repBtn = e.target.closest('[data-team-report]');
      if (repBtn && !isAdmin()) {
        const t = state.rawTasks.find((x) => x.docId === repBtn.dataset.teamReport);
        if (t) openReportModal(t);
      }
    });

    // Leaves (Employee submits; Admin Accepts/Rejects)
    el.leaveForm.addEventListener('submit', handleLeaveSubmit);
    el.leaveTableBody.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-leave-action]');
      if (!btn || !isAdmin()) return;
      const next = btn.dataset.leaveAction;
      try {
        await updateDoc(doc(db, 'leaves', btn.dataset.docId), {
          status: next,
          reviewedBy: state.userProfile.name,
          reviewedAt: Date.now(),
        });
        showToast(`Leave request ${next.toLowerCase()}.`, 'info');
      } catch {
        showToast('Failed to update leave request.', 'error');
      }
    });

    // Meetings, Announcements, Holidays (Admin Create / Edit / Delete)
    el.meetingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!isAdmin()) return;
      const title = el.meetingTitleInput.value.trim();
      const date = el.meetingDateInput.value;
      const time = el.meetingTimeInput.value;
      if (!title || !date) return showToast('Enter meeting title and date.', 'error');
      const payload = { title, date, time, link: el.meetingLinkInput.value.trim(), createdBy: state.userProfile.name };
      const editId = el.editingMeetingId.value;
      if (editId) {
        await updateDoc(doc(db, 'meetings', editId), payload);
        showToast('Meeting updated.', 'success');
      } else {
        await addDoc(meetingsCol, { ...payload, createdAt: Date.now() });
        showToast('Meeting added.', 'success');
      }
      resetMeetingForm();
    });
    el.meetingCancelEditBtn.addEventListener('click', resetMeetingForm);

    el.announcementForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!isAdmin()) return;
      const title = el.annTitleInput.value.trim();
      const message = el.annMessageInput.value.trim();
      if (!title || !message) return showToast('Enter headline and message.', 'error');
      const payload = { title, message, priority: el.annPriorityInput.value, createdBy: state.userProfile.name };
      const editId = el.editingAnnId.value;
      if (editId) {
        await updateDoc(doc(db, 'announcements', editId), payload);
        showToast('Announcement updated.', 'success');
      } else {
        await addDoc(announcementsCol, { ...payload, createdAt: Date.now() });
        showToast('Announcement posted.', 'success');
      }
      resetAnnouncementForm();
    });
    el.annCancelEditBtn.addEventListener('click', resetAnnouncementForm);

    el.holidayForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!isAdmin()) return;
      const date = el.holidayDateInput.value;
      const name = el.holidayNameInput.value.trim();
      if (!date || !name) return showToast('Enter holiday date and name.', 'error');
      const payload = { date, name };
      const editId = el.editingHolidayId.value;
      if (editId) {
        await updateDoc(doc(db, 'holidays', editId), payload);
        showToast('Holiday updated.', 'success');
      } else {
        await addDoc(holidaysCol, { ...payload, createdAt: Date.now() });
        showToast('Holiday added.', 'success');
      }
      resetHolidayForm();
    });
    el.holidayCancelEditBtn.addEventListener('click', resetHolidayForm);

    document.addEventListener('click', async (e) => {
      const editMeetingBtn = e.target.closest('[data-edit-meeting]');
      if (editMeetingBtn && isAdmin()) {
        const m = state.meetings.find((x) => x.docId === editMeetingBtn.dataset.editMeeting);
        if (m) {
          el.editingMeetingId.value = m.docId;
          el.meetingTitleInput.value = m.title || '';
          el.meetingLinkInput.value = m.link || '';
          el.meetingDateInput.value = m.date || '';
          el.meetingTimeInput.value = m.time || '';
          el.meetingSubmitBtn.innerHTML = '<i data-lucide="save"></i><span>Update Meeting</span>';
          el.meetingCancelEditBtn.classList.remove('hidden');
          refreshIcons();
        }
        return;
      }

      const editAnnBtn = e.target.closest('[data-edit-ann]');
      if (editAnnBtn && isAdmin()) {
        const a = state.announcements.find((x) => x.docId === editAnnBtn.dataset.editAnn);
        if (a) {
          el.editingAnnId.value = a.docId;
          el.annTitleInput.value = a.title || '';
          el.annPriorityInput.value = a.priority || 'Normal';
          el.annMessageInput.value = a.message || '';
          el.annSubmitBtn.innerHTML = '<i data-lucide="save"></i><span>Update Announcement</span>';
          el.annCancelEditBtn.classList.remove('hidden');
          refreshIcons();
        }
        return;
      }

      const editHolidayBtn = e.target.closest('[data-edit-holiday]');
      if (editHolidayBtn && isAdmin()) {
        const h = state.holidays.find((x) => x.docId === editHolidayBtn.dataset.editHoliday);
        if (h) {
          el.editingHolidayId.value = h.docId;
          el.holidayDateInput.value = h.date || '';
          el.holidayNameInput.value = h.name || '';
          el.holidaySubmitBtn.innerHTML = '<i data-lucide="save"></i><span>Update Holiday</span>';
          el.holidayCancelEditBtn.classList.remove('hidden');
          refreshIcons();
        }
        return;
      }

      const delBtn = e.target.closest('[data-del-col]');
      if (delBtn && isAdmin()) {
        await deleteDoc(doc(db, delBtn.dataset.delCol, delBtn.dataset.docId));
        showToast('Item removed.', 'info');
        return;
      }
      const themeBtn = e.target.closest('[data-theme-id]');
      if (themeBtn) { state.prefs.themeId = themeBtn.dataset.themeId; applyAppearance(true); return; }

      const profileAct = e.target.closest('[data-action]');
      if (profileAct && el.profilePopover.contains(profileAct)) {
        closeAllPopovers();
        if (profileAct.dataset.action === 'goto-attendance') navigateTo('attendance');
        else if (profileAct.dataset.action === 'goto-settings') navigateTo('settings');
        else if (profileAct.dataset.action === 'sign-out') handleSignOut();
        return;
      }

      if (!e.target.closest('.popover-anchor')) closeAllPopovers();
      if (!e.target.closest('#globalSearchWrap')) el.globalSearchDropdown.classList.add('hidden');
    });

    // Popovers & Modals
    el.themeQuickBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePopover(el.themePopover, el.themeQuickBtn); });
    el.notifBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePopover(el.notifPopover, el.notifBtn); });
    el.profileMenuBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePopover(el.profilePopover, el.profileMenuBtn); });
    el.sidebarProfileBtn.addEventListener('click', () => navigateTo('settings'));
    el.sprintCardBtn.addEventListener('click', () => navigateTo('tasks'));

    el.markNotifReadBtn.addEventListener('click', () => {
      state.notifRead = true;
      localStorage.setItem(STORAGE_KEYS.NOTIF_READ, '1');
      el.notifDot.classList.add('hidden');
    });

    el.createTaskBtn.addEventListener('click', () => openTaskModal());
    el.calendarCreateBtn.addEventListener('click', () => openTaskModal());
    el.closeTaskModalBtn.addEventListener('click', () => el.taskModal.classList.add('hidden'));
    el.cancelTaskBtn.addEventListener('click', () => el.taskModal.classList.add('hidden'));
    el.taskForm.addEventListener('submit', handleTaskSubmit);

    el.closeReportModalBtn.addEventListener('click', () => el.reportModal.classList.add('hidden'));
    el.cancelReportBtn.addEventListener('click', () => el.reportModal.classList.add('hidden'));
    el.reportForm.addEventListener('submit', handleReportSubmit);

    el.cancelConfirmBtn.addEventListener('click', () => el.confirmModal.classList.add('hidden'));
    el.acceptConfirmBtn.addEventListener('click', executeDelete);

    // Calendar
    el.calPrevBtn.addEventListener('click', () => { state.calMonth -= 1; if (state.calMonth < 0) { state.calMonth = 11; state.calYear -= 1; } renderCalendar(); });
    el.calNextBtn.addEventListener('click', () => { state.calMonth += 1; if (state.calMonth > 11) { state.calMonth = 0; state.calYear += 1; } renderCalendar(); });
    el.calTodayBtn.addEventListener('click', () => { const n = new Date(); state.calYear = n.getFullYear(); state.calMonth = n.getMonth(); renderCalendar(); });
    el.calendarGrid.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-cal-doc]');
      if (chip) {
        const task = state.tasks.find((t) => t.docId === chip.dataset.calDoc);
        if (task) isAdmin() ? openTaskModal(task) : openReportModal(task);
      }
    });

    // Settings & Profile
    el.profileUpdateForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await updateDoc(doc(db, 'users', state.currentUser.uid), {
          department: el.profileDeptInput.value.trim() || 'Operations',
          phone: el.profilePhoneInput.value.trim(),
        });
        showToast('Contact profile updated!', 'success');
      } catch {
        showToast('Failed to update profile.', 'error');
      }
    });

    el.blurRange.addEventListener('input', (e) => { state.prefs.blur = parseInt(e.target.value, 10); applyAppearance(false); });
    el.overlayRange.addEventListener('input', (e) => { state.prefs.overlay = parseInt(e.target.value, 10); applyAppearance(false); });
    el.settingsBackBtn.addEventListener('click', () => navigateTo('dashboard'));
    el.resetAppearanceBtn.addEventListener('click', () => { state.prefs = { ...DEFAULT_PREFS }; applyAppearance(false); showToast('Appearance reset.', 'info'); });
  }

  // ============================================================
  // BOOTSTRAP
  // ============================================================
  function init() {
    cacheDom();
    loadPrefs();
    applyAppearance(false);
    state.attDateFilter = getTodayIso();
    state.perfMonth = getCurrentMonthIso();
    el.adminAttDateFilter.value = state.attDateFilter;
    el.perfMonthInput.value = state.perfMonth;
    el.liveDateText.textContent = formatDateDisplay(getTodayIso());
    if (/Mac|iPhone|iPad/.test(navigator.platform) && el.searchKbd) el.searchKbd.textContent = '⌘ K';

    bindEvents();
    refreshIcons();

    el.authLoading.classList.remove('hidden');
    onAuthStateChanged(auth, (user) => {
      el.authLoading.classList.add('hidden');
      state.currentUser = user;
      if (user) {
        startUserSubscriptions(user);
      } else {
        cleanupFirestoreListeners();
        state.userProfile = null;
        state.tasks = [];
        state.attendance = [];
        state.leaves = [];
        el.appShell.classList.add('hidden');
        el.authOverlay.classList.remove('hidden');
        switchAuthTab('login');
        refreshIcons();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
