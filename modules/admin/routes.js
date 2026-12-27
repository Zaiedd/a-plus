const express = require('express');
const router = express.Router();

function ensureAdmin(req, res, next) { return req.app.get('requireAdmin')(req, res, next); }

router.get('/admin', ensureAdmin, (req, res) => {
  const db = req.app.get('db');
  const users = db.prepare(`
    SELECT users.id, users.name, users.email, users.role, users.created_at,
      (SELECT COUNT(*) FROM subjects WHERE subjects.user_id = users.id) AS subject_count,
      (SELECT COUNT(*) FROM lectures WHERE lectures.user_id = users.id) AS lecture_count
    FROM users ORDER BY users.created_at DESC
  `).all();

  const stats = {
    users: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
    subjects: db.prepare('SELECT COUNT(*) AS c FROM subjects').get().c,
    lectures: db.prepare('SELECT COUNT(*) AS c FROM lectures').get().c,
    quizzes: db.prepare('SELECT COUNT(*) AS c FROM quizzes').get().c,
  };

  res.render('admin/index', { title: 'Admin dashboard', users, stats });
});

// Admin can change a user's role (promote/demote) - simple management action
router.post('/admin/users/:id/role', ensureAdmin, (req, res) => {
  const db = req.app.get('db');
  const { role } = req.body;
  const targetId = Number(req.params.id);

  if (!['user', 'admin'].includes(role)) {
    req.session.flash = { type: 'error', message: 'Invalid role.' };
    return res.redirect('/admin');
  }
  if (targetId === req.session.user.id) {
    req.session.flash = { type: 'error', message: 'You cannot change your own role.' };
    return res.redirect('/admin');
  }
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
  if (!target) {
    req.session.flash = { type: 'error', message: 'User not found.' };
    return res.redirect('/admin');
  }
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, targetId);
  req.session.flash = { type: 'success', message: `Updated ${target.email} to ${role}.` };
  res.redirect('/admin');
});

// Admin can delete a user (except self)
router.post('/admin/users/:id/delete', ensureAdmin, (req, res) => {
  const db = req.app.get('db');
  const targetId = Number(req.params.id);
  if (targetId === req.session.user.id) {
    req.session.flash = { type: 'error', message: 'You cannot delete your own account.' };
    return res.redirect('/admin');
  }
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId);
  if (!target) {
    req.session.flash = { type: 'error', message: 'User not found.' };
    return res.redirect('/admin');
  }
  db.prepare('DELETE FROM users WHERE id = ?').run(targetId);
  req.session.flash = { type: 'success', message: `Deleted user ${target.email}.` };
  res.redirect('/admin');
});

module.exports = router;
