/* =============================================================
   LOGIN.JS
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  if (!form) return;

  const emailInput = document.getElementById('login-email');
  const passInput = document.getElementById('login-password');
  const toggleBtn = document.getElementById('toggle-login-pass');

  toggleBtn?.addEventListener('click', () => togglePasswordField(passInput, toggleBtn));

  emailInput.addEventListener('input', () => validateEmail(emailInput));
  passInput.addEventListener('input', () => validateRequired(passInput));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailOk = validateEmail(emailInput);
    const passOk = validateRequired(passInput);
    if (!emailOk || !passOk) {
      showToast('Please fix the errors before continuing', 'error');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const remember = document.getElementById('remember-me')?.checked;

    try {
      const res = await withLoading(submitBtn, () => API.login({
        email: emailInput.value.trim(),
        password: passInput.value,
        remember: !!remember,
      }));
      if (res.success) {
        showToast(`Welcome back, ${res.user.name.split(' ')[0]}!`, 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
      } else {
        showToast(res.message || 'Invalid credentials', 'error');
      }
    } catch (err) {
      showToast('Something went wrong. Please try again.', 'error');
    }
  });
});

function togglePasswordField(input, btn) {
  const isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  btn.textContent = isPass ? 'Hide' : 'Show';
}
window.togglePasswordField = togglePasswordField;

function validateEmail(input) {
  const errorEl = input.closest('.form-group').querySelector('.field-error');
  const value = input.value.trim();
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!value) return setFieldState(input, errorEl, false, 'Email is required');
  if (!re.test(value)) return setFieldState(input, errorEl, false, 'Enter a valid email address');
  return setFieldState(input, errorEl, true, '');
}

function validateRequired(input) {
  const errorEl = input.closest('.form-group').querySelector('.field-error');
  if (!input.value) return setFieldState(input, errorEl, false, 'This field is required');
  return setFieldState(input, errorEl, true, '');
}

function setFieldState(input, errorEl, valid, message) {
  input.classList.toggle('valid', valid);
  input.classList.toggle('invalid', !valid);
  if (errorEl) errorEl.textContent = valid ? '' : message;
  return valid;
}
window.validateEmail = validateEmail;
window.validateRequired = validateRequired;
window.setFieldState = setFieldState;
