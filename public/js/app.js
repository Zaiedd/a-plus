// A+ Phase 2 shared client-side JS
// - Mobile nav toggle
// - DOM demos: filter, counter, show/hide
// - Client-side form validation (sign in, sign up, lecture form)

// Mobile nav
(function () {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
})();

// Utility helpers
function showError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  const input = el.previousElementSibling;
  if (input && (input.tagName === 'INPUT' || input.tagName === 'TEXTAREA' || input.tagName === 'SELECT')) {
    if (msg) input.classList.add('input-error'); else input.classList.remove('input-error');
  }
}
function clearError(id) { showError(id, ''); }
function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

// Demo 1: Filter list (DOM + events)
const filterInput = document.getElementById('subjectFilter');
if (filterInput) {
  filterInput.addEventListener('input', function (e) {
    const q = e.target.value.toLowerCase().trim();
    const items = document.querySelectorAll('.filter-item');
    let visible = 0;
    items.forEach(function (li) {
      const match = li.textContent.toLowerCase().includes(q);
      li.style.display = match ? '' : 'none';
      if (match) visible++;
    });
    const empty = document.getElementById('filterEmpty');
    if (empty) empty.style.display = visible === 0 ? 'block' : 'none';
  });
}

// Demo 2: Counter (DOM + events)
let counter = 0;
const counterValue = document.getElementById('counterValue');
const incBtn = document.getElementById('incBtn');
const decBtn = document.getElementById('decBtn');
const resetBtn = document.getElementById('resetBtn');
function renderCounter() { if (counterValue) counterValue.textContent = String(counter); }
if (incBtn) incBtn.addEventListener('click', function () { counter++; renderCounter(); });
if (decBtn) decBtn.addEventListener('click', function () { if (counter > 0) counter--; renderCounter(); });
if (resetBtn) resetBtn.addEventListener('click', function () { counter = 0; renderCounter(); });

// Demo 3: Show/Hide (DOM + events)
const toggleNotesBtn = document.getElementById('toggleNotesBtn');
const notesPanel = document.getElementById('notesPanel');
if (toggleNotesBtn && notesPanel) {
  toggleNotesBtn.addEventListener('click', function () {
    const hidden = notesPanel.classList.toggle('hidden');
    toggleNotesBtn.textContent = hidden ? 'Show study tip' : 'Hide study tip';
    toggleNotesBtn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
  });
}

// Lecture content read more / show less
const toggleContentBtn = document.getElementById('toggleContentBtn');
const lectureContent = document.getElementById('lectureContent');
if (toggleContentBtn && lectureContent) {
  toggleContentBtn.addEventListener('click', function () {
    const collapsed = lectureContent.classList.toggle('collapsed');
    toggleContentBtn.textContent = collapsed ? 'Read more' : 'Show less';
    toggleContentBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  });
}

// Sign up validation
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  signupForm.addEventListener('submit', function (e) {
    let ok = true;
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const password = document.getElementById('password');
    const confirm = document.getElementById('confirmPassword');

    clearError('nameError'); clearError('emailError'); clearError('passwordError'); clearError('confirmPasswordError');

    if (!name.value.trim()) { showError('nameError', 'Name is required.'); ok = false; }
    else if (name.value.trim().length < 2) { showError('nameError', 'Name must be at least 2 characters.'); ok = false; }

    if (!email.value.trim()) { showError('emailError', 'Email is required.'); ok = false; }
    else if (!isEmail(email.value.trim())) { showError('emailError', 'Enter a valid email address (like you@example.com).'); ok = false; }

    if (!password.value) { showError('passwordError', 'Password is required.'); ok = false; }
    else if (password.value.length < 6) { showError('passwordError', 'Password must be at least 6 characters.'); ok = false; }

    if (!confirm.value) { showError('confirmPasswordError', 'Please confirm your password.'); ok = false; }
    else if (password.value && confirm.value !== password.value) { showError('confirmPasswordError', 'Passwords do not match.'); ok = false; }

    if (!ok) e.preventDefault();
  });
}

// Sign in validation
const signinForm = document.getElementById('signinForm');
if (signinForm) {
  signinForm.addEventListener('submit', function (e) {
    let ok = true;
    const email = document.getElementById('email');
    const password = document.getElementById('password');
    clearError('emailError'); clearError('passwordError');

    if (!email.value.trim()) { showError('emailError', 'Email is required.'); ok = false; }
    else if (!isEmail(email.value.trim())) { showError('emailError', 'Enter a valid email address.'); ok = false; }

    if (!password.value) { showError('passwordError', 'Password is required.'); ok = false; }

    if (!ok) e.preventDefault();
  });
}

// Lecture create/edit validation (title required, content min length, quiz count range 1-20)
const lectureForm = document.getElementById('lectureForm');
if (lectureForm) {
  lectureForm.addEventListener('submit', function (e) {
    let ok = true;
    const title = document.getElementById('title');
    const content = document.getElementById('content');
    const quizCount = document.getElementById('quizCount');
    clearError('titleError'); clearError('contentError'); clearError('quizCountError');

    if (!title.value.trim()) { showError('titleError', 'Lecture title is required.'); ok = false; }
    else if (title.value.trim().length < 3) { showError('titleError', 'Title must be at least 3 characters.'); ok = false; }

    const fileInput = document.getElementById('materialFile');
    const hasFile = fileInput && fileInput.files && fileInput.files.length > 0;
    const contentText = content.value.trim();
    if (!hasFile && !contentText) { showError('contentError', 'Upload a file or paste lecture text.'); ok = false; }
    else if (contentText && contentText.length < 20) { showError('contentError', 'Lecture text must be at least 20 characters.'); ok = false; }

    if (quizCount) {
      const n = Number(quizCount.value);
      if (!quizCount.value || Number.isNaN(n) || n < 1 || n > 20) {
        showError('quizCountError', 'Enter a number between 1 and 20.');
        ok = false;
      }
    }

    if (!ok) e.preventDefault();
  });
}

// Subject form validation
const subjectForm = document.getElementById('subjectForm');
if (subjectForm) {
  subjectForm.addEventListener('submit', function (e) {
    let ok = true;
    const name = document.getElementById('subjectName');
    clearError('subjectNameError');
    if (!name.value.trim()) { showError('subjectNameError', 'Subject name is required.'); ok = false; }
    else if (name.value.trim().length < 2) { showError('subjectNameError', 'Subject name must be at least 2 characters.'); ok = false; }
    if (!ok) e.preventDefault();
  });
}
