const express = require('express');
const router = express.Router();

function ensureAuth(req, res, next) { return req.app.get('requireAuth')(req, res, next); }

function loadSubjects(db, userId) {
  return db.prepare(`
    SELECT subjects.*, (SELECT COUNT(*) FROM lectures WHERE lectures.subject_id = subjects.id) AS lecture_count
    FROM subjects WHERE subjects.user_id = ? ORDER BY subjects.name
  `).all(userId);
}

function loadLectures(db, userId, subjectId) {
  let sql = `
    SELECT lectures.id, lectures.title, subjects.name AS subject_name, subjects.id AS subject_id,
      (SELECT COUNT(*) FROM quizzes WHERE quizzes.lecture_id = lectures.id) AS question_count
    FROM lectures
    JOIN subjects ON subjects.id = lectures.subject_id
    WHERE lectures.user_id = ?`;
  const params = [userId];
  if (subjectId) { sql += ' AND lectures.subject_id = ?'; params.push(subjectId); }
  sql += ' ORDER BY subjects.name, lectures.created_at DESC';
  return db.prepare(sql).all(...params);
}

function loadQuestions(db, userId, { lectureId, subjectId, finalMode }) {
  if (lectureId) {
    return db.prepare(`
      SELECT quizzes.*, lectures.title AS lecture_title
      FROM quizzes JOIN lectures ON lectures.id = quizzes.lecture_id
      WHERE quizzes.lecture_id = ? AND quizzes.user_id = ?
      ORDER BY quizzes.id
    `).all(lectureId, userId);
  }
  if (subjectId) {
    const sql = `
      SELECT quizzes.*, lectures.title AS lecture_title
      FROM quizzes
      JOIN lectures ON lectures.id = quizzes.lecture_id
      WHERE lectures.subject_id = ? AND quizzes.user_id = ?
      ORDER BY ${finalMode ? 'RANDOM()' : 'lectures.created_at DESC, quizzes.id DESC'}
      ${finalMode ? 'LIMIT 20' : ''}
    `;
    return db.prepare(sql).all(subjectId, userId);
  }
  return [];
}

router.get('/quiz', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const lectureId = (req.query.lecture || '').trim();
  const subjectId = (req.query.subject || '').trim();
  const mode = (req.query.mode || '').trim(); // 'final' or ''

  const subjects = loadSubjects(db, userId);
  const lectures = loadLectures(db, userId, subjectId);
  let selectedLecture = null;
  let selectedSubject = null;

  if (lectureId) {
    selectedLecture = db.prepare(`
      SELECT lectures.*, subjects.name AS subject_name
      FROM lectures JOIN subjects ON subjects.id = lectures.subject_id
      WHERE lectures.id = ? AND lectures.user_id = ?
    `).get(lectureId, userId);
  }
  if (subjectId) {
    selectedSubject = db.prepare('SELECT * FROM subjects WHERE id = ? AND user_id = ?').get(subjectId, userId);
  } else if (selectedLecture) {
    selectedSubject = db.prepare('SELECT * FROM subjects WHERE id = ? AND user_id = ?').get(selectedLecture.subject_id, userId);
  }

  const questions = loadQuestions(db, userId, { lectureId: selectedLecture ? selectedLecture.id : '', subjectId: selectedSubject ? selectedSubject.id : '', finalMode: mode === 'final' && !selectedLecture });

  res.render('quiz/index', {
    title: mode === 'final' ? 'Final review' : 'Quiz',
    subjects,
    lectures,
    questions,
    selectedLecture,
    selectedSubject,
    mode: mode === 'final' ? 'final' : 'practice',
    result: null
  });
});

router.post('/quiz/submit', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const { lecture_id = '', subject_id = '', mode = 'practice' } = req.body;

  const selectedLecture = lecture_id ? db.prepare(`
    SELECT lectures.*, subjects.name AS subject_name
    FROM lectures JOIN subjects ON subjects.id = lectures.subject_id
    WHERE lectures.id = ? AND lectures.user_id = ?
  `).get(lecture_id, userId) : null;

  const selectedSubject = subject_id ? db.prepare('SELECT * FROM subjects WHERE id = ? AND user_id = ?').get(subject_id, userId)
    : (selectedLecture ? db.prepare('SELECT * FROM subjects WHERE id = ? AND user_id = ?').get(selectedLecture.subject_id, userId) : null);

  const questionIds = (req.body.question_ids || '').split(',').map(s => s.trim()).filter(Boolean);
  let questions = [];
  if (questionIds.length > 0) {
    const placeholders = questionIds.map(() => '?').join(',');
    questions = db.prepare(`
      SELECT quizzes.*, lectures.title AS lecture_title
      FROM quizzes JOIN lectures ON lectures.id = quizzes.lecture_id
      WHERE quizzes.user_id = ? AND quizzes.id IN (${placeholders})
    `).all(userId, ...questionIds);
    // keep original order
    questions.sort((a,b) => questionIds.indexOf(String(a.id)) - questionIds.indexOf(String(b.id)));
  } else {
    questions = loadQuestions(db, userId, { lectureId: selectedLecture ? selectedLecture.id : '', subjectId: selectedSubject ? selectedSubject.id : '', finalMode: mode === 'final' && !selectedLecture });
  }

  let score = 0;
  const details = questions.map(q => {
    const chosen = (req.body[`q_${q.id}`] || '').toUpperCase();
    const correct = q.correct_option.toUpperCase();
    const ok = chosen === correct;
    if (ok) score++;
    return { ...q, chosen, ok };
  });

  const subjects = loadSubjects(db, userId);
  const lectures = loadLectures(db, userId, selectedSubject ? selectedSubject.id : '');

  res.render('quiz/index', {
    title: 'Quiz results',
    subjects,
    lectures,
    questions,
    selectedLecture,
    selectedSubject,
    mode: mode === 'final' ? 'final' : 'practice',
    result: { score, total: questions.length, details }
  });
});

module.exports = router;
