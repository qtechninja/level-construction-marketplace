const db = require('../db');

function getAll() {
  return db.prepare('SELECT * FROM users ORDER BY name ASC').all();
}

function getById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

function create({ name, role, trade, location, bio }) {
  const info = db
    .prepare(
      `INSERT INTO users (name, role, trade, location, bio)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(name, role, trade || null, location || null, bio || null);
  return getById(info.lastInsertRowid);
}

module.exports = { getAll, getById, create };
