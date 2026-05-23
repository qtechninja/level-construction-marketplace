function enrichJob(db, job) {
  if (!job) return null;
  const owner = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(job.ownerId);
  const bidStats = db.prepare('SELECT COUNT(*) as bidCount, MIN(price) as lowestBid FROM bids WHERE jobId = ?').get(job.id);
  return { ...job, owner, bidCount: bidStats.bidCount, lowestBid: bidStats.lowestBid };
}

function getAll(db, { trade, city, status } = {}) {
  let query = 'SELECT * FROM jobs WHERE 1=1';
  const params = [];
  if (trade) { query += ' AND trade = ?'; params.push(trade); }
  if (city) { query += ' AND city LIKE ?'; params.push(`%${city}%`); }
  if (status) { query += ' AND status = ?'; params.push(status); }
  query += ' ORDER BY createdAt DESC';
  const jobs = db.prepare(query).all(...params);
  return jobs.map(j => enrichJob(db, j));
}

function getById(db, id) {
  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id);
  return enrichJob(db, job);
}

function create(db, { ownerId, title, description, trade, city, budgetMin, budgetMax, deadline }) {
  const info = db.prepare(`
    INSERT INTO jobs (ownerId, title, description, trade, city, budgetMin, budgetMax, deadline)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(ownerId, title, description, trade, city, budgetMin, budgetMax, deadline);
  return getById(db, info.lastInsertRowid);
}

function updateStatus(db, id, status) {
  db.prepare('UPDATE jobs SET status = ? WHERE id = ?').run(status, id);
  return getById(db, id);
}

module.exports = { getAll, getById, create, updateStatus };
