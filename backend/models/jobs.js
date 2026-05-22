const db = require('../db');

// Returns jobs joined with the posting user's name/role, with optional filters.
function getAll({ trade, location, status, search } = {}) {
  let sql = `
    SELECT j.*, u.name AS userName, u.role AS userRole,
           (SELECT COUNT(*) FROM bids b WHERE b.jobId = j.id) AS bidCount
    FROM jobs j
    JOIN users u ON u.id = j.userId
    WHERE 1 = 1`;
  const params = [];

  if (trade) {
    sql += ' AND j.trade = ?';
    params.push(trade);
  }
  if (location) {
    sql += ' AND j.location LIKE ?';
    params.push(`%${location}%`);
  }
  if (status) {
    sql += ' AND j.status = ?';
    params.push(status);
  }
  if (search) {
    sql += ' AND (j.title LIKE ? OR j.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  sql += ' ORDER BY j.createdAt DESC';
  return db.prepare(sql).all(...params);
}

function getById(id) {
  return db
    .prepare(
      `SELECT j.*, u.name AS userName, u.role AS userRole, u.location AS userLocation
       FROM jobs j
       JOIN users u ON u.id = j.userId
       WHERE j.id = ?`
    )
    .get(id);
}

function create({ userId, title, description, trade, budget, location }) {
  const info = db
    .prepare(
      `INSERT INTO jobs (userId, title, description, trade, budget, location, status)
       VALUES (?, ?, ?, ?, ?, ?, 'open')`
    )
    .run(userId, title, description, trade, budget, location);
  return getById(info.lastInsertRowid);
}

function updateStatus(id, status) {
  db.prepare('UPDATE jobs SET status = ? WHERE id = ?').run(status, id);
  return getById(id);
}

// Distinct trades and locations for filter dropdowns.
function getFilters() {
  const trades = db
    .prepare('SELECT DISTINCT trade FROM jobs ORDER BY trade ASC')
    .all()
    .map((r) => r.trade);
  const locations = db
    .prepare('SELECT DISTINCT location FROM jobs ORDER BY location ASC')
    .all()
    .map((r) => r.location);
  return { trades, locations };
}

module.exports = { getAll, getById, create, updateStatus, getFilters };
