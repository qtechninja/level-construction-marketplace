const db = require('../db');

function getByJob(jobId) {
  return db
    .prepare(
      `SELECT m.*, u.name AS senderName, u.role AS senderRole
       FROM messages m
       JOIN users u ON u.id = m.senderId
       WHERE m.jobId = ?
       ORDER BY m.createdAt ASC`
    )
    .all(jobId);
}

function create({ jobId, senderId, body }) {
  const info = db
    .prepare(
      `INSERT INTO messages (jobId, senderId, body)
       VALUES (?, ?, ?)`
    )
    .run(jobId, senderId, body);
  return db
    .prepare(
      `SELECT m.*, u.name AS senderName, u.role AS senderRole
       FROM messages m
       JOIN users u ON u.id = m.senderId
       WHERE m.id = ?`
    )
    .get(info.lastInsertRowid);
}

module.exports = { getByJob, create };
