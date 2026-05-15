const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./notification.db", (err) => {
  if (err) {
    console.error("Erreur DB:", err.message);
  } else {
    console.log("Connected to SQLite database (Notifications)");
  }
});

db.run(`
  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'in-app',
    status TEXT DEFAULT 'sent',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

module.exports = db;
