/**
 * DevForm — Registration Form
 * Features: Real-time validation, password strength meter,
 *           show/hide password, localStorage persistence
 */

// ────────────────────────────────────────────
// DOM REFERENCES
// ────────────────────────────────────────────
const form         = document.getElementById('regForm');
const successBanner = document.getElementById('successBanner');
const storedCount  = document.getElementById('storedCount');
const storedPanel  = document.getElementById('storedPanel');
const storedList   = document.getElementById('storedList');
const viewStoredLink = document.getElementById('viewStoredLink');
const closeStored  = document.getElementById('closeStored');
const clearAll     = document.getElementById('clearAll');
const togglePw     = document.getElementById('togglePw');
const eyeIcon      = document.getElementById('eyeIcon');
const strengthWrap = document.getElementById('strengthWrap');
const strengthLabel = document.getElementById('strengthLabel');

const fields = {
  name:     document.getElementById('name'),
  email:    document.getElementById('email'),
  phone:    document.getElementById('phone'),
  password: document.getElementById('password'),
};

// ────────────────────────────────────────────
// VALIDATION RULES
// ────────────────────────────────────────────
const validators = {
  name(v) {
    if (!v) return 'Full name is required.';
    if (!/^[A-Za-z\s'-]+$/.test(v)) return 'Name can only contain letters.';
    if (v.trim().length < 3) return 'Name must be at least 3 characters.';
    return '';
  },
  email(v) {
    if (!v) return 'Email address is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address.';
    return '';
  },
  phone(v) {
    if (!v) return 'Phone number is required.';
    if (!/^\d{10}$/.test(v)) return 'Phone must be exactly 10 digits.';
    return '';
  },
  password(v) {
    if (!v) return 'Password is required.';
    if (v.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Z]/.test(v)) return 'Add at least one uppercase letter.';
    if (!/[a-z]/.test(v)) return 'Add at least one lowercase letter.';
    if (!/[0-9]/.test(v)) return 'Add at least one number.';
    if (!/[^A-Za-z0-9]/.test(v)) return 'Add at least one special character (!@#$…).';
    return '';
  },
};

// ────────────────────────────────────────────
// SHOW/HIDE FIELD STATE
// ────────────────────────────────────────────
function setFieldState(fieldName, state, message = '') {
  const group = document.getElementById(`group-${fieldName}`);
  const errEl = document.getElementById(`err-${fieldName}`);

  group.classList.remove('valid', 'invalid');
  if (state === 'valid') group.classList.add('valid');
  if (state === 'invalid') group.classList.add('invalid');

  errEl.textContent = message;
}

// ────────────────────────────────────────────
// VALIDATE A SINGLE FIELD (returns true = valid)
// ────────────────────────────────────────────
function validateField(fieldName) {
  const value = fields[fieldName].value.trim();
  const error = validators[fieldName](value);
  if (error) {
    setFieldState(fieldName, 'invalid', error);
    return false;
  }
  setFieldState(fieldName, 'valid');
  return true;
}

// ────────────────────────────────────────────
// PASSWORD STRENGTH
// ────────────────────────────────────────────
const rules = {
  len:     v => v.length >= 8,
  upper:   v => /[A-Z]/.test(v),
  lower:   v => /[a-z]/.test(v),
  num:     v => /[0-9]/.test(v),
  special: v => /[^A-Za-z0-9]/.test(v),
};

function updatePasswordStrength(value) {
  if (!value) {
    strengthWrap.className = 'strength-wrap';
    strengthLabel.textContent = '';
    Object.keys(rules).forEach(k => {
      document.getElementById(`rule-${k}`).classList.remove('pass');
    });
    return;
  }

  strengthWrap.classList.add('show');

  let passed = 0;
  Object.entries(rules).forEach(([key, fn]) => {
    const el = document.getElementById(`rule-${key}`);
    if (fn(value)) { el.classList.add('pass'); passed++; }
    else           { el.classList.remove('pass'); }
  });

  strengthWrap.classList.remove('weak', 'medium', 'strong');
  if (passed <= 2) {
    strengthWrap.classList.add('weak');
    strengthLabel.textContent = 'Weak';
  } else if (passed <= 4) {
    strengthWrap.classList.add('medium');
    strengthLabel.textContent = 'Medium';
  } else {
    strengthWrap.classList.add('strong');
    strengthLabel.textContent = 'Strong';
  }
}

// ────────────────────────────────────────────
// REAL-TIME LISTENERS
// ────────────────────────────────────────────
['name', 'email', 'phone'].forEach(name => {
  fields[name].addEventListener('input',  () => validateField(name));
  fields[name].addEventListener('blur',   () => validateField(name));
});

fields.password.addEventListener('input', () => {
  updatePasswordStrength(fields.password.value);
  if (fields.password.value) validateField('password');
});
fields.password.addEventListener('blur', () => validateField('password'));

// Phone: allow only digits
fields.phone.addEventListener('keypress', e => {
  if (!/\d/.test(e.key)) e.preventDefault();
});

// ────────────────────────────────────────────
// SHOW / HIDE PASSWORD
// ────────────────────────────────────────────
togglePw.addEventListener('click', () => {
  const isHidden = fields.password.type === 'password';
  fields.password.type = isHidden ? 'text' : 'password';
  eyeIcon.textContent  = isHidden ? '🙈' : '👁';
});

// ────────────────────────────────────────────
// FORM SUBMISSION
// ────────────────────────────────────────────
form.addEventListener('submit', e => {
  e.preventDefault();

  // Validate all fields
  const allValid = ['name', 'email', 'phone', 'password']
    .map(f => validateField(f))
    .every(Boolean);

  if (!allValid) {
    // Shake the form panel subtly
    const panel = document.querySelector('.form-panel');
    panel.style.animation = 'none';
    panel.offsetHeight; // reflow
    panel.style.animation = '';
    return;
  }

  // Build submission object
  const submission = {
    name:      fields.name.value.trim(),
    email:     fields.email.value.trim(),
    phone:     fields.phone.value.trim(),
    timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
  };

  // Save to localStorage
  const stored = getSubmissions();
  stored.push(submission);
  localStorage.setItem('devform_submissions', JSON.stringify(stored));

  // Show success
  successBanner.classList.add('show');
  setTimeout(() => successBanner.classList.remove('show'), 4000);

  // Reset form
  form.reset();
  ['name', 'email', 'phone', 'password'].forEach(f => setFieldState(f, '', ''));
  updatePasswordStrength('');
  strengthWrap.classList.remove('show');
  fields.password.type = 'password';
  eyeIcon.textContent = '👁';

  updateCount();
  if (storedPanel.style.display !== 'none') renderStoredList();
});

// ────────────────────────────────────────────
// LOCAL STORAGE HELPERS
// ────────────────────────────────────────────
function getSubmissions() {
  try {
    return JSON.parse(localStorage.getItem('devform_submissions')) || [];
  } catch {
    return [];
  }
}

function updateCount() {
  storedCount.textContent = getSubmissions().length;
}

function renderStoredList() {
  const data = getSubmissions();
  if (data.length === 0) {
    storedList.innerHTML = '<p class="stored-empty">No registrations yet.</p>';
    return;
  }
  storedList.innerHTML = [...data].reverse().map((s, i) => `
    <div class="stored-card" style="animation-delay:${i * 0.05}s">
      <span class="sc-name">${escapeHtml(s.name)}</span>
      <span class="sc-email">✉ ${escapeHtml(s.email)}</span>
      <span class="sc-phone">📱 ${escapeHtml(s.phone)}</span>
      <span class="sc-time">⏱ ${escapeHtml(s.timestamp)}</span>
    </div>
  `).join('');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ────────────────────────────────────────────
// STORED PANEL CONTROLS
// ────────────────────────────────────────────
viewStoredLink.addEventListener('click', () => {
  const isVisible = storedPanel.style.display !== 'none';
  storedPanel.style.display = isVisible ? 'none' : 'block';
  if (!isVisible) renderStoredList();
});

closeStored.addEventListener('click', () => {
  storedPanel.style.display = 'none';
});

clearAll.addEventListener('click', () => {
  if (confirm('Clear all stored registrations?')) {
    localStorage.removeItem('devform_submissions');
    updateCount();
    renderStoredList();
  }
});

// ────────────────────────────────────────────
// INIT
// ────────────────────────────────────────────
updateCount();
