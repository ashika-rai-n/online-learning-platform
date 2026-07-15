/* =============================================================
   DASHBOARD.JS — powers dashboard.html, and the small bits of
   interactivity on profile.html / notifications.html / settings.html
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('dash-root')) loadDashboard();
  renderCalendar();
  initProfileTabs();
  initNotifFilters();
  initSettingsToggles();
  initCurriculumAccordion();
});

/* ---------------- Dashboard data ---------------- */
async function loadDashboard() {
  const continueList = document.getElementById('continue-learning-list');
  const notifList = document.getElementById('dash-notif-list');
  const liveList = document.getElementById('dash-live-list');

  [continueList, notifList, liveList].forEach(el => {
    if (el) el.innerHTML = `<div class="skeleton" style="height:64px;margin-bottom:12px;"></div>`.repeat(2);
  });

  try {
    const { stats, continueLearning, notifications, liveClasses } = await API.getDashboardData();

    animateStat('stat-enrolled', stats.enrolled);
    animateStat('stat-completed', stats.completed);
    animateStat('stat-hours', stats.hours);
    animateStat('stat-certificates', stats.certificates);

    if (continueList) {
      continueList.innerHTML = continueLearning.map(c => `
        <div class="continue-item">
          <div class="continue-thumb">${c.title[0]}</div>
          <div class="continue-info">
            <h4>${c.title}</h4>
            <div class="mini-bar"><i style="width:${c.progress}%"></i></div>
            <div class="meta-row"><span>${c.instructor}</span><span>${c.progress}% complete</span><span>${c.lessonsLeft} lessons left</span></div>
          </div>
          <a href="course-details.html" class="btn btn-secondary btn-sm">Resume</a>
        </div>
      `).join('');
    }

    if (notifList) {
      notifList.innerHTML = notifications.map(n => `
        <div class="notif-item">
          <div class="ic">${n.icon}</div>
          <div>
            <h5>${n.title}</h5>
            <p>${n.text}</p>
            <time>${n.time}</time>
          </div>
        </div>
      `).join('');
    }

    if (liveList) {
      liveList.innerHTML = liveClasses.map(l => `
        <div class="live-class-item">
          <div class="live-class-time"><div class="t">${l.time}</div><div class="d">${l.day}</div></div>
          <div>
            <h5>${l.title}</h5>
            <p>with ${l.instructor}</p>
          </div>
        </div>
      `).join('');
    }
  } catch (err) {
    showToast('Could not load dashboard data', 'error');
  }
}

function animateStat(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 30));
  const timer = setInterval(() => {
    current += step;
    if (current >= target) { current = target; clearInterval(timer); }
    el.textContent = current;
  }, 25);
}

/* ---------------- Calendar widget ---------------- */
function renderCalendar() {
  const grid = document.getElementById('calendar-grid');
  if (!grid) return;
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = now.getDate();
  const eventDays = [3, 9, 14, 21, 27].filter(d => d <= daysInMonth);

  const monthLabel = document.getElementById('calendar-month-label');
  if (monthLabel) {
    monthLabel.textContent = now.toLocaleString('default', { month: 'long', year: 'numeric' });
  }

  let html = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => `<div class="dow">${d}</div>`).join('');
  for (let i = 0; i < firstDay; i++) html += `<div class="day muted"></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const classes = ['day'];
    if (d === today) classes.push('today');
    if (eventDays.includes(d)) classes.push('has-event');
    html += `<div class="${classes.join(' ')}">${d}</div>`;
  }
  grid.innerHTML = html;
}

/* ---------------- Profile page tabs ---------------- */
function initProfileTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  if (!tabs.length) return;
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab)?.classList.add('active');
    });
  });
}

/* ---------------- Notifications filter chips ---------------- */
function initNotifFilters() {
  const chips = document.querySelectorAll('.filter-chip');
  if (!chips.length) return;
  const items = document.querySelectorAll('.notif-full-item');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.dataset.filter;
      items.forEach(item => {
        item.style.display = (filter === 'all' || item.dataset.type === filter) ? 'flex' : 'none';
      });
    });
  });
}

/* ---------------- Settings toggles ---------------- */
function initSettingsToggles() {
  document.querySelectorAll('.settings-row .toggle-switch input').forEach(input => {
    if (input.hasAttribute('data-dark-toggle')) return; // handled by main.js
    input.addEventListener('change', () => {
      showToast(`${input.dataset.label || 'Preference'} ${input.checked ? 'enabled' : 'disabled'}`, 'success', 1800);
    });
  });

  document.getElementById('language-select')?.addEventListener('change', (e) => {
    showToast(`Language set to ${e.target.selectedOptions[0].text}`, 'success', 1800);
  });
}

/* ---------------- Course curriculum accordion (course-details page) ---------------- */
function initCurriculumAccordion() {
  document.querySelectorAll('.curriculum-header').forEach(header => {
    header.addEventListener('click', () => {
      const body = header.nextElementSibling;
      body.classList.toggle('open');
    });
  });
}
