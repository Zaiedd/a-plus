const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const { generateWithAI, activeModel } = require('./ai');

const router = express.Router();

function ensureAuth(req, res, next) { return req.app.get('requireAuth')(req, res, next); }

const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadsDir); },
  filename: function (req, file, cb) {
    const safe = Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(file.originalname || '').toLowerCase();
    cb(null, safe);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowed = ['.txt', '.md', '.pdf', '.pptx', '.ppt'];
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!allowed.includes(ext)) return cb(new Error('Only .txt, .md, .pdf, .pptx, or .ppt files are allowed.'));
    cb(null, true);
  }
});

function safeUnlink(filePath) {
  if (!filePath) return;
  const full = path.join(uploadsDir, path.basename(filePath));
  if (fs.existsSync(full)) {
    try { fs.unlinkSync(full); } catch (e) { /* ignore */ }
  }
}

function cleanExtractedText(text) {
  return String(text || '')
    .replace(/^\uFEFF/, '')
    .replace(/\r/g, '\n')
    .replace(/[\t\f\v]+/g, ' ')
    .replace(/\u00A0/g, ' ')
    .replace(/[?????]/g, '\n- ')
    .replace(/\S+@\S+\.\S+/g, ' ')
    .replace(/Page\s*-?\s*\d+/gi, ' ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, ' ')
    .replace(/([.,;:!?])([A-Za-z0-9])/g, '$1 $2')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Za-z])(\d)/g, '$1 $2')
    .replace(/(\d)([A-Za-z])/g, '$1 $2')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function hasReadableText(text) {
  const words = String(text || '').match(/[A-Za-z]{3,}/g) || [];
  if (words.length < 20) return false;
  const avgLen = words.reduce((a, w) => a + w.length, 0) / words.length;
  const longGlue = words.filter(w => w.length > 18).length;
  return avgLen < 11 && (longGlue / words.length) < 0.25;
}

async function readTextFromUpload(file) {
  if (!file) return { text: '', error: '' };
  const ext = path.extname(file.originalname || '').toLowerCase();
  const full = path.join(uploadsDir, file.filename);
  if (ext === '.txt' || ext === '.md') {
    try {
      const text = cleanExtractedText(fs.readFileSync(full, 'utf8'));
      return { text, error: '' };
    } catch (e) {
      return { text: '', error: 'Could not read the uploaded file.' };
    }
  }
  if (ext === '.pdf') {
    try {
      const pdfParse = require('pdf-parse');
      const dataBuffer = fs.readFileSync(full);
      const data = await pdfParse(dataBuffer);
      const text = cleanExtractedText(data && data.text ? data.text : '');
      if (text.length < 20) {
        return { text: '', error: 'Could not read enough text from this PDF. If it is scanned/image-based, paste the lecture text below.' };
      }
      if (!hasReadableText(text)) {
        return { text: '', error: 'The PDF text could not be read clearly (it may be scanned or use unsupported formatting). Please paste the lecture text/notes below.' };
      }
      return { text, error: '' };
    } catch (e) {
      return { text: '', error: 'Could not extract text from this PDF. Please paste the lecture text below.' };
    }
  }
  if (ext === '.pptx') {
    try {
      const JSZip = require('jszip');
      const buf = fs.readFileSync(full);
      const zip = await JSZip.loadAsync(buf);
      const slideNames = Object.keys(zip.files)
        .filter(n => /^ppt\/slides\/slide\d+\.xml$/i.test(n))
        .sort((a,b) => {
          const na = Number(a.match(/slide(\d+)\.xml/i)[1]);
          const nb = Number(b.match(/slide(\d+)\.xml/i)[1]);
          return na - nb;
        });
      let parts = [];
      for (const name of slideNames) {
        const xml = await zip.files[name].async('string');
        const matches = xml.match(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g) || [];
        const texts = matches.map(m => m.replace(/<[^>]+>/g, '').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim()).filter(Boolean);
        if (texts.length) parts.push(texts.join('. '));
      }
      const text = cleanExtractedText(parts.join('\n'));
      if (text.length < 20) return { text: '', error: 'Could not read enough text from this PowerPoint. If slides are image-based, paste notes below.' };
      if (!hasReadableText(text)) return { text: '', error: 'PowerPoint text could not be read clearly. Please paste clean lecture notes in "Extra notes".' };
      return { text, error: '' };
    } catch (e) {
      return { text: '', error: 'Could not extract text from this PowerPoint file. Try exporting as PDF/TXT or paste notes below.' };
    }
  }
  if (ext === '.ppt') {
    return { text: '', error: 'Old .ppt files are not supported for automatic text reading. Please save as .pptx or PDF, or paste notes below.' };
  }
  return { text: '', error: 'Unsupported file type.' };
}

function isArabicText(text) {
  return /[\u0600-\u06FF]/.test(String(text || ''));
}

function splitSentences(text) {
  const cleaned = String(text || '')
    .replace(/\r/g, '\n')
    .replace(/([.!?؟])\s+/g, '$1\n')
    .replace(/\n+/g, '\n');
  return cleaned
    .split('\n')
    .map(s => s.replace(/\s+/g, ' ').trim())
    .filter(s => s.length >= 25 && s.length <= 280)
    .filter(s => (s.match(/[A-Za-z\u0600-\u06FF]{2,}/g) || []).length >= 5)
    .filter(s => (s.match(/\s/g) || []).length >= 4)
    .filter(s => !/^(page\s*[-\d]+|table of contents|copyright|all rights reserved)$/i.test(s))
    .filter(s => !/[A-Za-z]{22,}/.test(s))
    .filter(s => !/^[\d\s\W]+$/.test(s));
}

function extractDefinition(sentence) {
  const s = String(sentence || '').trim();
  const enMatch = s.match(/^([A-Za-z][A-Za-z0-9\s\-]{2,38}?)\s+(is defined as|refers to|represents|means|is|are)\s+(.{15,})$/i);
  if (enMatch) {
    const term = enMatch[1].trim();
    if (term.split(/\s+/).length <= 4 && !/^(this|that|it|they|these|those|there|here|which|what)$/i.test(term)) {
      return { term, connector: enMatch[2], rest: enMatch[3].trim(), lang: 'en' };
    }
  }
  const arMatch = s.match(/^([\u0600-\u06FF\s]{2,38}?)\s+(هو|هي|يعني|تعني|يشير إلى|عبارة عن|يُعرّف بأنه|تعرف بأنها)\s+(.{12,})$/);
  if (arMatch) {
    const term = arMatch[1].trim();
    if (term.split(/\s+/).length <= 4) {
      return { term, connector: arMatch[2], rest: arMatch[3].trim(), lang: 'ar' };
    }
  }
  const colonMatch = s.match(/^([A-Za-z\u0600-\u06FF][A-Za-z0-9\u0600-\u06FF\s\-]{2,35}?)\s*[:\-–]\s+(.{18,})$/);
  if (colonMatch) {
    const term = colonMatch[1].trim();
    if (term.split(/\s+/).length <= 4) {
      return { term, connector: ':', rest: colonMatch[2].trim(), lang: isArabicText(term) ? 'ar' : 'en' };
    }
  }
  return null;
}

function makeSummary(text) {
  const sentences = splitSentences(text);
  if (!sentences.length) {
    const raw = String(text || '').replace(/\s+/g, ' ').trim();
    return raw.length > 420 ? raw.slice(0, 417) + '...' : raw;
  }
  const defs = sentences.filter(s => extractDefinition(s));
  const others = sentences.filter(s => !extractDefinition(s));
  const ordered = [...defs, ...others].slice(0, 3);
  const summary = ordered.join(' ');
  return summary.length > 420 ? summary.slice(0, 417) + '...' : summary;
}

function pickKeywords(text) {
  const stop = new Set([
    'the','a','an','and','or','of','to','in','is','are','for','with','that','this','it','on','as','by','be','from','at',
    'was','were','can','have','has','had','into','their','its','they','them','these','those','about','also','than','then',
    'what','which','when','how','will','your','you','our','not','but','more','most','some','such','each','other','over',
    'use','used','using','lecture','chapter','page','example','question','answer','introduction','solution','table',
    'contents','slide','define','definition','according','following','given','find','true','false','where','while',
    'في','من','على','إلى','الى','عن','مع','هذا','هذه','التي','الذي','الذين','أن','إن','ان','كان','كانت','يكون','تكون',
    'أو','او','ثم','كما','بين','عند','كل','بعد','قبل','غير','هو','هي','هم','ذلك','تلك','هنا','هناك','قد','لقد','ما',
    'لا','لم','لن','حتى','أي','اي','بها','له','لها','فيها','منها','عليه','عليها','حيث','خلال','مثل','بشكل','يمكن'
  ]);
  const words = String(text || '').match(/[a-zA-Z]{4,}|[\u0600-\u06FF]{3,}/g) || [];
  const freq = {};
  for (const raw of words) {
    const w = isArabicText(raw) ? raw : raw.toLowerCase();
    if (stop.has(w) || w.length > 22) continue;
    freq[w] = (freq[w] || 0) + 1;
  }
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]).map(([w]) => w);
  const picked = [];
  for (const w of sorted) {
    if (!isArabicText(w) && picked.some(p => !isArabicText(p) && (p.startsWith(w.slice(0, 4)) || w.startsWith(p.slice(0, 4))))) continue;
    picked.push(w);
    if (picked.length >= 25) break;
  }
  return picked;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTerm(term) {
  if (!term) return '';
  if (isArabicText(term)) return term.trim();
  return term.charAt(0).toUpperCase() + term.slice(1);
}

function pickQuestionWord(sentence, keywords, used) {
  const words = String(sentence).match(/[a-zA-Z]{4,}|[\u0600-\u06FF]{3,}/g) || [];
  const norm = words.map(w => (isArabicText(w) ? w : w.toLowerCase()));
  for (const w of norm) {
    if (keywords.includes(w) && !used.has(w)) return w;
  }
  for (const w of norm) {
    if (keywords.includes(w)) return w;
  }
  for (const k of keywords) {
    if (!used.has(k)) return k;
  }
  return keywords[0] || '';
}

function makeClozePrompt(sentence, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(^|[^A-Za-z0-9\\u0600-\\u06FF])(${escaped})(?=$|[^A-Za-z0-9\\u0600-\\u06FF])`, 'i');
  if (re.test(sentence)) {
    return sentence.replace(re, '$1______');
  }
  return null;
}

function buildDistractors(correct, poolTerms, fallbackPool) {
  const distractors = [];
  const lowerCorrect = correct.toLowerCase();
  for (const raw of shuffle(poolTerms)) {
    if (distractors.length >= 3) break;
    const t = formatTerm(raw);
    if (t && t.toLowerCase() !== lowerCorrect && !distractors.some(d => d.toLowerCase() === t.toLowerCase())) {
      distractors.push(t);
    }
  }
  for (const d of shuffle(fallbackPool)) {
    if (distractors.length >= 3) break;
    if (d.toLowerCase() !== lowerCorrect && !distractors.some(x => x.toLowerCase() === d.toLowerCase())) {
      distractors.push(d);
    }
  }
  return distractors;
}

function generateStudyMaterial(db, { lectureId, userId, content, count }) {
  const result = buildHeuristicStudyMaterial({ content, count, title: '' });
  saveGeneratedMaterial(db, { lectureId, userId, summary: result.summary, flashcards: result.flashcards, quiz: result.quiz, replace: { summary: false, flashcards: true, quiz: true } });
  return result;
}

function buildHeuristicStudyMaterial({ content, count, title = '' }) {
  const sentences = splitSentences(content);
  const keywords = pickKeywords(content);
  const sourceSentences = sentences.length ? sentences : [String(content || '').replace(/\s+/g, ' ').trim()].filter(Boolean);
  const arabic = isArabicText(content);

  const summary = makeSummary(content);

  const poolTerms = Array.from(new Set(keywords));
  const usedFlashKeys = new Set();
  const flashMax = 10;
  const flashcards = [];

  // 1) Prefer definition-based flashcards first
  for (const s of sourceSentences) {
    if (flashcards.length >= flashMax) break;
    const def = extractDefinition(s);
    if (!def) continue;
    const key = def.term.toLowerCase();
    if (usedFlashKeys.has(key)) continue;
    usedFlashKeys.add(key);
    const front = def.lang === 'ar' ? `?? ?? / ?? ?? "${def.term}"?` : `What is "${formatTerm(def.term)}"?`;
    const back = def.rest.replace(/\s+/g, ' ').trim().slice(0, 320);
    flashcards.push({ front, back });
  }

  // 2) Fill remaining flashcards with keyword-context cards
  for (let i = 0; i < keywords.length && flashcards.length < flashMax; i++) {
    const kw = keywords[i];
    if (!kw || usedFlashKeys.has(kw.toLowerCase())) continue;
    usedFlashKeys.add(kw.toLowerCase());
    const sentence = sourceSentences.find(s => s.toLowerCase().includes(kw.toLowerCase())) || sourceSentences[i % sourceSentences.length] || String(content || '').slice(0, 160);
    const front = arabic ? `?? ?????? ???????? ??? "${kw}"?` : `Explain the key role of "${formatTerm(kw)}":`;
    const back = String(sentence).trim().slice(0, 320);
    flashcards.push({ front, back });
  }

  const total = Math.min(Math.max(Number(count) || 5, 1), 20);
  const fallbackDistractors = arabic
    ? ['??????', '???????', '???????', '???????', '???????', '???????', '???????', '???????', '????????', '??????', '??????????', '??????????']
    : ['Concept', 'Process', 'System', 'Method', 'Theory', 'Model', 'Factor', 'Result', 'Structure', 'Algorithm', 'Protocol', 'Variable', 'Component', 'Interface'];

  const usedAnswers = new Set();
  const quiz = [];

  // Prioritize definition sentences first, then remaining sentences
  const orderedSentences = [
    ...sourceSentences.filter(s => extractDefinition(s)),
    ...sourceSentences.filter(s => !extractDefinition(s)),
  ];

  for (let i = 0; i < orderedSentences.length && quiz.length < total; i++) {
    const s = orderedSentences[i];
    const def = extractDefinition(s);
    let answerTerm = '';
    let question = '';

    if (def && !usedAnswers.has(def.term.toLowerCase())) {
      answerTerm = def.term;
      const cloze = makeClozePrompt(s, answerTerm) || (def.lang === 'ar' ? `______ ${def.connector} ${def.rest}` : `______ ${def.connector} ${def.rest}`);
      const trimmed = cloze.length > 170 ? cloze.slice(0, 167).trim() + '...' : cloze;
      question = def.lang === 'ar' ? `???? ??????? ??????: "${trimmed}"` : `Fill in the blank: "${trimmed}"`;
    } else {
      const answerWord = pickQuestionWord(s, keywords, usedAnswers);
      if (!answerWord || answerWord.length < 3) continue;
      answerTerm = answerWord;
      const cloze = makeClozePrompt(s, answerWord);
      const snippet = (cloze || s);
      const trimmed = snippet.length > 170 ? snippet.slice(0, 167).trim() + '...' : snippet;
      if (cloze) {
        question = arabic ? `???? ??????? ???????: "${trimmed}"` : `Complete the statement: "${trimmed}"`;
      } else {
        question = arabic ? `?? ????? ????? ???? ??????: "${trimmed}"?` : `Which term best fits this point: "${trimmed}"?`;
      }
    }

    const correct = formatTerm(answerTerm);
    usedAnswers.add(answerTerm.toLowerCase());

    const distractors = buildDistractors(
      correct,
      poolTerms.filter(k => k.toLowerCase() !== answerTerm.toLowerCase()),
      fallbackDistractors
    );
    const options = shuffle([correct, distractors[0], distractors[1], distractors[2]]);
    const letter = ['A', 'B', 'C', 'D'][options.indexOf(correct)];

    quiz.push({
      question,
      option_a: options[0],
      option_b: options[1],
      option_c: options[2],
      option_d: options[3],
      correct_option: letter,
    });
  }

  while (quiz.length < Math.min(total, Math.max(1, keywords.length))) {
    const correctRaw = keywords.find(k => !usedAnswers.has(k.toLowerCase())) || keywords[quiz.length % Math.max(1, keywords.length)];
    if (!correctRaw) break;
    usedAnswers.add(correctRaw.toLowerCase());
    const correct = formatTerm(correctRaw);
    const distractors = buildDistractors(
      correct,
      poolTerms.filter(k => k.toLowerCase() !== correctRaw.toLowerCase()),
      fallbackDistractors
    );
    const options = shuffle([correct, distractors[0], distractors[1], distractors[2]]);
    const letter = ['A', 'B', 'C', 'D'][options.indexOf(correct)];
    const fallbackQ = arabic ? '?? ?? ?????? ???? ??????? ??????? ?? ??? ?????????' : 'Which of the following is a key concept covered in this lecture?';
    quiz.push({
      question: fallbackQ,
      option_a: options[0],
      option_b: options[1],
      option_c: options[2],
      option_d: options[3],
      correct_option: letter,
    });
  }

  return { summary, flashcards, quiz, source: 'local', model: 'local-heuristic' };
}

function saveGeneratedMaterial(db, { lectureId, userId, summary, flashcards, quiz, replace }) {
  const doReplace = replace || { summary: false, flashcards: false, quiz: false };
  const tx = db.transaction(() => {
    if (doReplace.summary && typeof summary === 'string') {
      db.prepare('UPDATE lectures SET summary = ? WHERE id = ? AND user_id = ?').run(summary, lectureId, userId);
    }
    if (doReplace.flashcards) {
      db.prepare('DELETE FROM flashcards WHERE lecture_id = ? AND user_id = ?').run(lectureId, userId);
    }
    if (doReplace.quiz) {
      db.prepare('DELETE FROM quizzes WHERE lecture_id = ? AND user_id = ?').run(lectureId, userId);
    }

    if (Array.isArray(flashcards) && (doReplace.flashcards || flashcards.length)) {
      const insF = db.prepare('INSERT INTO flashcards (lecture_id, user_id, front, back) VALUES (?, ?, ?, ?)');
      for (const c of flashcards) {
        if (!c || !c.front || !c.back) continue;
        insF.run(lectureId, userId, String(c.front).slice(0, 500), String(c.back).slice(0, 1000));
      }
    }

    if (Array.isArray(quiz) && (doReplace.quiz || quiz.length)) {
      const insQ = db.prepare(`INSERT INTO quizzes (lecture_id, user_id, question, option_a, option_b, option_c, option_d, correct_option)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
      for (const q of quiz) {
        if (!q || !q.question) continue;
        const optsArr = Array.isArray(q.options) ? q.options : [q.option_a, q.option_b, q.option_c, q.option_d];
        const opts = [0,1,2,3].map(i => String((optsArr && optsArr[i]) || '').slice(0, 300));
        const letter = ['A','B','C','D'].includes(String(q.correct_option || q.correct || '').toUpperCase()) ? String(q.correct_option || q.correct).toUpperCase() : 'A';
        insQ.run(lectureId, userId, String(q.question).slice(0, 1000), opts[0], opts[1], opts[2], opts[3], letter);
      }
    }
  });
  tx();
}

function normalizeMode(mode) {
  const m = String(mode || 'all').toLowerCase().trim();
  if (['all','quiz','flashcards','summary'].includes(m)) return m;
  return 'all';
}

async function generateStudyMaterialSmart({ db, lecture, userId, mode, questionCount, replace }) {
  const content = lecture.content || '';
  const title = lecture.title || 'Lecture';
  const m = normalizeMode(mode);
  const qCount = Math.max(1, Math.min(Number(questionCount) || 8, 20));
  let result = null;
  let source = 'local';
  let model = 'local-heuristic';
  let aiError = null;

  try {
    const ai = await generateWithAI({ content, title, mode: m, questionCount: qCount, summaryMaxChars: 1200 });
    if (ai) {
      // fill missing parts from heuristic if needed
      const heuristic = buildHeuristicStudyMaterial({ content, count: qCount, title });
      result = {
        summary: (m === 'all' || m === 'summary') ? (ai.summary || heuristic.summary) : undefined,
        flashcards: (m === 'all' || m === 'flashcards') ? ((ai.flashcards && ai.flashcards.length) ? ai.flashcards : heuristic.flashcards) : undefined,
        quiz: (m === 'all' || m === 'quiz') ? ((ai.quiz && ai.quiz.length) ? ai.quiz : heuristic.quiz) : undefined,
      };
      source = 'ai';
      model = ai.model || activeModel();
    }
  } catch (err) {
    aiError = err && err.message ? err.message : String(err);
  }

  if (!result) {
    const heuristic = buildHeuristicStudyMaterial({ content, count: qCount, title });
    result = {
      summary: (m === 'all' || m === 'summary') ? heuristic.summary : undefined,
      flashcards: (m === 'all' || m === 'flashcards') ? heuristic.flashcards : undefined,
      quiz: (m === 'all' || m === 'quiz') ? heuristic.quiz : undefined,
    };
    source = 'local';
    model = 'local-heuristic';
  }

  const replaceFlags = {
    summary: !!replace && (m === 'all' || m === 'summary'),
    flashcards: !!replace && (m === 'all' || m === 'flashcards'),
    quiz: !!replace && (m === 'all' || m === 'quiz'),
  };

  saveGeneratedMaterial(db, {
    lectureId: lecture.id,
    userId,
    summary: result.summary,
    flashcards: result.flashcards,
    quiz: result.quiz,
    replace: replaceFlags,
  });

  // read back saved rows for response
  const saved = {
    summary: (m === 'all' || m === 'summary')
      ? (db.prepare('SELECT summary FROM lectures WHERE id = ? AND user_id = ?').get(lecture.id, userId) || {}).summary || ''
      : undefined,
    flashcards: (m === 'all' || m === 'flashcards')
      ? db.prepare('SELECT id, front, back FROM flashcards WHERE lecture_id = ? AND user_id = ? ORDER BY id DESC').all(lecture.id, userId)
      : undefined,
    quiz: (m === 'all' || m === 'quiz')
      ? db.prepare('SELECT id, question, option_a, option_b, option_c, option_d, correct_option FROM quizzes WHERE lecture_id = ? AND user_id = ? ORDER BY id ASC').all(lecture.id, userId)
      : undefined,
  };

  return { source, model, aiError, ...saved };
}

function getSubjectStats(db, subjectId, userId) {
  const subject = db.prepare('SELECT * FROM subjects WHERE id = ? AND user_id = ?').get(subjectId, userId);
  if (!subject) return null;
  const lectures = db.prepare('SELECT * FROM lectures WHERE subject_id = ? AND user_id = ? ORDER BY created_at DESC').all(subjectId, userId);
  const lectureIds = lectures.map(l => l.id);
  let quizCount = 0;
  let flashCount = 0;
  if (lectureIds.length > 0) {
    const placeholders = lectureIds.map(() => '?').join(',');
    quizCount = db.prepare(`SELECT COUNT(*) as c FROM quizzes WHERE user_id = ? AND lecture_id IN (${placeholders})`).get(userId, ...lectureIds).c;
    flashCount = db.prepare(`SELECT COUNT(*) as c FROM flashcards WHERE user_id = ? AND lecture_id IN (${placeholders})`).get(userId, ...lectureIds).c;
  }
  return { subject, lectures, quizCount, flashCount };
}

// Dashboard / Library
router.get('/dashboard', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const q = (req.query.q || '').trim();

  const subjects = db.prepare(`
    SELECT subjects.*,
      (SELECT COUNT(*) FROM lectures WHERE lectures.subject_id = subjects.id) AS lecture_count,
      (SELECT COUNT(*) FROM quizzes WHERE quizzes.user_id = subjects.user_id AND quizzes.lecture_id IN (SELECT id FROM lectures WHERE lectures.subject_id = subjects.id)) AS quiz_count
    FROM subjects
    WHERE subjects.user_id = ?
    ORDER BY subjects.created_at DESC
  `).all(userId);

  let lectures = [];
  if (q) {
    const like = `%${q}%`;
    lectures = db.prepare(`
      SELECT lectures.*, subjects.name AS subject_name
      FROM lectures
      JOIN subjects ON subjects.id = lectures.subject_id
      WHERE lectures.user_id = ? AND (lectures.title LIKE ? OR lectures.content LIKE ? OR subjects.name LIKE ?)
      ORDER BY lectures.created_at DESC
    `).all(userId, like, like, like);
  }

  const stats = {
    subjects: subjects.length,
    lectures: db.prepare('SELECT COUNT(*) as c FROM lectures WHERE user_id = ?').get(userId).c,
    quizzes: db.prepare('SELECT COUNT(*) as c FROM quizzes WHERE user_id = ?').get(userId).c,
  };

  res.render('library/dashboard', { title: 'Library', subjects, lectures, q, stats, errors: {}, values: {} });
});

// Create subject
router.post('/subjects', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const { name = '', description = '' } = req.body;
  const errors = {};
  if (!name.trim()) errors.subjectName = 'Subject name is required.';
  else if (name.trim().length < 2) errors.subjectName = 'Subject name must be at least 2 characters.';

  if (Object.keys(errors).length > 0) {
    const subjects = db.prepare(`
      SELECT subjects.*,
        (SELECT COUNT(*) FROM lectures WHERE lectures.subject_id = subjects.id) AS lecture_count,
        (SELECT COUNT(*) FROM quizzes WHERE quizzes.user_id = subjects.user_id AND quizzes.lecture_id IN (SELECT id FROM lectures WHERE lectures.subject_id = subjects.id)) AS quiz_count
      FROM subjects WHERE subjects.user_id = ? ORDER BY subjects.created_at DESC
    `).all(userId);
    const stats = {
      subjects: subjects.length,
      lectures: db.prepare('SELECT COUNT(*) as c FROM lectures WHERE user_id = ?').get(userId).c,
      quizzes: db.prepare('SELECT COUNT(*) as c FROM quizzes WHERE user_id = ?').get(userId).c,
    };
    return res.status(400).render('library/dashboard', {
      title: 'Library', subjects, lectures: [], q: '', stats,
      errors: { subjectName: errors.subjectName },
      values: { subjectName: name, subjectDescription: description }
    });
  }

  db.prepare('INSERT INTO subjects (user_id, name, description) VALUES (?, ?, ?)').run(userId, name.trim(), description.trim());
  req.session.flash = { type: 'success', message: 'Subject created.' };
  res.redirect('/dashboard');
});

// Delete subject
router.post('/subjects/:id/delete', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const sub = db.prepare('SELECT * FROM subjects WHERE id = ? AND user_id = ?').get(req.params.id, userId);
  if (!sub) {
    req.session.flash = { type: 'error', message: 'Subject not found.' };
    return res.redirect('/dashboard');
  }
  const lecs = db.prepare('SELECT file_path FROM lectures WHERE subject_id = ? AND user_id = ?').all(req.params.id, userId);
  lecs.forEach(l => safeUnlink(l.file_path));
  db.prepare('DELETE FROM subjects WHERE id = ? AND user_id = ?').run(req.params.id, userId);
  req.session.flash = { type: 'success', message: 'Subject deleted.' };
  res.redirect('/dashboard');
});

// Subject page
router.get('/subjects/:id', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const data = getSubjectStats(db, req.params.id, userId);
  if (!data) return res.status(404).render('404', { title: 'Not found' });
  res.render('library/subject-show', {
    title: data.subject.name,
    subject: data.subject,
    lectures: data.lectures,
    quizCount: data.quizCount,
    flashCount: data.flashCount
  });
});

// New lecture form
router.get('/lectures/new', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const subjects = db.prepare('SELECT * FROM subjects WHERE user_id = ? ORDER BY name').all(req.session.user.id);
  const selectedSubject = req.query.subject || '';
  res.render('library/lecture-new', { title: 'Add lecture', subjects, errors: {}, values: { subject_id: selectedSubject, quizCount: '3' } });
});

// Create lecture (supports file upload OR pasted text)
router.post('/lectures', ensureAuth, (req, res) => {
  const uploadSingle = upload.single('materialFile');
  uploadSingle(req, res, async function (uploadErr) {
    const db = req.app.get('db');
    const userId = req.session.user.id;
    const { subject_id = '', title = '', content = '', quizCount = '3' } = req.body || {};
    const errors = {};
    const values = { subject_id, title, content, quizCount };
    const subjects = db.prepare('SELECT * FROM subjects WHERE user_id = ? ORDER BY name').all(userId);

    if (uploadErr) {
      errors.file = uploadErr.message || 'Could not upload the file.';
    }

    if (!subject_id) errors.subject_id = 'Choose a subject.';
    else {
      const owned = db.prepare('SELECT id FROM subjects WHERE id = ? AND user_id = ?').get(subject_id, userId);
      if (!owned) errors.subject_id = 'Invalid subject.';
    }
    if (!title.trim()) errors.title = 'Lecture title is required.';
    else if (title.trim().length < 3) errors.title = 'Title must be at least 3 characters.';

    let finalContent = (content || '').trim();
    let fileName = '';
    let filePath = '';

    if (req.file) {
      fileName = req.file.originalname;
      filePath = req.file.filename;
      const extracted = await readTextFromUpload(req.file);
      const pasted = (content || '').trim();
      const fileText = (extracted.text || '').trim();
      const fileReadable = fileText.length >= 20 && hasReadableText(fileText);
      const pastedReadable = pasted.length >= 20 && hasReadableText(pasted);

      if (fileReadable) {
        finalContent = pasted ? (fileText + "\n\nAdditional notes from user:\n" + pasted) : fileText;
      } else if (pastedReadable) {
        // File text is missing/unreadable, but user provided usable notes.
        finalContent = pasted;
        if (extracted.error || fileText) {
          errors.file = extracted.error || 'Could not read this file clearly. Your pasted notes were used instead.';
        }
      } else {
        if (extracted.error) errors.file = extracted.error;
        else if (fileText) errors.file = 'The file text could not be read clearly (common with scanned or design-heavy PDFs).';
        finalContent = pasted || fileText || '';
      }
    } else {
      finalContent = (content || '').trim();
    }

    if (!finalContent) errors.content = errors.content || 'Could not extract readable text from the file. Paste clean lecture notes in "Extra notes", or upload a TXT/MD file.';
    else if (finalContent.length < 20) errors.content = 'Lecture content must be at least 20 characters.';
    else if (!hasReadableText(finalContent)) {
      errors.content = 'The text is not readable enough to generate a good quiz. Please paste clean lecture notes in "Extra notes", or upload a TXT/MD file.';
    }

    const n = Number(quizCount);
    if (!quizCount || Number.isNaN(n) || n < 1 || n > 20) errors.quizCount = 'Enter a number between 1 and 20.';

    if (Object.keys(errors).length > 0) {
      if (req.file) {
        safeUnlink(req.file.filename);
        fileName = '';
        filePath = '';
      }
      return res.status(400).render('library/lecture-new', { title: 'Add lecture', subjects, errors, values });
    }

    const summary = makeSummary(finalContent);
    const info = db.prepare('INSERT INTO lectures (subject_id, user_id, title, content, summary, file_name, file_path) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(subject_id, userId, title.trim(), finalContent, summary, fileName, filePath);
    const lectureId = info.lastInsertRowid;
    const lecture = { id: lectureId, title: title.trim(), content: finalContent };

    try {
      await generateStudyMaterialSmart({ db, lecture, userId, mode: 'all', questionCount: n, replace: true });
      req.session.flash = { type: 'success', message: 'Lecture saved. Summary, flashcards, and quiz were generated.' };
    } catch (e) {
      // fallback already handled inside smart generator; this is extra safety
      generateStudyMaterial(db, { lectureId, userId, content: finalContent, count: n });
      req.session.flash = { type: 'success', message: 'Lecture saved. Study material was generated (local fallback).' };
    }

    res.redirect(`/lectures/${lectureId}`);
  });
});


// API: generate/regenerate study material for a lecture (quiz + flashcards + summary)
router.post('/api/lectures/:id/generate', ensureAuth, async (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const lecture = db.prepare(`
    SELECT lectures.*, subjects.name AS subject_name
    FROM lectures JOIN subjects ON subjects.id = lectures.subject_id
    WHERE lectures.id = ? AND lectures.user_id = ?
  `).get(req.params.id, userId);
  if (!lecture) return res.status(404).json({ ok: false, error: 'Lecture not found.' });

  const mode = normalizeMode((req.body && req.body.mode) || req.query.mode || 'all');
  const questionCount = Math.max(1, Math.min(Number((req.body && req.body.questionCount) || req.query.questionCount || 8), 20));
  const replace = (req.body && typeof req.body.replace === 'boolean') ? req.body.replace : true;

  try {
    const result = await generateStudyMaterialSmart({ db, lecture, userId, mode, questionCount, replace });
    return res.json({
      ok: true,
      lectureId: lecture.id,
      mode,
      questionCount,
      source: result.source,
      model: result.model,
      aiError: result.aiError || null,
      summary: result.summary,
      flashcards: result.flashcards,
      quiz: result.quiz,
      counts: {
        flashcards: Array.isArray(result.flashcards) ? result.flashcards.length : undefined,
        quiz: Array.isArray(result.quiz) ? result.quiz.length : undefined,
      }
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Generation failed.', detail: err && err.message ? err.message : String(err) });
  }
});

// API: return generated material for a lecture
router.get('/api/lectures/:id/material', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const lecture = db.prepare('SELECT id, title, summary FROM lectures WHERE id = ? AND user_id = ?').get(req.params.id, userId);
  if (!lecture) return res.status(404).json({ ok: false, error: 'Lecture not found.' });
  const flashcards = db.prepare('SELECT id, front, back FROM flashcards WHERE lecture_id = ? AND user_id = ? ORDER BY id DESC').all(lecture.id, userId);
  const quiz = db.prepare('SELECT id, question, option_a, option_b, option_c, option_d, correct_option FROM quizzes WHERE lecture_id = ? AND user_id = ? ORDER BY id ASC').all(lecture.id, userId);
  res.json({ ok: true, lectureId: lecture.id, title: lecture.title, summary: lecture.summary, flashcards, quiz, model: activeModel() });
});
// View lecture
router.get('/lectures/:id', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const lecture = db.prepare(`
    SELECT lectures.*, subjects.name AS subject_name
    FROM lectures JOIN subjects ON subjects.id = lectures.subject_id
    WHERE lectures.id = ? AND lectures.user_id = ?
  `).get(req.params.id, userId);
  if (!lecture) return res.status(404).render('404', { title: 'Not found' });

  const flashcards = db.prepare('SELECT * FROM flashcards WHERE lecture_id = ? AND user_id = ? ORDER BY id DESC').all(lecture.id, userId);
  const quizzes = db.prepare('SELECT * FROM quizzes WHERE lecture_id = ? AND user_id = ? ORDER BY id DESC').all(lecture.id, userId);
  res.render('library/lecture-show', { title: lecture.title, lecture, flashcards, quizzes });
});

// Download/view uploaded file
router.get('/lectures/:id/file', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const lecture = db.prepare('SELECT * FROM lectures WHERE id = ? AND user_id = ?').get(req.params.id, userId);
  if (!lecture || !lecture.file_path) return res.status(404).render('404', { title: 'Not found' });
  const full = path.join(uploadsDir, path.basename(lecture.file_path));
  if (!fs.existsSync(full)) return res.status(404).render('404', { title: 'Not found' });
  res.download(full, lecture.file_name || path.basename(full));
});

// Edit lecture form
router.get('/lectures/:id/edit', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const lecture = db.prepare('SELECT * FROM lectures WHERE id = ? AND user_id = ?').get(req.params.id, userId);
  if (!lecture) return res.status(404).render('404', { title: 'Not found' });
  const subjects = db.prepare('SELECT * FROM subjects WHERE user_id = ? ORDER BY name').all(userId);
  res.render('library/lecture-edit', { title: 'Edit lecture', lecture, subjects, errors: {} });
});

// Update lecture
router.post('/lectures/:id/edit', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const lecture = db.prepare('SELECT * FROM lectures WHERE id = ? AND user_id = ?').get(req.params.id, userId);
  if (!lecture) return res.status(404).render('404', { title: 'Not found' });

  const { subject_id = '', title = '', content = '' } = req.body;
  const errors = {};
  if (!subject_id) errors.subject_id = 'Choose a subject.';
  if (!title.trim()) errors.title = 'Lecture title is required.';
  else if (title.trim().length < 3) errors.title = 'Title must be at least 3 characters.';
  if (!content.trim()) errors.content = 'Lecture content is required.';
  else if (content.trim().length < 20) errors.content = 'Content must be at least 20 characters.';

  const subjects = db.prepare('SELECT * FROM subjects WHERE user_id = ? ORDER BY name').all(userId);
  if (Object.keys(errors).length > 0) {
    return res.status(400).render('library/lecture-edit', {
      title: 'Edit lecture',
      lecture: { ...lecture, subject_id, title, content },
      subjects, errors
    });
  }

  const summary = makeSummary(content.trim());
  db.prepare('UPDATE lectures SET subject_id = ?, title = ?, content = ?, summary = ? WHERE id = ? AND user_id = ?')
    .run(subject_id, title.trim(), content.trim(), summary, lecture.id, userId);
  req.session.flash = { type: 'success', message: 'Lecture updated.' };
  res.redirect(`/lectures/${lecture.id}`);
});

// Delete lecture
router.post('/lectures/:id/delete', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const lecture = db.prepare('SELECT * FROM lectures WHERE id = ? AND user_id = ?').get(req.params.id, userId);
  if (!lecture) {
    req.session.flash = { type: 'error', message: 'Lecture not found.' };
    return res.redirect('/dashboard');
  }
  safeUnlink(lecture.file_path);
  db.prepare('DELETE FROM lectures WHERE id = ? AND user_id = ?').run(req.params.id, userId);
  req.session.flash = { type: 'success', message: 'Lecture deleted.' };
  res.redirect(`/subjects/${lecture.subject_id}`);
});

// Download simple report (text)
router.get('/lectures/:id/report', ensureAuth, (req, res) => {
  const db = req.app.get('db');
  const userId = req.session.user.id;
  const lecture = db.prepare(`
    SELECT lectures.*, subjects.name AS subject_name
    FROM lectures JOIN subjects ON subjects.id = lectures.subject_id
    WHERE lectures.id = ? AND lectures.user_id = ?
  `).get(req.params.id, userId);
  if (!lecture) return res.status(404).render('404', { title: 'Not found' });
  const flashcards = db.prepare('SELECT * FROM flashcards WHERE lecture_id = ? AND user_id = ?').all(lecture.id, userId);
  const quizzes = db.prepare('SELECT * FROM quizzes WHERE lecture_id = ? AND user_id = ?').all(lecture.id, userId);

  let out = `A+ Study Report\n================\nSubject: ${lecture.subject_name}\nLecture: ${lecture.title}\nDate: ${lecture.created_at}\n\nSummary\n-------\n${lecture.summary || ''}\n\nFlashcards\n----------\n`;
  flashcards.forEach((f, i) => { out += `${i+1}. Q: ${f.front}\n   A: ${f.back}\n`; });
  out += `\nQuiz Questions\n--------------\n`;
  quizzes.forEach((q, i) => { out += `${i+1}. ${q.question}\n   A) ${q.option_a}\n   B) ${q.option_b}\n   C) ${q.option_c}\n   D) ${q.option_d}\n   Correct: ${q.correct_option}\n`; });
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="lecture-${lecture.id}-report.txt"`);
  res.send(out);
});

module.exports = router;

