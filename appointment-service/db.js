const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./appointment.db", (err) => {
  if (err) {
    console.error("Erreur DB:", err.message);
  } else {
    console.log("Connected to SQLite database (Appointments)");
  }
});

db.run(`
  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patientId INTEGER NOT NULL,
    doctorId INTEGER NOT NULL,
    date TEXT NOT NULL,
    status TEXT DEFAULT 'Confirmed'
  )
`);

module.exports = db;
