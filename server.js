const path = require('path');
const fs = require('fs');

function loadEnvFile(file) {
  try {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      if (!line || /^\s*#/.test(line)) continue;
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m || process.env[m[1]] !== undefined) continue;
      let v = m[2];
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      process.env[m[1]] = v;
    }
  } catch (_) { /* no .env file is fine */ }
}
loadEnvFile(path.join(__dirname, '.env'));

const express = require('express');
const session = require('express-session');
const { db, init } = require('./db/database');

init();

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'aplus-dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 24 * 7 }
}));

// expose user + flash to all views
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});

function requireAuth(req, res, next) {
  if (!req.session.user) {
    req.session.flash = { type: 'error', message: 'Please sign in first.' };
    return res.redirect('/signin');
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) {
    req.session.flash = { type: 'error', message: 'Please sign in first.' };
    return res.redirect('/signin');
  }
  if (req.session.user.role !== 'admin') {
    return res.status(403).render('403', { title: 'Forbidden' });
  }
  next();
}

app.locals.requireAuth = requireAuth;
app.locals.requireAdmin = requireAdmin;

// make helpers available to routes
app.set('db', db);
app.set('requireAuth', requireAuth);
app.set('requireAdmin', requireAdmin);

// routes
app.use('/', require('./modules/auth/routes'));
app.use('/', require('./modules/library/routes'));
app.use('/', require('./modules/quiz/routes'));
app.use('/', require('./modules/admin/routes'));

// home
app.get('/', (req, res) => {
  res.render('home', { title: 'A+ | Study smarter' });
});

// 404
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page not found' });
});

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('500', { title: 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`A+2 running at http://localhost:${PORT}`);
});
