const path = require('path');
const Database = require('./sqlite');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'aplus.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function safeAlter(sql) {
  try { db.exec(sql); } catch (e) { /* ignore if column already exists */ }
}

function init() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS lectures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      summary TEXT DEFAULT '',
      file_name TEXT DEFAULT '',
      file_path TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quizzes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lecture_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      question TEXT NOT NULL,
      option_a TEXT NOT NULL,
      option_b TEXT NOT NULL,
      option_c TEXT NOT NULL,
      option_d TEXT NOT NULL,
      correct_option TEXT NOT NULL CHECK(correct_option IN ('A','B','C','D')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS flashcards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lecture_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      front TEXT NOT NULL,
      back TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Safe migrations for existing databases
  safeAlter("ALTER TABLE lectures ADD COLUMN file_name TEXT DEFAULT ''");
  safeAlter("ALTER TABLE lectures ADD COLUMN file_path TEXT DEFAULT ''");

  // Seed admin
  const admin = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@aplus.local');
  if (!admin) {
    const hash = bcrypt.hashSync('Admin123!', 10);
    db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run('Admin', 'admin@aplus.local', hash, 'admin');
  }

  // Seed a demo user + IT sample data
  const demo = db.prepare('SELECT id FROM users WHERE email = ?').get('student@aplus.local');
  if (!demo) {
    const hash = bcrypt.hashSync('Student123!', 10);
    const info = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run('Demo Student', 'student@aplus.local', hash, 'user');
    const userId = info.lastInsertRowid;
    const seedSubjects = [
      ['Operating Systems', 'Processes, memory, file systems, and concurrency'],
      ['Cyber & Information Security', 'Threats, cryptography, and network defense'],
      ['Advanced Computer Networks', 'Routing, protocols, and network architecture'],
      ['Introduction to Web Technologies', 'HTML, CSS, JavaScript, and the web platform'],
      ['Project Management', 'Planning, scheduling, risk, and agile delivery'],
    ];
    const insSub = db.prepare('INSERT INTO subjects (user_id, name, description) VALUES (?, ?, ?)');
    let webSubjectId = null;
    for (const [name, description] of seedSubjects) {
      const s = insSub.run(userId, name, description);
      if (name === 'Introduction to Web Technologies') webSubjectId = s.lastInsertRowid;
    }
    const subId = webSubjectId;
    const lec = db.prepare('INSERT INTO lectures (subject_id, user_id, title, content, summary) VALUES (?, ?, ?, ?, ?)')
      .run(subId, userId, 'Web Basics', 'HTML defines the structure of a web page. CSS controls the presentation and layout. JavaScript adds interactivity in the browser. A web server delivers these files over HTTP to the client browser.', 'HTML structures pages, CSS styles them, JavaScript adds interactivity, and HTTP delivers files from server to browser.');
    const lecId = lec.lastInsertRowid;
    db.prepare(`INSERT INTO quizzes (lecture_id, user_id, question, option_a, option_b, option_c, option_d, correct_option)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(lecId, userId, 'Which technology defines the structure of a web page?', 'CSS', 'HTML', 'SQL', 'HTTP', 'B');
    db.prepare(`INSERT INTO quizzes (lecture_id, user_id, question, option_a, option_b, option_c, option_d, correct_option)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(lecId, userId, 'Which technology adds interactivity in the browser?', 'HTML', 'CSS', 'JavaScript', 'FTP', 'C');
    db.prepare('INSERT INTO flashcards (lecture_id, user_id, front, back) VALUES (?, ?, ?, ?)')
      .run(lecId, userId, 'HTML', 'Defines the structure of a web page.');
    db.prepare('INSERT INTO flashcards (lecture_id, user_id, front, back) VALUES (?, ?, ?, ?)')
      .run(lecId, userId, 'CSS', 'Controls presentation and layout.');
  }
}

module.exports = { db, init };
