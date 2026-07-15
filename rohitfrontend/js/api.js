/* =============================================================
   API.JS — central API layer
   Every function below calls a REST endpoint with fetch().
   Point BASE_URL at your Node.js/Express server. Until then,
   each call falls back to local dummy JSON so the UI works
   fully offline / stand-alone.
   ============================================================= */

const API = (() => {
  const BASE_URL = 'http://localhost:5000/api'; // <-- change to your Express server
  const TIMEOUT = 6000;

  async function request(path, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT);
    try {
      const res = await fetch(`${BASE_URL}${path}`, {
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        signal: controller.signal,
        ...options,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      throw err;
    }
  }

  /* ---------------- Auth ---------------- */
  async function login(payload) {
    try {
      return await request('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
    } catch (e) {
      // Backend not connected yet — simulate success with dummy data.
      await wait(700);
      return { success: true, token: 'demo-token', user: DUMMY.user };
    }
  }

  async function register(payload) {
    try {
      return await request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    } catch (e) {
      await wait(800);
      return { success: true, message: 'Account created', user: { ...DUMMY.user, ...payload } };
    }
  }

  /* ---------------- Courses ---------------- */
  async function getCourses(params = {}) {
    try {
      const qs = new URLSearchParams(params).toString();
      return await request(`/courses?${qs}`);
    } catch (e) {
      await wait(500);
      return { success: true, courses: DUMMY.courses };
    }
  }

  async function getCourseById(id) {
    try {
      return await request(`/courses/${id}`);
    } catch (e) {
      await wait(400);
      return { success: true, course: DUMMY.courses.find(c => c.id === Number(id)) || DUMMY.courses[0] };
    }
  }

  /* ---------------- Dashboard ---------------- */
  async function getDashboardData() {
    try {
      return await request('/dashboard');
    } catch (e) {
      await wait(500);
      return { success: true, ...DUMMY.dashboard };
    }
  }

  /* ---------------- Profile ---------------- */
  async function getUserProfile() {
    try {
      return await request('/user/profile');
    } catch (e) {
      await wait(400);
      return { success: true, user: DUMMY.user };
    }
  }

  async function updateProfile(payload) {
    try {
      return await request('/user/profile', { method: 'PUT', body: JSON.stringify(payload) });
    } catch (e) {
      await wait(600);
      return { success: true, message: 'Profile updated', user: { ...DUMMY.user, ...payload } };
    }
  }

  /* ---------------- Notifications ---------------- */
  async function getNotifications() {
    try {
      return await request('/notifications');
    } catch (e) {
      await wait(400);
      return { success: true, notifications: DUMMY.notifications };
    }
  }

  function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  return {
    login, register,
    getCourses, getCourseById,
    getDashboardData,
    getUserProfile, updateProfile,
    getNotifications,
  };
})();

/* =============================================================
   DUMMY DATA — used until the Express/MongoDB backend is live
   ============================================================= */
const DUMMY = {
  user: {
    id: 1,
    name: 'Aditi Sharma',
    email: 'aditi.sharma@example.com',
    phone: '+91 98765 43210',
    role: 'Student',
    initials: 'AS',
    joined: 'March 2024',
    coursesEnrolled: 12,
    coursesCompleted: 7,
    certificates: 5,
    hoursLearned: 148,
  },
  courses: [
    { id: 1, title: 'Complete Web Development Bootcamp', instructor: 'Rahul Verma', category: 'Development', level: 'Beginner', rating: 4.8, duration: '42h', lessons: 186, price: 2499, oldPrice: 4999, progress: 68, students: '12.4k' },
    { id: 2, title: 'UI/UX Design Masterclass', instructor: 'Sara Khan', category: 'Design', level: 'Intermediate', rating: 4.9, duration: '28h', lessons: 124, price: 1999, oldPrice: 3499, progress: 30, students: '8.1k' },
    { id: 3, title: 'Python for Data Science', instructor: 'Amit Roy', category: 'Data Science', level: 'Beginner', rating: 4.7, duration: '35h', lessons: 160, price: 2199, oldPrice: 3999, progress: 0, students: '15.2k' },
    { id: 4, title: 'Digital Marketing Fundamentals', instructor: 'Neha Gupta', category: 'Marketing', level: 'Beginner', rating: 4.6, duration: '20h', lessons: 92, price: 1499, oldPrice: 2499, progress: 0, students: '6.7k' },
    { id: 5, title: 'Advanced React & Redux', instructor: 'Rahul Verma', category: 'Development', level: 'Advanced', rating: 4.9, duration: '31h', lessons: 140, price: 2799, oldPrice: 4499, progress: 12, students: '9.3k' },
    { id: 6, title: 'Mobile App Design with Figma', instructor: 'Sara Khan', category: 'Design', level: 'Intermediate', rating: 4.8, duration: '18h', lessons: 76, price: 1799, oldPrice: 2999, progress: 0, students: '5.4k' },
    { id: 7, title: 'Machine Learning A-Z', instructor: 'Amit Roy', category: 'Data Science', level: 'Advanced', rating: 4.9, duration: '48h', lessons: 210, price: 3199, oldPrice: 5999, progress: 0, students: '18.9k' },
    { id: 8, title: 'Social Media Growth Strategy', instructor: 'Neha Gupta', category: 'Marketing', level: 'Intermediate', rating: 4.5, duration: '15h', lessons: 64, price: 1299, oldPrice: 2199, progress: 0, students: '4.2k' },
  ],
  dashboard: {
    stats: { enrolled: 12, completed: 7, hours: 148, certificates: 5 },
    continueLearning: [
      { id: 1, title: 'Complete Web Development Bootcamp', instructor: 'Rahul Verma', progress: 68, lessonsLeft: 12 },
      { id: 2, title: 'UI/UX Design Masterclass', instructor: 'Sara Khan', progress: 30, lessonsLeft: 22 },
      { id: 5, title: 'Advanced React & Redux', instructor: 'Rahul Verma', progress: 12, lessonsLeft: 31 },
    ],
    notifications: [
      { icon: '📝', title: 'Assignment due tomorrow', text: 'JavaScript DOM Manipulation — Module 6', time: '2h ago' },
      { icon: '🎥', title: 'Live class starting soon', text: 'UI/UX Design Masterclass with Sara Khan', time: '4h ago' },
      { icon: '🏆', title: 'New certificate earned', text: 'You completed Python Basics', time: '1d ago' },
    ],
    liveClasses: [
      { time: '10:00', day: 'AM', title: 'React Hooks Deep Dive', instructor: 'Rahul Verma' },
      { time: '02:30', day: 'PM', title: 'Design Systems Workshop', instructor: 'Sara Khan' },
    ],
  },
  notifications: [
    { icon: '📝', title: 'Assignment due tomorrow', text: 'Submit your JavaScript DOM Manipulation project before 11:59 PM.', time: '2 hours ago', unread: true, type: 'assignment' },
    { icon: '🎥', title: 'Live class starting in 30 minutes', text: 'UI/UX Design Masterclass — join the Zoom room from your dashboard.', time: '4 hours ago', unread: true, type: 'live' },
    { icon: '📚', title: 'Course updated', text: 'Two new lessons were added to Advanced React & Redux.', time: '6 hours ago', unread: false, type: 'course' },
    { icon: '💬', title: 'New message from Rahul Verma', text: '"Great work on your last assignment, keep it up!"', time: '1 day ago', unread: false, type: 'message' },
    { icon: '🏆', title: 'Certificate ready', text: 'Your certificate for Python Basics is ready to download.', time: '2 days ago', unread: false, type: 'course' },
  ],
};
