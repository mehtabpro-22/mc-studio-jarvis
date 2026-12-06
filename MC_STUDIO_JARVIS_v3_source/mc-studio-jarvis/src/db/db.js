const path = require('path');
const { app } = require('electron');
const Sqlite = require('better-sqlite3');

class Database {
  constructor() {
    const file = path.join(app.getPath('userData'), 'mcs-jarvis.db');
    this.conn = new Sqlite(file);
    this.conn.exec(`
      CREATE TABLE IF NOT EXISTS conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_text TEXT, reply_text TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY, value TEXT
      );
    `);
  }

  run(sql, params = []) {
    const stmt = this.conn.prepare(sql);
    if (sql.trim().toUpperCase().startsWith('SELECT')) return stmt.all(params);
    return stmt.run(params);
  }
}

module.exports = Database;
