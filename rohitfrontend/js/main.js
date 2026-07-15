/* =============================================================
   MAIN.JS — shared behaviour across every page
   Nav toggle · dark mode · toasts · modals · reveal-on-scroll ·
   sidebar toggle · smooth scroll · loading spinner helper
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initDarkMode();
  initSidebarToggle();
  initSmoothScroll();
  initRevealOnScroll();
  initModals();
  initNotifBell();
});

/* ---------------- Toast notifications ---------------- */
function showToast(message, type = 'info', duration = 3500) {
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  const icons = { success: '✅', error: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || icons.info}</span><span>${message}</span>`;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}
window.showToast = showToast;

/* ---------------- Navbar (mobile hamburger) ---------------- */
function initNavbar() {
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (!hamburger || !navLinks) return;
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  }));
}

/* ---------------- Sidebar toggle (dashboard app shell) ---------------- */
function initSidebarToggle() {
  const toggle = document.querySelector('.mobile-sidebar-toggle');
  const sidebar = document.querySelector('.sidebar');
  if (!toggle || !sidebar) return;

  let overlay = document.querySelector('.sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
  }
  const close = () => { sidebar.classList.remove('open'); overlay.classList.remove('open'); };
  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('open');
  });
  overlay.addEventListener('click', close);
  sidebar.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
}

/* ---------------- Dark mode ---------------- */
function initDarkMode() {
  const saved = window.__darkModeState || 'light';
  if (saved === 'dark') document.body.classList.add('dark-mode');

  document.querySelectorAll('[data-dark-toggle]').forEach(el => {
    if (el.type === 'checkbox') el.checked = document.body.classList.contains('dark-mode');
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'click', () => {
      document.body.classList.toggle('dark-mode');
      window.__darkModeState = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
      if (el.type !== 'checkbox') {
        document.querySelectorAll('[data-dark-toggle]').forEach(other => {
          if (other.type === 'checkbox') other.checked = document.body.classList.contains('dark-mode');
        });
      }
      showToast(document.body.classList.contains('dark-mode') ? 'Dark mode on' : 'Dark mode off', 'info', 1800);
    });
  });
}

/* ---------------- Smooth scroll for in-page anchors ---------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

/* ---------------- Reveal on scroll ---------------- */
function initRevealOnScroll() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  items.forEach(item => io.observe(item));
}

/* ---------------- Modal dialogs ---------------- */
function initModals() {
  document.querySelectorAll('[data-modal-open]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (btn.tagName === 'A') e.preventDefault();
      openModal(btn.getAttribute('data-modal-open'));
    });
  });
  document.querySelectorAll('[data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.closest('.modal-overlay').id));
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(overlay.id); });
  });
}
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}
window.openModal = openModal;
window.closeModal = closeModal;

/* ---------------- Notification bell dropdown (simple toast preview) ---------------- */
function initNotifBell() {
  const bell = document.querySelector('[data-notif-bell]');
  if (!bell) return;
  bell.addEventListener('click', () => {
    window.location.href = 'notifications.html';
  });
}

/* ---------------- Loading spinner helper ---------------- */
function withLoading(button, asyncFn) {
  const original = button.innerHTML;
  button.disabled = true;
  button.innerHTML = '<span class="spinner"></span>';
  return asyncFn().finally(() => {
    button.disabled = false;
    button.innerHTML = original;
  });
}
window.withLoading = withLoading;

/* ---------------- Logout (used on every logout link) ---------------- */
document.addEventListener('click', (e) => {
  const logoutEl = e.target.closest('[data-logout]');
  if (!logoutEl) return;
  e.preventDefault();
  showToast('Logged out successfully', 'success', 1800);
  setTimeout(() => { window.location.href = 'login.html'; }, 700);
});
