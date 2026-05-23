function enrichMessage(db, msg) {
  if (!msg) return null;
  const sender = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(msg.senderId);
  return { ...msg, sender };
}

function getByJobId(db, jobId) {
  const msgs = db.prepare('SELECT * FROM messages WHERE jobId = ? ORDER BY createdAt ASC').all(jobId);
  return msgs.map(m => enrichMessage(db, m));
}

function create(db, { jobId, senderId, body, attachmentUrl }) {
  const info = db.prepare(`
    INSERT INTO messages (jobId, senderId, body, attachmentUrl)
    VALUES (?, ?, ?, ?)
  `).run(jobId, senderId, body, attachmentUrl || null);
  const msg = db.prepare('SELECT * FROM messages WHERE id = ?').get(info.lastInsertRowid);
  return enrichMessage(db, msg);
}

module.exports = { getByJobId, create };
