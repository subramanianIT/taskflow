/* ============================================================
   TASKFLOW — Role-Based Task Management System
   Firebase v13.5.1 Modular CDN (Auth + Firestore Real-Time)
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
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  query,
  where,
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
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const tasksCol = collection(db, 'tasks');
const usersCol = collection(db, 'users');

(() => {
  'use strict';

  const STORAGE_KEYS = {
    PREFS: 'taskflow_prefs_v1',
    NOTIF_READ: 'taskflow_notif_read_v1',
  };

  const PAGE_SIZE = 6;

  // Dynamic local date helper (YYYY-MM-DD)
  function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // Automatic Overdue calculation: dueDate < today and status != "Completed"
  function getEffectiveStatus(task) {
    if (!task) return 'Pending';
    if (task.status === 'Completed') return 'Completed';
    if (task.dueDate && task.dueDate < getTodayIso()) return 'Overdue';
    return task.status || 'Pending';
  }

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

  // Sample templates used only when Admin clicks "Restore Sample Tasks"
  const SAMPLE_TASK_TEMPLATES = [
    { id: 'TF-101', title: 'Design Company Website', description: 'Finalize high-contrast SaaS landing page mockups and responsive tokens.', priority: 'High', status: 'Completed', offsetDays: -3 },
    { id: 'TF-102', title: 'Develop Login Page', description: 'Build email/password auth flow, validation, and session persistence.', priority: 'High', status: 'In Progress', offsetDays: 2 },
    { id: 'TF-103', title: 'Fix Dashboard UI Bugs', description: 'Resolve chart resize flicker and tighten mobile drawer z-index stacking.', priority: 'High', status: 'In Progress', offsetDays: -2 },
    { id: 'TF-104', title: 'Build REST API Integration', description: 'Wire task CRUD endpoints with structured error toast reporting.', priority: 'High', status: 'In Progress', offsetDays: 5 },
    { id: 'TF-105', title: 'Prepare Project Documentation', description: 'Write architecture overview, deployment checklist, and role specs.', priority: 'Medium', status: 'Pending', offsetDays: 7 },
    { id: 'TF-106', title: 'Test Mobile Responsiveness', description: 'Verify iPhone, Android, and iPad breakpoints for zero horizontal overflow.', priority: 'Medium', status: 'Completed', offsetDays: -1 },
    { id: 'TF-107', title: 'Deploy Website to Firebase', description: 'Configure firebase.json headers and verify Hosting production rollout.', priority: 'Low', status: 'Pending', offsetDays: 4 },
    { id: 'TF-108', title: 'Review Application Performance', description: 'Audit Lighthouse metrics and optimize Chart.js rendering.', priority: 'Medium', status: 'Pending', offsetDays: -1 },
  ];

  // Application State
  const state = {
    currentUser: null,   // Firebase Auth user
    userProfile: null,   // Firestore users/{uid} { uid, name, email, role }
    employees: [],       // Firestore users where role == 'employee'
    tasks: [],
    prefs: { ...DEFAULT_PREFS },
    activeNav: 'dashboard',
    searchQuery: '',
    employeeFilter: 'all',
    statusFilter: 'all',
    priorityFilter: 'all',
    sortKey: 'id',
    sortDir: 'asc',
    currentPage: 1,
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(),
    pendingDeleteId: null,
    notifRead: false,
    charts: { weekly: null, status: null, priority: null },
  };

  let tasksUnsub = null;
  let employeesUnsub = null;
  let userDocUnsub = null;

  const el = {};

  function cacheDom() {
    const ids = [
      'bgImageLayer', 'sidebar', 'sidebarBackdrop', 'sidebarCloseBtn', 'menuToggleBtn',
      'authOverlay', 'authTabLogin', 'authTabSignup', 'authError', 'loginForm', 'signupForm',
      'loginEmail', 'loginPassword', 'loginSubmitBtn',
      'signupName', 'signupEmail', 'signupPassword', 'signupSubmitBtn', 'authLoading',
      'appShell', 'roleChip',
      'sidebarAvatar', 'sidebarProfileName', 'sidebarProfileRole', 'sidebarProfileBtn',
      'topbarAvatar', 'topbarProfileName', 'topbarProfileRole',
      'popoverAvatar', 'popoverProfileName', 'popoverProfileEmail',
      'topbarTitle', 'topbarSubtitle', 'globalSearchWrap', 'globalSearchInput', 'globalSearchDropdown', 'searchKbd',
      'themeQuickBtn', 'themePopover', 'themePopoverList',
      'notifBtn', 'notifDot', 'notifPopover', 'notifList', 'markNotifReadBtn',
      'helpBtn', 'helpModal', 'closeHelpModalBtn',
      'profileMenuBtn', 'profilePopover',
      'view-dashboard', 'view-calendar', 'view-settings',
      'heroTitle', 'heroSubtitle', 'liveDatePill', 'liveDateText', 'createTaskBtn',
      'kpiGrid', 'analyticsSection',
      'kpiCompleted', 'kpiCompletedBadge', 'kpiProgress', 'kpiProgressBadge',
      'kpiPending', 'kpiPendingBadge', 'kpiOverdue', 'kpiOverdueBadge', 'kpiOverdueTrend',
      'doughnutTotal', 'sprintCardBtn', 'sprintPctLabel', 'sprintProgressFill', 'sprintSubLabel',
      'tableTitle', 'tableCountPill', 'tableSearchInput', 'employeeFilter', 'statusFilter', 'priorityFilter',
      'clearFiltersBtn', 'taskTableBody', 'tableEmptyState', 'emptyResetBtn',
      'tableFooter', 'tableShowingText', 'paginationControls',
      'badge-my-tasks', 'badge-all-tasks', 'badge-in-progress', 'badge-pending', 'badge-completed',
      'calPrevBtn', 'calNextBtn', 'calTodayBtn', 'calMonthTitle', 'calendarGrid', 'calendarCreateBtn',
      'settingsThemeGallery', 'activeThemeBadge', 'blurRange', 'blurValueLabel',
      'overlayRange', 'overlayValueLabel', 'settingsBackBtn', 'settingsCloseBtn', 'resetAppearanceBtn',
      'settingsTaskCount', 'settingsThemeKey', 'settingsPersistenceLabel', 'settingsExportBtn', 'settingsResetDataBtn',
      'taskModal', 'taskModalEyebrow', 'taskModalTitle', 'closeTaskModalBtn', 'taskForm',
      'editingTaskId', 'taskTitleInput', 'titleError', 'taskDescInput',
      'taskAssigneeSelect', 'assigneeError', 'taskPriorityInput', 'taskStartDateInput',
      'taskDueDateInput', 'dueDateError', 'taskStatusInput', 'cancelTaskBtn', 'saveTaskBtn',
      'reportModal', 'reportModalEyebrow', 'reportModalTitle', 'closeReportModalBtn', 'reportForm',
      'reportTaskDocId', 'reportTaskIdBadge', 'reportTaskDueBadge', 'reportTaskDesc',
      'reportStatusSelect', 'reportNotesInput', 'cancelReportBtn', 'saveReportBtn',
      'confirmModal', 'confirmTitle', 'confirmMessage', 'cancelConfirmBtn', 'acceptConfirmBtn',
      'toastContainer',
    ];
    ids.forEach((id) => {
      el[id] = document.getElementById(id);
    });
  }

  function isAdmin() {
    return state.userProfile?.role === 'admin';
  }

  // Preferences (Appearance stays in localStorage)
  function loadPrefs() {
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

  function savePrefs() {
    localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(state.prefs));
  }

  // Utilities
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
      'linear-gradient(135deg, #3b82f6, #8b5cf6)',
    ];
    let hash = 0;
    const s = String(name || '');
    for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) % gradients.length;
    return gradients[Math.abs(hash) % gradients.length];
  }

  function formatDateDisplay(iso) {
    if (!iso) return '—';
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return iso;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[m - 1]} ${String(d).padStart(2, '0')}, ${y}`;
  }

  function addDaysIso(baseIso, offset) {
    const d = new Date(baseIso + 'T00:00:00');
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function generateNextTaskId() {
    let maxNum = 100;
    state.tasks.forEach((t) => {
      const m = String(t.id || '').match(/(\d+)$/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10));
    });
    return `TF-${maxNum + 1}`;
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

  function setPersistenceBadge(text, isError = false) {
    if (!el.settingsPersistenceLabel) return;
    el.settingsPersistenceLabel.textContent = text;
    el.settingsPersistenceLabel.classList.toggle('text-emerald', !isError);
    el.settingsPersistenceLabel.style.color = isError ? 'var(--amber)' : '';
  }

  // Appearance / Themes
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
  // FIREBASE AUTHENTICATION UI & FLOW
  // ============================================================
  function switchAuthTab(mode) {
    const isLogin = mode === 'login';
    el.authTabLogin.classList.toggle('active', isLogin);
    el.authTabLogin.setAttribute('aria-selected', String(isLogin));
    el.authTabSignup.classList.toggle('active', !isLogin);
    el.authTabSignup.setAttribute('aria-selected', String(!isLogin));
    el.loginForm.classList.toggle('hidden', !isLogin);
    el.signupForm.classList.toggle('hidden', isLogin);
    showAuthError('');
  }

  function showAuthError(message) {
    if (!message) {
      el.authError.classList.add('hidden');
      el.authError.textContent = '';
      return;
    }
    el.authError.textContent = message;
    el.authError.classList.remove('hidden');
  }

  function friendlyAuthError(err) {
    const code = err?.code || '';
    if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
      return 'Invalid email or password. Please try again.';
    }
    if (code.includes('email-already-in-use')) {
      return 'An account with this email already exists. Try signing in instead.';
    }
    if (code.includes('weak-password')) {
      return 'Password must be at least 6 characters long.';
    }
    if (code.includes('invalid-email')) {
      return 'Please enter a valid email address.';
    }
    return err?.message || 'Authentication failed. Please try again.';
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    const email = el.loginEmail.value.trim();
    const password = el.loginPassword.value;
    if (!email || !password) {
      showAuthError('Please enter both your email and password.');
      return;
    }
    showAuthError('');
    el.loginSubmitBtn.disabled = true;
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      console.error('Login error:', err);
      showAuthError(friendlyAuthError(err));
    } finally {
      el.loginSubmitBtn.disabled = false;
    }
  }

  async function handleSignupSubmit(e) {
    e.preventDefault();
    const name = el.signupName.value.trim();
    const email = el.signupEmail.value.trim();
    const password = el.signupPassword.value;
    if (!name || !email || !password) {
      showAuthError('Please fill in your full name, email, and password.');
      return;
    }
    if (password.length < 6) {
      showAuthError('Password must be at least 6 characters long.');
      return;
    }

    showAuthError('');
    el.signupSubmitBtn.disabled = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      // Always default new signups to "employee" role in Firestore "users" collection
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        name,
        email,
        role: 'employee',
        createdAt: Date.now(),
      });
      showToast(`Welcome to TASKFLOW, ${name}!`, 'success');
    } catch (err) {
      console.error('Signup error:', err);
      showAuthError(friendlyAuthError(err));
    } finally {
      el.signupSubmitBtn.disabled = false;
    }
  }

  async function handleSignOut() {
    cleanupFirestoreListeners();
    try {
      await signOut(auth);
      showToast('Signed out successfully.', 'info');
    } catch (err) {
      console.error('Sign out error:', err);
      showToast('Could not sign out. Try again.', 'error');
    }
  }

  function cleanupFirestoreListeners() {
    if (tasksUnsub) { tasksUnsub(); tasksUnsub = null; }
    if (employeesUnsub) { employeesUnsub(); employeesUnsub = null; }
    if (userDocUnsub) { userDocUnsub(); userDocUnsub = null; }
  }

  function applyRoleToUI() {
    const profile = state.userProfile;
    if (!profile) return;

    const admin = profile.role === 'admin';
    document.body.classList.toggle('role-admin', admin);
    document.body.classList.toggle('role-employee', !admin);

    const initials = getInitials(profile.name);
    const roleLabel = admin ? 'Admin / Manager' : 'Employee';
    const shortRole = admin ? 'Manager' : 'Employee';

    el.sidebarAvatar.textContent = initials;
    el.sidebarProfileName.textContent = profile.name;
    el.sidebarProfileRole.textContent = roleLabel;

    el.topbarAvatar.textContent = initials;
    el.topbarProfileName.textContent = profile.name;
    el.topbarProfileRole.textContent = shortRole;

    el.popoverAvatar.textContent = initials;
    el.popoverProfileName.textContent = profile.name;
    el.popoverProfileEmail.textContent = profile.email;

    el.roleChip.textContent = admin ? 'ADMIN / MANAGER' : 'EMPLOYEE';
    el.roleChip.classList.toggle('is-admin', admin);

    el.createTaskBtn.classList.toggle('hidden', !admin);
    el.calendarCreateBtn.classList.toggle('hidden', !admin);
    el.employeeFilter.classList.toggle('hidden', !admin);

    navigateTo(state.activeNav);
  }

  function startUserSubscriptions(user) {
    cleanupFirestoreListeners();
    const userRef = doc(db, 'users', user.uid);

    // Real-time watch on current user's profile (picks up role updates from Firestore live!)
    userDocUnsub = onSnapshot(
      userRef,
      async (snap) => {
        if (!snap.exists()) {
          const fallbackProfile = {
            uid: user.uid,
            name: user.displayName || user.email?.split('@')[0] || 'Employee',
            email: user.email || '',
            role: 'employee',
            createdAt: Date.now(),
          };
          try {
            await setDoc(userRef, fallbackProfile);
          } catch (err) {
            console.error('Failed to initialize user profile:', err);
          }
          state.userProfile = fallbackProfile;
        } else {
          const data = snap.data();
          state.userProfile = {
            uid: data.uid || user.uid,
            name: data.name || user.displayName || user.email?.split('@')[0] || 'User',
            email: data.email || user.email || '',
            role: data.role === 'admin' ? 'admin' : 'employee',
          };
        }

        // Switch screens once profile is ready
        el.authOverlay.classList.add('hidden');
        el.appShell.classList.remove('hidden');

        applyRoleToUI();
        startRoleDataListeners();
      },
      (err) => {
        console.error('User profile snapshot error:', err);
        showToast('Could not read user profile from Firestore.', 'error');
      }
    );
  }

  function startRoleDataListeners() {
    if (tasksUnsub) { tasksUnsub(); tasksUnsub = null; }
    if (employeesUnsub) { employeesUnsub(); employeesUnsub = null; }

    setPersistenceBadge('Connecting...');

    if (isAdmin()) {
      // Admin: listen to all employees (role == 'employee') for assignment & filter dropdowns
      const empQuery = query(usersCol, where('role', '==', 'employee'));
      employeesUnsub = onSnapshot(
        empQuery,
        (snap) => {
          state.employees = [];
          snap.forEach((d) => {
            const data = d.data();
            state.employees.push({
              uid: data.uid || d.id,
              name: data.name || data.email || 'Employee',
              email: data.email || '',
              role: data.role || 'employee',
            });
          });
          state.employees.sort((a, b) => a.name.localeCompare(b.name));
          renderEmployeeDropdowns();
        },
        (err) => {
          console.error('Employees listener error:', err);
        }
      );

      // Admin: real-time listener for ALL tasks across all employees
      tasksUnsub = onSnapshot(
        tasksCol,
        (snapshot) => {
          state.tasks = mapTasksSnapshot(snapshot);
          setPersistenceBadge('Firestore Live');
          syncAll();
        },
        (err) => {
          console.error('Admin tasks snapshot error:', err);
          setPersistenceBadge('Sync Error', true);
          showToast('Firestore sync error — check security rules.', 'error');
        }
      );
    } else {
      // Employee: real-time listener ONLY for tasks assigned to this employee
      state.employees = [];
      state.employeeFilter = 'all';
      const myTasksQuery = query(tasksCol, where('assignedToUid', '==', state.currentUser.uid));
      tasksUnsub = onSnapshot(
        myTasksQuery,
        (snapshot) => {
          state.tasks = mapTasksSnapshot(snapshot);
          setPersistenceBadge('Firestore Live');
          syncAll();
        },
        (err) => {
          console.error('Employee tasks snapshot error:', err);
          setPersistenceBadge('Sync Error', true);
          showToast('Firestore sync error — check security rules.', 'error');
        }
      );
    }
  }

  function mapTasksSnapshot(snapshot) {
    const list = [];
    snapshot.forEach((snapDoc) => {
      const data = snapDoc.data() || {};
      list.push({
        docId: snapDoc.id,
        id: data.id || snapDoc.id.slice(0, 6).toUpperCase(),
        title: data.title || 'Untitled Task',
        description: data.description || '',
        assignee: data.assignee || 'Unassigned',
        assignedToUid: data.assignedToUid || '',
        startDate: data.startDate || getTodayIso(),
        dueDate: data.dueDate || getTodayIso(),
        priority: data.priority || 'Medium',
        status: data.status || 'Pending',
        employeeReport: data.employeeReport || '',
        reportUpdatedAt: data.reportUpdatedAt || 0,
        createdAt: data.createdAt || 0,
      });
    });
    return list;
  }

  function renderEmployeeDropdowns() {
    // 1. Task assignment modal dropdown (role == 'employee')
    if (el.taskAssigneeSelect) {
      const prev = el.taskAssigneeSelect.value;
      if (state.employees.length === 0) {
        el.taskAssigneeSelect.innerHTML = '<option value="">No employees registered yet</option>';
      } else {
        el.taskAssigneeSelect.innerHTML =
          '<option value="">Select an employee...</option>' +
          state.employees
            .map((emp) => `<option value="${escapeHtml(emp.uid)}">${escapeHtml(emp.name)} (${escapeHtml(emp.email)})</option>`)
            .join('');
        if (prev) el.taskAssigneeSelect.value = prev;
      }
    }

    // 2. Report table employee filter dropdown
    if (el.employeeFilter) {
      const prev = state.employeeFilter;
      el.employeeFilter.innerHTML =
        '<option value="all">All Employees</option>' +
        state.employees
          .map((emp) => `<option value="${escapeHtml(emp.uid)}">${escapeHtml(emp.name)}</option>`)
          .join('');
      el.employeeFilter.value = prev;
    }
  }

  // ============================================================
  // NAVIGATION & VIEWS
  // ============================================================
  function getNavMeta(navId) {
    const admin = isAdmin();
    const firstName = (state.userProfile?.name || 'there').split(/\s+/)[0];
    const map = {
      dashboard: {
        view: 'dashboard',
        topbarTitle: admin ? 'Admin Dashboard' : 'Employee Dashboard',
        topbarSubtitle: admin ? 'Team Tasks, Assignments & Reports' : 'Your Assigned Tasks & Progress Reports',
        heroTitle: admin ? `Welcome, ${escapeHtml(firstName)}! <span class="wave">👋</span>` : `Good day, ${escapeHtml(firstName)}! <span class="wave">👋</span>`,
        heroSubtitle: admin
          ? 'Assign tasks to employees, track real-time progress, and review submitted reports.'
          : 'View your assigned tasks, update statuses, and submit progress reports.',
        tableTitle: admin ? 'All Employee Tasks & Reports' : 'My Assigned Tasks',
        showKpi: true,
        showAnalytics: true,
        statusPreset: 'all',
      },
      'my-tasks': {
        view: 'dashboard',
        topbarTitle: 'My Tasks',
        topbarSubtitle: `Assigned to ${state.userProfile?.name || 'you'}`,
        heroTitle: 'My Assigned Tasks',
        heroSubtitle: 'Tasks assigned directly to your account.',
        tableTitle: 'My Task Queue',
        showKpi: true,
        showAnalytics: false,
        statusPreset: 'all',
      },
      'all-tasks': {
        view: 'dashboard',
        topbarTitle: admin ? 'All Tasks & Reports' : 'Assigned Tasks',
        topbarSubtitle: admin ? 'Filterable Manager Report View' : 'Your Full Task List',
        heroTitle: admin ? 'Employee Task Reports' : 'My Assigned Tasks',
        heroSubtitle: admin
          ? 'Filter across employees and statuses to inspect submitted progress notes.'
          : 'Review deadlines and update your task progress.',
        tableTitle: admin ? 'Manager Report Table' : 'Assigned Task List',
        showKpi: false,
        showAnalytics: false,
        statusPreset: 'all',
      },
      'in-progress': {
        view: 'dashboard',
        topbarTitle: 'In Progress',
        topbarSubtitle: 'Active Work Stream',
        heroTitle: 'In Progress Tasks',
        heroSubtitle: 'Items currently being worked on.',
        tableTitle: 'In Progress Queue',
        showKpi: false,
        showAnalytics: false,
        statusPreset: 'In Progress',
      },
      pending: {
        view: 'dashboard',
        topbarTitle: 'Pending',
        topbarSubtitle: 'Upcoming & Queued Items',
        heroTitle: 'Pending Tasks',
        heroSubtitle: 'Tasks waiting to begin development.',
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
        heroSubtitle: 'Finished tasks delivered by the team.',
        tableTitle: 'Completed Tasks Archive',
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
    return map[navId] || map.dashboard;
  }

  function navigateTo(navId) {
    const meta = getNavMeta(navId);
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

      if (meta.showAnalytics) requestAnimationFrame(() => updateCharts());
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
    const today = getTodayIso();
    const overdue = state.tasks.filter((t) => getEffectiveStatus(t) === 'Overdue');
    const dueSoon = state.tasks.filter((t) => getEffectiveStatus(t) !== 'Completed' && t.dueDate >= today);

    const items = [];
    overdue.forEach((t) => {
      items.push({
        color: 'var(--rose)',
        text: `<strong>#${escapeHtml(t.id)}</strong> ${escapeHtml(t.title)} is overdue.`,
        time: `Due ${formatDateDisplay(t.dueDate)}`,
      });
    });
    dueSoon.slice(0, 3).forEach((t) => {
      items.push({
        color: 'var(--amber)',
        text: `<strong>#${escapeHtml(t.id)}</strong> ${escapeHtml(t.title)} is upcoming.`,
        time: `Due ${formatDateDisplay(t.dueDate)}`,
      });
    });
    if (items.length === 0) {
      items.push({
        color: 'var(--emerald)',
        text: 'All tasks are on schedule. Great pace!',
        time: 'Live',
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

    el.notifDot.classList.toggle('hidden', state.notifRead || overdue.length === 0);
  }

  // Summary Stats & Badges (uses getEffectiveStatus so Overdue is auto-calculated!)
  function getStatusCounts() {
    const counts = { total: state.tasks.length, Completed: 0, 'In Progress': 0, Pending: 0, Overdue: 0 };
    state.tasks.forEach((t) => {
      const eff = getEffectiveStatus(t);
      if (counts[eff] !== undefined) counts[eff] += 1;
    });
    return counts;
  }

  function updateStatsAndBadges() {
    const counts = getStatusCounts();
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

    const myUid = state.currentUser?.uid || '';
    const myTasks = state.tasks.filter((t) => t.assignedToUid === myUid).length;

    el['badge-my-tasks'].textContent = String(myTasks);
    el['badge-all-tasks'].textContent = String(total);
    el['badge-in-progress'].textContent = String(counts['In Progress']);
    el['badge-pending'].textContent = String(counts.Pending);
    el['badge-completed'].textContent = String(counts.Completed);

    const sprintPct = pct(counts.Completed);
    el.sprintPctLabel.textContent = `${sprintPct}%`;
    el.sprintProgressFill.style.width = `${sprintPct}%`;
    el.sprintSubLabel.textContent = `${counts.Completed} / ${total} tasks shipped`;

    if (el.settingsTaskCount) el.settingsTaskCount.textContent = String(total);
    if (el.doughnutTotal) el.doughnutTotal.textContent = String(total);
  }

  // Chart.js Visualizations
  function initOrUpdateCharts() {
    if (!window.Chart) return;
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Inter', sans-serif";

    const sc = getStatusCounts();
    const prioCounts = {
      high: state.tasks.filter((t) => t.priority === 'High').length,
      medium: state.tasks.filter((t) => t.priority === 'Medium').length,
      low: state.tasks.filter((t) => t.priority === 'Low').length,
    };

    const weeklyCompleted = [1, 2, 2, 3, Math.max(1, sc.Completed), Math.max(0, sc.Completed), sc.Completed];
    const weeklyCreated = [2, 2, 3, 2, Math.max(1, sc['In Progress'] + 1), Math.max(1, sc.Pending), sc.total];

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
                pointBackgroundColor: '#38bdf8',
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
                pointBackgroundColor: '#8b5cf6',
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: { position: 'top', align: 'end', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, color: '#cbd5e1', font: { size: 11.5 } } },
              tooltip: sharedTooltip,
            },
            scales: {
              x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { font: { family: "'JetBrains Mono', monospace", size: 11 }, color: '#94a3b8' } },
              y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.06)' }, ticks: { stepSize: 1, font: { family: "'JetBrains Mono', monospace", size: 11 }, color: '#94a3b8' } },
            },
          },
        });
      } else {
        state.charts.weekly.data.datasets[0].data = weeklyCompleted;
        state.charts.weekly.data.datasets[1].data = weeklyCreated;
        state.charts.weekly.update();
      }
    }

    const statusCtx = document.getElementById('statusChart');
    if (statusCtx) {
      const statusData = [sc.Completed, sc['In Progress'], sc.Pending, sc.Overdue];
      if (!state.charts.status) {
        state.charts.status = new Chart(statusCtx.getContext('2d'), {
          type: 'doughnut',
          data: {
            labels: ['Completed', 'In Progress', 'Pending', 'Overdue'],
            datasets: [{ data: statusData, backgroundColor: ['#10b981', '#3b82f6', '#64748b', '#f43f5e'], borderColor: 'rgba(15, 23, 42, 0.85)', borderWidth: 3, hoverOffset: 7 }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
              legend: { position: 'bottom', labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, padding: 12, color: '#cbd5e1', font: { size: 11 } } },
              tooltip: sharedTooltip,
            },
          },
        });
      } else {
        state.charts.status.data.datasets[0].data = statusData;
        state.charts.status.update();
      }
    }

    const prioCtx = document.getElementById('priorityChart');
    if (prioCtx) {
      const prioData = [prioCounts.high, prioCounts.medium, prioCounts.low];
      if (!state.charts.priority) {
        state.charts.priority = new Chart(prioCtx.getContext('2d'), {
          type: 'bar',
          data: {
            labels: ['High', 'Medium', 'Low'],
            datasets: [{ label: 'Tasks', data: prioData, backgroundColor: ['rgba(244, 63, 94, 0.78)', 'rgba(245, 158, 11, 0.78)', 'rgba(16, 185, 129, 0.78)'], borderColor: ['#f43f5e', '#f59e0b', '#10b981'], borderWidth: 1.5, borderRadius: 10, borderSkipped: false, barThickness: 34 }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: sharedTooltip },
            scales: {
              x: { grid: { display: false }, ticks: { font: { family: "'JetBrains Mono', monospace", size: 11.5 }, color: '#cbd5e1' } },
              y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.06)' }, ticks: { stepSize: 1, font: { family: "'JetBrains Mono', monospace", size: 11 }, color: '#94a3b8' } },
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
  function taskMatchesQuery(t, queryStr) {
    const rawQ = String(queryStr || '').trim().toLowerCase();
    if (!rawQ) return true;
    const q = rawQ.replace(/^#/, '');
    const effStatus = getEffectiveStatus(t);
    const hay = `${t.id || ''} #${t.id || ''} ${t.title || ''} ${t.description || ''} ${t.assignee || ''} ${t.employeeReport || ''} ${t.priority || ''} ${effStatus}`.toLowerCase();
    return hay.includes(rawQ) || hay.includes(q);
  }

  function getFilteredTasks() {
    const rawQ = String(state.searchQuery || '').trim();
    const prioRank = { High: 3, Medium: 2, Low: 1 };
    const statusRank = { Overdue: 4, 'In Progress': 3, Pending: 2, Completed: 1 };

    let list = state.tasks.filter((t) => {
      const effStatus = getEffectiveStatus(t);
      if (rawQ) {
        if (!taskMatchesQuery(t, rawQ)) return false;
      } else {
        if (state.activeNav === 'my-tasks' && t.assignedToUid !== state.currentUser?.uid) return false;
        if (state.statusFilter !== 'all' && effStatus !== state.statusFilter) return false;
      }
      if (isAdmin() && state.employeeFilter !== 'all' && t.assignedToUid !== state.employeeFilter) return false;
      if (state.priorityFilter !== 'all' && t.priority !== state.priorityFilter) return false;
      return true;
    });

    list.sort((a, b) => {
      let cmp = 0;
      const key = state.sortKey;
      if (key === 'priority') cmp = (prioRank[a.priority] || 0) - (prioRank[b.priority] || 0);
      else if (key === 'status') cmp = (statusRank[getEffectiveStatus(a)] || 0) - (statusRank[getEffectiveStatus(b)] || 0);
      else if (key === 'id') {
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

  function renderTable() {
    const filtered = getFilteredTasks();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (state.currentPage > totalPages) state.currentPage = totalPages;

    const startIdx = (state.currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);
    const admin = isAdmin();

    el.tableCountPill.textContent = `${total} ${total === 1 ? 'item' : 'items'}`;

    document.querySelectorAll('.task-table th.sortable').forEach((th) => {
      th.classList.remove('sort-asc', 'sort-desc');
      if (th.dataset.sort === state.sortKey) th.classList.add(state.sortDir === 'asc' ? 'sort-asc' : 'sort-desc');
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
      const effStatus = getEffectiveStatus(t);
      const done = effStatus === 'Completed';
      const prioCls = `priority-${String(t.priority || 'medium').toLowerCase()}`;
      const statusCls = `status-${effStatus.toLowerCase().replace(/\s+/g, '-')}`;
      const isOverdue = effStatus === 'Overdue';
      const hasReport = Boolean(t.employeeReport && t.employeeReport.trim());

      const statusCellHtml = admin
        ? `<span class="pill ${statusCls}">${escapeHtml(effStatus)}</span>`
        : `
          <div style="display:flex;flex-direction:column;align-items:flex-start;gap:2px;">
            <span class="pill ${statusCls}">${escapeHtml(effStatus)}</span>
            <select class="status-inline-select" data-action="inline-status" data-doc-id="${escapeHtml(t.docId)}" aria-label="Update status for ${escapeHtml(t.title)}">
              <option value="Pending" ${t.status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="In Progress" ${t.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
              <option value="Completed" ${t.status === 'Completed' ? 'selected' : ''}>Completed</option>
            </select>
          </div>
        `;

      const reportHtml = `
        <div class="report-cell">
          ${hasReport
            ? `<div class="report-preview" title="${escapeHtml(t.employeeReport)}">${escapeHtml(t.employeeReport)}</div>`
            : `<div class="report-empty">No report submitted</div>`
          }
          <button type="button" class="report-inline-btn" data-action="open-report" data-doc-id="${escapeHtml(t.docId)}">
            ${admin ? (hasReport ? 'View / Edit Report' : 'Add Note') : (hasReport ? 'Edit Report' : '+ Submit Report')}
          </button>
        </div>
      `;

      const actionsHtml = admin
        ? `
          <button type="button" class="action-btn edit" data-action="edit" data-doc-id="${escapeHtml(t.docId)}" title="Edit task" aria-label="Edit task">
            <i data-lucide="pencil"></i>
          </button>
          <button type="button" class="action-btn delete" data-action="delete" data-doc-id="${escapeHtml(t.docId)}" title="Delete task" aria-label="Delete task">
            <i data-lucide="trash-2"></i>
          </button>
        `
        : `
          <button type="button" class="action-btn edit" data-action="open-report" data-doc-id="${escapeHtml(t.docId)}" title="Submit progress report" aria-label="Update progress report">
            <i data-lucide="file-text"></i>
          </button>
        `;

      return `
        <tr class="${done ? 'task-row-done' : ''}" data-doc-id="${escapeHtml(t.docId)}">
          <td class="col-check">
            <input
              type="checkbox"
              class="task-check"
              data-action="toggle-complete"
              data-doc-id="${escapeHtml(t.docId)}"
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
          <td><span class="pill ${prioCls}"><span class="pill-dot"></span>${escapeHtml(t.priority)}</span></td>
          <td class="due-cell ${isOverdue ? 'overdue-text' : ''}">${formatDateDisplay(t.dueDate)}</td>
          <td>${statusCellHtml}</td>
          <td>${reportHtml}</td>
          <td class="col-actions"><div class="row-actions">${actionsHtml}</div></td>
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

  // Monthly Calendar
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
      const isToday = cell.iso === today;
      const dayTasks = state.tasks.filter((t) => t.dueDate === cell.iso);
      const chips = dayTasks.slice(0, 3).map((t) => `
        <div class="cal-event-chip prio-${String(t.priority || 'medium').toLowerCase()}" data-cal-doc="${escapeHtml(t.docId)}" title="#${escapeHtml(t.id)} — ${escapeHtml(t.title)} (${escapeHtml(getEffectiveStatus(t))})">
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
      const eff = getEffectiveStatus(t);
      return `
        <button type="button" class="search-result-item" data-search-doc="${escapeHtml(t.docId)}">
          <div class="search-result-top">
            <span class="task-id">#${escapeHtml(t.id)}</span>
            <span class="search-result-title">${escapeHtml(t.title)}</span>
          </div>
          <div class="search-result-meta">
            <span>${escapeHtml(t.assignee)}</span>
            <span class="pill priority-${t.priority.toLowerCase()}" style="padding: 1px 7px; font-size: 10px;">${escapeHtml(t.priority)}</span>
            <span>${escapeHtml(eff)}</span>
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

  function syncAll() {
    updateStatsAndBadges();
    updateCharts();
    renderTable();
    renderCalendar();
    renderNotifications();
    if (String(state.searchQuery || '').trim()) renderGlobalSearchDropdown();
    refreshIcons();
  }

  // ============================================================
  // MODALS: ADMIN CREATE/EDIT, PROGRESS REPORT, DELETE CONFIRM
  // ============================================================
  function openTaskModal(task = null, presetDueDate = '') {
    if (!isAdmin()) {
      if (task) openReportModal(task);
      return;
    }
    el.titleError.classList.add('hidden');
    el.assigneeError.classList.add('hidden');
    el.dueDateError.classList.add('hidden');
    renderEmployeeDropdowns();

    const today = getTodayIso();
    if (task) {
      el.taskModalEyebrow.textContent = `EDIT #${task.id}`;
      el.taskModalTitle.textContent = 'Edit Task';
      el.editingTaskId.value = task.docId;
      el.taskTitleInput.value = task.title;
      el.taskDescInput.value = task.description || '';
      el.taskAssigneeSelect.value = task.assignedToUid || '';
      el.taskPriorityInput.value = task.priority;
      el.taskStartDateInput.value = task.startDate || today;
      el.taskDueDateInput.value = task.dueDate || today;
      el.taskStatusInput.value = task.status === 'Overdue' ? 'Pending' : task.status;
    } else {
      el.taskModalEyebrow.textContent = 'NEW TASK';
      el.taskModalTitle.textContent = 'Assign New Task';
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

  function closeTaskModal() {
    el.taskModal.classList.add('hidden');
  }

  async function handleTaskSubmit(e) {
    e.preventDefault();
    if (!isAdmin()) return;

    const title = el.taskTitleInput.value.trim();
    const assignedToUid = el.taskAssigneeSelect.value;
    const dueDate = el.taskDueDateInput.value;
    let valid = true;

    el.titleError.classList.toggle('hidden', Boolean(title));
    if (!title) valid = false;

    el.assigneeError.classList.toggle('hidden', Boolean(assignedToUid));
    if (!assignedToUid) valid = false;

    el.dueDateError.classList.toggle('hidden', Boolean(dueDate));
    if (!dueDate) valid = false;

    if (!valid) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    const emp = state.employees.find((x) => x.uid === assignedToUid);
    const payload = {
      title,
      description: el.taskDescInput.value.trim(),
      assignedToUid,
      assignee: emp ? emp.name : 'Employee',
      priority: el.taskPriorityInput.value,
      startDate: el.taskStartDateInput.value || getTodayIso(),
      dueDate,
      status: el.taskStatusInput.value,
    };

    const editDocId = el.editingTaskId.value;
    el.saveTaskBtn.disabled = true;
    try {
      if (editDocId) {
        await updateDoc(doc(db, 'tasks', editDocId), payload);
        showToast(`Updated task — ${title}`, 'success');
      } else {
        const newId = generateNextTaskId();
        await addDoc(tasksCol, {
          id: newId,
          ...payload,
          employeeReport: '',
          createdByUid: state.currentUser.uid,
          createdAt: Date.now(),
        });
        showToast(`Assigned #${newId} to ${payload.assignee}`, 'success');
      }
      closeTaskModal();
    } catch (err) {
      console.error('Save task error:', err);
      showToast('Failed to save task to Firestore.', 'error');
    } finally {
      el.saveTaskBtn.disabled = false;
    }
  }

  // Employee Progress Report Modal
  function openReportModal(task) {
    if (!task) return;
    el.reportTaskDocId.value = task.docId;
    el.reportModalEyebrow.textContent = isAdmin() ? `EMPLOYEE REPORT • ${task.assignee}` : 'MY PROGRESS REPORT';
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

  function closeReportModal() {
    el.reportModal.classList.add('hidden');
  }

  async function handleReportSubmit(e) {
    e.preventDefault();
    const docId = el.reportTaskDocId.value;
    if (!docId) return;

    const status = el.reportStatusSelect.value;
    const employeeReport = el.reportNotesInput.value.trim();

    el.saveReportBtn.disabled = true;
    try {
      await updateDoc(doc(db, 'tasks', docId), {
        status,
        employeeReport,
        reportUpdatedAt: Date.now(),
      });
      closeReportModal();
      showToast('Progress report saved to Firestore!', 'success');
    } catch (err) {
      console.error('Save report error:', err);
      showToast('Failed to submit progress report.', 'error');
    } finally {
      el.saveReportBtn.disabled = false;
    }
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

  function closeConfirmModal() {
    state.pendingDeleteId = null;
    el.confirmModal.classList.add('hidden');
  }

  async function executeDelete() {
    if (!state.pendingDeleteId || !isAdmin()) return;
    const docId = state.pendingDeleteId;
    closeConfirmModal();
    try {
      await deleteDoc(doc(db, 'tasks', docId));
      showToast('Task deleted from Firestore.', 'info');
    } catch (err) {
      console.error('Delete error:', err);
      showToast('Failed to delete task from Firestore.', 'error');
    }
  }

  async function updateTaskStatus(docId, nextStatus) {
    try {
      await updateDoc(doc(db, 'tasks', docId), { status: nextStatus });
      showToast(`Status updated to ${nextStatus}`, 'success');
    } catch (err) {
      console.error('Status update error:', err);
      showToast('Failed to update task status.', 'error');
      renderTable();
    }
  }

  function exportTasksJson() {
    const blob = new Blob([JSON.stringify(state.tasks, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-export-${getTodayIso()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported tasks JSON backup.', 'success');
  }

  async function resetDemoTasks() {
    if (!isAdmin()) {
      showToast('Only Admin/Manager accounts can reset tasks.', 'error');
      return;
    }
    const today = getTodayIso();
    try {
      const snap = await getDocs(tasksCol);
      const batch = writeBatch(db);
      snap.forEach((d) => batch.delete(d.ref));

      SAMPLE_TASK_TEMPLATES.forEach((tpl, i) => {
        const emp = state.employees.length > 0
          ? state.employees[i % state.employees.length]
          : { uid: state.currentUser.uid, name: state.userProfile.name };
        const ref = doc(tasksCol);
        batch.set(ref, {
          id: tpl.id,
          title: tpl.title,
          description: tpl.description,
          assignedToUid: emp.uid,
          assignee: emp.name,
          priority: tpl.priority,
          status: tpl.status,
          startDate: addDaysIso(today, -5),
          dueDate: addDaysIso(today, tpl.offsetDays),
          employeeReport: tpl.status === 'Completed' ? 'Completed and verified in staging.' : '',
          createdByUid: state.currentUser.uid,
          createdAt: Date.now(),
        });
      });

      await batch.commit();
      showToast('Restored 8 sample tasks across employees.', 'info');
    } catch (err) {
      console.error('Reset demo tasks error:', err);
      showToast('Failed to reset sample tasks.', 'error');
    }
  }

  function clearAllFilters() {
    state.searchQuery = '';
    state.employeeFilter = 'all';
    state.statusFilter = 'all';
    state.priorityFilter = 'all';
    state.currentPage = 1;
    if (el.globalSearchInput) el.globalSearchInput.value = '';
    if (el.tableSearchInput) el.tableSearchInput.value = '';
    if (el.employeeFilter) el.employeeFilter.value = 'all';
    el.statusFilter.value = 'all';
    el.priorityFilter.value = 'all';
    hideGlobalSearchDropdown();
    renderTable();
  }

  // ============================================================
  // EVENT BINDINGS
  // ============================================================
  function bindEvents() {
    // Auth Tabs & Forms
    el.authTabLogin.addEventListener('click', () => switchAuthTab('login'));
    el.authTabSignup.addEventListener('click', () => switchAuthTab('signup'));
    el.loginForm.addEventListener('submit', handleLoginSubmit);
    el.signupForm.addEventListener('submit', handleSignupSubmit);

    // Sidebar Nav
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
      if (window.innerWidth > 1024 && el.sidebar.classList.contains('open')) closeSidebarDrawer();
    });

    // Search (global + table)
    const handleSearchInput = (value, source) => {
      state.searchQuery = value;
      if (source !== 'global' && el.globalSearchInput) el.globalSearchInput.value = value;
      if (source !== 'table' && el.tableSearchInput) el.tableSearchInput.value = value;
      state.currentPage = 1;
      if (source === 'global') renderGlobalSearchDropdown();
      else hideGlobalSearchDropdown();
      if (state.activeNav === 'calendar' || state.activeNav === 'settings') return;
      renderTable();
    };

    ['input', 'keyup', 'search'].forEach((evt) => {
      el.globalSearchInput.addEventListener(evt, (e) => handleSearchInput(e.target.value, 'global'));
      el.tableSearchInput.addEventListener(evt, (e) => handleSearchInput(e.target.value, 'table'));
    });

    el.globalSearchInput.addEventListener('focus', () => {
      if (String(state.searchQuery || '').trim()) renderGlobalSearchDropdown();
    });

    el.globalSearchDropdown.addEventListener('click', (e) => {
      const item = e.target.closest('[data-search-doc]');
      if (!item) return;
      const task = state.tasks.find((t) => t.docId === item.dataset.searchDoc);
      hideGlobalSearchDropdown();
      if (task) openReportModal(task);
    });

    // Sprint Card Button
    el.sprintCardBtn.addEventListener('click', () => {
      navigateTo('dashboard');
      state.searchQuery = '';
      state.priorityFilter = 'all';
      state.statusFilter = 'In Progress';
      el.globalSearchInput.value = '';
      el.tableSearchInput.value = '';
      el.priorityFilter.value = 'all';
      el.statusFilter.value = 'In Progress';
      renderTable();
      el.tableTitle.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      showToast('Showing active In Progress tasks.', 'info');
    });

    // Filters
    el.employeeFilter.addEventListener('change', (e) => {
      state.employeeFilter = e.target.value;
      state.currentPage = 1;
      renderTable();
    });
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

    // KPI Click Quick-Filter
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

    // Sorting
    document.querySelectorAll('.task-table th.sortable').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.dataset.sort;
        if (state.sortKey === key) state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
        else { state.sortKey = key; state.sortDir = 'asc'; }
        renderTable();
      });
    });

    // Table actions (click & inline status change)
    el.taskTableBody.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target || target.tagName === 'SELECT') return;
      const action = target.dataset.action;
      const docId = target.dataset.docId;
      const task = state.tasks.find((t) => t.docId === docId);

      if (action === 'toggle-complete' && task) {
        updateTaskStatus(docId, target.checked ? 'Completed' : 'In Progress');
      } else if (action === 'edit' && task) {
        openTaskModal(task);
      } else if (action === 'open-report' && task) {
        openReportModal(task);
      } else if (action === 'delete') {
        openConfirmDelete(docId);
      }
    });

    el.taskTableBody.addEventListener('change', (e) => {
      if (e.target.dataset.action === 'inline-status') {
        updateTaskStatus(e.target.dataset.docId, e.target.value);
      }
    });

    // Pagination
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
        else if (act === 'sign-out') handleSignOut();
        return;
      }

      if (!e.target.closest('.popover-anchor')) closeAllPopovers();
      if (!e.target.closest('#globalSearchWrap')) hideGlobalSearchDropdown();
    });

    // Modals
    el.createTaskBtn.addEventListener('click', () => openTaskModal());
    el.calendarCreateBtn.addEventListener('click', () => openTaskModal());
    el.closeTaskModalBtn.addEventListener('click', closeTaskModal);
    el.cancelTaskBtn.addEventListener('click', closeTaskModal);
    el.taskForm.addEventListener('submit', handleTaskSubmit);
    el.taskModal.addEventListener('click', (e) => { if (e.target === el.taskModal) closeTaskModal(); });

    el.closeReportModalBtn.addEventListener('click', closeReportModal);
    el.cancelReportBtn.addEventListener('click', closeReportModal);
    el.reportForm.addEventListener('submit', handleReportSubmit);
    el.reportModal.addEventListener('click', (e) => { if (e.target === el.reportModal) closeReportModal(); });

    el.cancelConfirmBtn.addEventListener('click', closeConfirmModal);
    el.acceptConfirmBtn.addEventListener('click', executeDelete);
    el.confirmModal.addEventListener('click', (e) => { if (e.target === el.confirmModal) closeConfirmModal(); });

    el.helpBtn.addEventListener('click', () => {
      closeAllPopovers();
      el.helpModal.classList.remove('hidden');
      refreshIcons();
    });
    el.closeHelpModalBtn.addEventListener('click', () => el.helpModal.classList.add('hidden'));
    el.helpModal.addEventListener('click', (e) => { if (e.target === el.helpModal) el.helpModal.classList.add('hidden'); });

    // Calendar
    el.calPrevBtn.addEventListener('click', () => {
      state.calMonth -= 1;
      if (state.calMonth < 0) { state.calMonth = 11; state.calYear -= 1; }
      renderCalendar();
    });
    el.calNextBtn.addEventListener('click', () => {
      state.calMonth += 1;
      if (state.calMonth > 11) { state.calMonth = 0; state.calYear += 1; }
      renderCalendar();
    });
    el.calTodayBtn.addEventListener('click', () => {
      const now = new Date();
      state.calYear = now.getFullYear();
      state.calMonth = now.getMonth();
      renderCalendar();
    });
    el.calendarGrid.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-cal-doc]');
      if (chip) {
        const task = state.tasks.find((t) => t.docId === chip.dataset.calDoc);
        if (task) isAdmin() ? openTaskModal(task) : openReportModal(task);
        return;
      }
      const dayCell = e.target.closest('[data-cal-date]');
      if (dayCell && isAdmin()) openTaskModal(null, dayCell.dataset.calDate);
    });

    // Settings
    el.blurRange.addEventListener('input', (e) => {
      state.prefs.blur = parseInt(e.target.value, 10);
      applyAppearance(false);
    });
    el.overlayRange.addEventListener('input', (e) => {
      state.prefs.overlay = parseInt(e.target.value, 10);
      applyAppearance(false);
    });
    el.settingsBackBtn.addEventListener('click', () => navigateTo('dashboard'));
    el.settingsCloseBtn.addEventListener('click', () => navigateTo('dashboard'));
    el.resetAppearanceBtn.addEventListener('click', () => {
      state.prefs = { ...DEFAULT_PREFS };
      applyAppearance(false);
      showToast('Appearance reset to default glass settings.', 'info');
    });
    el.settingsExportBtn.addEventListener('click', exportTasksJson);
    el.settingsResetDataBtn.addEventListener('click', resetDemoTasks);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (!state.currentUser) return;
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const globalVisible = el.globalSearchInput && el.globalSearchInput.offsetParent !== null;
        const target = globalVisible ? el.globalSearchInput : el.tableSearchInput;
        if (target) { target.focus(); target.select(); }
        return;
      }

      if (e.key === 'Escape') {
        const hadOverlay =
          !el.taskModal.classList.contains('hidden') ||
          !el.reportModal.classList.contains('hidden') ||
          !el.confirmModal.classList.contains('hidden') ||
          !el.helpModal.classList.contains('hidden') ||
          el.sidebar.classList.contains('open') ||
          !el.themePopover.classList.contains('hidden') ||
          !el.notifPopover.classList.contains('hidden') ||
          !el.profilePopover.classList.contains('hidden');

        closeAllPopovers();
        hideGlobalSearchDropdown();
        closeTaskModal();
        closeReportModal();
        closeConfirmModal();
        el.helpModal.classList.add('hidden');
        closeSidebarDrawer();

        if (!hadOverlay && state.activeNav === 'settings') navigateTo('dashboard');
        return;
      }

      if (!typing && e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey && isAdmin()) {
        if (el.taskModal.classList.contains('hidden')) {
          e.preventDefault();
          openTaskModal();
        }
      }
    });
  }

  // Bootstrap Application
  function init() {
    cacheDom();
    loadPrefs();
    applyAppearance(false);

    if (/Mac|iPhone|iPad/.test(navigator.platform) && el.searchKbd) {
      el.searchKbd.textContent = '⌘ K';
    }
    el.liveDateText.textContent = formatDateDisplay(getTodayIso());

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
        state.employees = [];
        el.appShell.classList.add('hidden');
        el.authOverlay.classList.remove('hidden');
        switchAuthTab('login');
        refreshIcons();
      }
    });

    window.addEventListener('load', () => {
      refreshIcons();
      if (state.currentUser) updateCharts();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
