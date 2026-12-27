/**
 * Small compatibility wrapper around Node's built-in node:sqlite (DatabaseSync)
 * to match the subset of the better-sqlite3 API used by this project.
 */
const { DatabaseSync } = require('node:sqlite');

class Statement {
  constructor(stmt) { this._stmt = stmt; }
  run(...params) {
    const r = this._stmt.run(...normalize(params));
    // better-sqlite3 returns { changes, lastInsertRowid }
    return { changes: Number(r.changes), lastInsertRowid: r.lastInsertRowid };
  }
  get(...params) {
    return this._stmt.get(...normalize(params));
  }
  all(...params) {
    return this._stmt.all(...normalize(params));
  }
}

function normalize(params) {
  // better-sqlite3 takes (a,b,c) or ({named}) or ([a,b]) - we only use positional
  if (params.length === 1 && Array.isArray(params[0])) return params[0];
  return params;
}

class Database {
  constructor(filename) {
    this._db = new DatabaseSync(filename);
  }
  pragma(str) {
    return this._db.exec(`PRAGMA ${str}`);
  }
  exec(sql) {
    return this._db.exec(sql);
  }
  prepare(sql) {
    return new Statement(this._db.prepare(sql));
  }
  transaction(fn) {
    return (...args) => {
      this._db.exec('BEGIN');
      try {
        const result = fn(...args);
        this._db.exec('COMMIT');
        return result;
      } catch (err) {
        try { this._db.exec('ROLLBACK'); } catch (_) {}
        throw err;
      }
    };
  }
  close() {
    return this._db.close();
  }
}

module.exports = Database;
