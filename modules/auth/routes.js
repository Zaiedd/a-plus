const express = require('express');
const bcrypt = require('bcryptjs');

const router = express.Router();

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.get('/signin', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/signin', { title: 'Sign in', errors: {}, values: {} });
});

router.post('/signin', (req, res) => {
  const db = req.app.get('db');
  const { email = '', password = '' } = req.body;
  const errors = {};
  const values = { email: email.trim() };

  if (!email.trim()) errors.email = 'Email is required.';
  else if (!validEmail(email.trim())) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Password is required.';

  if (Object.keys(errors).length > 0) {
    return res.status(400).render('auth/signin', { title: 'Sign in', errors, values });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    errors.general = 'Invalid email or password.';
    return res.status(401).render('auth/signin', { title: 'Sign in', errors, values });
  }

  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  req.session.flash = { type: 'success', message: `Welcome back, ${user.name}!` };
  res.redirect('/dashboard');
});

router.get('/signup', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('auth/signup', { title: 'Sign up', errors: {}, values: {} });
});

router.post('/signup', (req, res) => {
  const db = req.app.get('db');
  const { name = '', email = '', password = '', confirmPassword = '' } = req.body;
  const errors = {};
  const values = { name: name.trim(), email: email.trim() };

  if (!name.trim()) errors.name = 'Name is required.';
  else if (name.trim().length < 2) errors.name = 'Name must be at least 2 characters.';

  if (!email.trim()) errors.email = 'Email is required.';
  else if (!validEmail(email.trim())) errors.email = 'Enter a valid email address.';

  if (!password) errors.password = 'Password is required.';
  else if (password.length < 6) errors.password = 'Password must be at least 6 characters.';

  if (!confirmPassword) errors.confirmPassword = 'Please confirm your password.';
  else if (password && confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';

  if (!errors.email) {
    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email.trim().toLowerCase());
    if (exists) errors.email = 'An account with this email already exists.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).render('auth/signup', { title: 'Sign up', errors, values });
  }

  const hash = bcrypt.hashSync(password, 10);
  const info = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name.trim(), email.trim().toLowerCase(), hash, 'user');

  req.session.user = { id: info.lastInsertRowid, name: name.trim(), email: email.trim().toLowerCase(), role: 'user' };
  req.session.flash = { type: 'success', message: 'Account created. Welcome to A+!' };
  res.redirect('/dashboard');
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

module.exports = router;
