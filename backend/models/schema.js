// Creates all database tables on startup. Idempotent.
function createTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      name      TEXT NOT NULL,
      role      TEXT NOT NULL CHECK (role IN ('contractor', 'engineer')),
      trade     TEXT,
      location  TEXT,
      bio       TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      userId      INTEGER NOT NULL,
      title       TEXT NOT NULL,
      description TEXT NOT NULL,
      trade       TEXT NOT NULL,
      budget      INTEGER NOT NULL,
      location    TEXT NOT NULL,
      status      TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'awarded', 'closed')),
      createdAt   TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS bids (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      jobId     INTEGER NOT NULL,
      userId    INTEGER NOT NULL,
      amount    INTEGER NOT NULL,
      timeline  TEXT NOT NULL,
      note      TEXT,
      status    TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (jobId) REFERENCES jobs(id),
      FOREIGN KEY (userId) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      jobId     INTEGER NOT NULL,
      senderId  INTEGER NOT NULL,
      body      TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (jobId) REFERENCES jobs(id),
      FOREIGN KEY (senderId) REFERENCES users(id)
    );
  `);
}

module.exports = { createTables };
