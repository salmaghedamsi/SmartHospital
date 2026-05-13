const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./db/patient.db');

// création table si elle n'existe pas
db.run(`
  CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    age INTEGER,
    gender TEXT
  )
`);

module.exports = db;