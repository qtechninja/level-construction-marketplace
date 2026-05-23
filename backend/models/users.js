function getById(db, id) {
  const user = db.prepare('SELECT id, name, email, role, skills, bio, projectCount, createdAt FROM users WHERE id = ?').get(id);
  if (!user) return null;
  user.skills = JSON.parse(user.skills || '[]');
  return user;
}

function getByEmail(db, email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function create(db, { name, email, passwordHash, role, skills = [], bio = '' }) {
  const info = db.prepare(`
    INSERT INTO users (name, email, passwordHash, role, skills, bio)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, email, passwordHash, role, JSON.stringify(skills), bio);
  return getById(db, info.lastInsertRowid);
}

function update(db, id, { name, role, skills, bio }) {
  db.prepare(`
    UPDATE users SET name = ?, role = ?, skills = ?, bio = ? WHERE id = ?
  `).run(name, role, JSON.stringify(skills || []), bio, id);
  return getById(db, id);
}

function getUserStats(db, id) {
  const jobCount = db.prepare('SELECT COUNT(*) as count FROM jobs WHERE ownerId = ?').get(id);
  const bidCount = db.prepare('SELECT COUNT(*) as count FROM bids WHERE bidderId = ?').get(id);
  const acceptedBids = db.prepare("SELECT COUNT(*) as count FROM bids WHERE bidderId = ? AND status = 'accepted'").get(id);
  return {
    jobsPosted: jobCount.count,
    bidsSubmitted: bidCount.count,
    bidsAccepted: acceptedBids.count,
  };
}

module.exports = { getById, getByEmail, create, update, getUserStats };
