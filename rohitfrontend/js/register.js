/* =============================================================
   REGISTER.JS
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('register-form');
  if (!form) return;

  const nameInput = document.getElementById('reg-name');
  const emailInput = document.getElementById('reg-email');
  const phoneInput = document.getElementById('reg-phone');
  const passInput = document.getElementById('reg-password');
  const confirmInput = document.getElementById('reg-confirm');
  const strengthWrap = document.getElementById('strength-wrap');
  const toggleBtns = document.querySelectorAll('.toggle-pass[data-target]');

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      togglePasswordField(target, btn);
    });
  });

  nameInput.addEventListener('input', () => validateName(nameInput));
  emailInput.addEventListener('input', () => validateEmail(emailInput));
  phoneInput.addEventListener('input', () => validatePhone(phoneInput));
  passInput.addEventListener('input', () => {
    validatePasswordStrength(passInput, strengthWrap);
    if (confirmInput.value) validateConfirm(passInput, confirmInput);
  });
  confirmInput.addEventListener('input', () => validateConfirm(passInput, confirmInput));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const checks = [
      validateName(nameInput),
      validateEmail(emailInput),
      validatePhone(phoneInput),
      validatePasswordStrength(passInput, strengthWrap, true),
      validateConfirm(passInput, confirmInput),
    ];
    if (checks.includes(false)) {
      showToast('Please fix the highlighted fields', 'error');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    try {
      const res = await withLoading(submitBtn, () => API.register({
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        password: passInput.value,
      }));
      if (res.success) {
        showToast('Account created! Redirecting to login…', 'success');
        setTimeout(() => { window.location.href = 'login.html'; }, 1100);
      } else {
        showToast(res.message || 'Registration failed', 'error');
      }
    } catch (err) {
      showToast('Something went wrong. Please try again.', 'error');
    }
  });
});

function validateName(input) {
  const errorEl = input.closest('.form-group').querySelector('.field-error');
  if (input.value.trim().length < 3) return setFieldState(input, errorEl, false, 'Enter your full name');
  return setFieldState(input, errorEl, true, '');
}

function validatePhone(input) {
  const errorEl = input.closest('.form-group').querySelector('.field-error');
  const re = /^[0-9+\-\s]{7,15}$/;
  if (!re.test(input.value.trim())) return setFieldState(input, errorEl, false, 'Enter a valid phone number');
  return setFieldState(input, errorEl, true, '');
}

function validatePasswordStrength(input, wrapEl, isSubmit = false) {
  const errorEl = input.closest('.form-group').querySelector('.field-error');
  const value = input.value;
  let score = 0;
  if (value.length >= 8) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'];
  wrapEl.className = 'strength-meter-wrap' + (score ? ` strength-${score}` : '');
  const label = wrapEl.querySelector('.strength-label');
  if (label) label.textContent = value ? labels[score] : '';

  if (!value) return setFieldState(input, errorEl, false, 'Password is required');
  if (score < 2) return setFieldState(input, errorEl, false, 'Use 8+ characters with a number and symbol');
  return setFieldState(input, errorEl, true, '');
}

function validateConfirm(passInput, confirmInput) {
  const errorEl = confirmInput.closest('.form-group').querySelector('.field-error');
  if (!confirmInput.value) return setFieldState(confirmInput, errorEl, false, 'Confirm your password');
  if (confirmInput.value !== passInput.value) return setFieldState(confirmInput, errorEl, false, 'Passwords do not match');
  return setFieldState(confirmInput, errorEl, true, '');
}
