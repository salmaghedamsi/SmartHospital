const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./doctor.db", (err) => {
  if (err) {
    console.error("Erreur DB:", err.message);
  } else {
    console.log("Connected to SQLite database");
  }
});

db.run(`
  CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    specialty TEXT,
    email TEXT
  )
`);

module.exports = db;