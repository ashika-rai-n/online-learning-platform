/* =============================================================
   COURSES.JS — course rendering, search, filter, sort
   Used by courses.html (full grid) and index.html (preview)
   ============================================================= */

let ALL_COURSES = [];

document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('courses-grid');
  const previewGrid = document.getElementById('preview-courses-grid');
  if (!grid && !previewGrid) return;

  if (grid) grid.innerHTML = skeletonCards(8);
  if (previewGrid) previewGrid.innerHTML = skeletonCards(4);

  try {
    const { courses } = await API.getCourses();
    ALL_COURSES = courses;

    if (previewGrid) {
      renderCourses(previewGrid, courses.slice(0, 4));
    }
    if (grid) {
      renderCourses(grid, courses);
      initCourseControls();
    }
  } catch (err) {
    showToast('Could not load courses', 'error');
  }
});

function skeletonCards(n) {
  return `<div class="skeleton" style="height:280px;"></div>`.repeat(n);
}

function renderCourses(container, courses) {
  if (!courses.length) {
    container.innerHTML = `<p style="grid-column:1/-1;color:var(--text-muted);text-align:center;padding:40px 0;">No courses match your filters. Try adjusting search or filters.</p>`;
    return;
  }
  container.innerHTML = courses.map(c => `
    <div class="course-card">
      <div class="course-thumb">
        <span class="level-tag">${c.level}</span>
        <span class="fav" title="Save">♡</span>
        ${c.title.split(' ').map(w => w[0]).slice(0, 2).join('')}
      </div>
      <div class="course-body">
        <span class="course-cat">${c.category}</span>
        <h3>${c.title}</h3>
        <div class="course-instructor"><span class="av">${initials(c.instructor)}</span> ${c.instructor}</div>
        <div class="course-meta">
          <span class="rating-stars">★ ${c.rating}</span>
          <span>⏱ ${c.duration}</span>
          <span>📚 ${c.lessons} lessons</span>
        </div>
        ${c.progress > 0 ? `
          <div class="course-progress-row">
            <div class="mini-bar"><i style="width:${c.progress}%"></i></div>
            <span>${c.progress}%</span>
          </div>` : ''}
        <div class="course-footer">
          <span class="course-price">₹${c.price}<small>₹${c.oldPrice}</small></span>
          <a href="course-details.html?id=${c.id}" class="btn btn-primary btn-sm">${c.progress > 0 ? 'Continue' : 'Enroll'}</a>
        </div>
      </div>
    </div>
  `).join('');
}

function initials(name) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
}

function initCourseControls() {
  const searchInput = document.getElementById('course-search');
  const categorySelect = document.getElementById('filter-category');
  const difficultySelect = document.getElementById('filter-difficulty');
  const sortSelect = document.getElementById('sort-courses');
  const resultsCount = document.getElementById('results-count');
  const grid = document.getElementById('courses-grid');

  function applyFilters() {
    let list = [...ALL_COURSES];
    const q = searchInput?.value.trim().toLowerCase();
    if (q) list = list.filter(c => c.title.toLowerCase().includes(q) || c.instructor.toLowerCase().includes(q));

    const cat = categorySelect?.value;
    if (cat && cat !== 'all') list = list.filter(c => c.category === cat);

    const diff = difficultySelect?.value;
    if (diff && diff !== 'all') list = list.filter(c => c.level === diff);

    const sort = sortSelect?.value;
    if (sort === 'price-low') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-high') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    else if (sort === 'popular') list.sort((a, b) => parseFloat(b.students) - parseFloat(a.students));

    renderCourses(grid, list);
    if (resultsCount) resultsCount.textContent = `${list.length} course${list.length !== 1 ? 's' : ''} found`;
  }

  searchInput?.addEventListener('input', debounce(applyFilters, 250));
  categorySelect?.addEventListener('change', applyFilters);
  difficultySelect?.addEventListener('change', applyFilters);
  sortSelect?.addEventListener('change', applyFilters);
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
