const db = require('../db');

// Bids for a job, joined with the bidder's profile info.
function getByJob(jobId) {
  return db
    .prepare(
      `SELECT b.*, u.name AS userName, u.trade AS userTrade,
              u.location AS userLocation, u.role AS userRole
       FROM bids b
       JOIN users u ON u.id = b.userId
       WHERE b.jobId = ?
       ORDER BY
         CASE b.status WHEN 'accepted' THEN 0 ELSE 1 END,
         b.createdAt ASC`
    )
    .all(jobId);
}

function getById(id) {
  return db.prepare('SELECT * FROM bids WHERE id = ?').get(id);
}

function create({ jobId, userId, amount, timeline, note }) {
  const info = db
    .prepare(
      `INSERT INTO bids (jobId, userId, amount, timeline, note, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`
    )
    .run(jobId, userId, amount, timeline, note || null);
  return getById(info.lastInsertRowid);
}

// Accept one bid: mark it accepted, reject siblings, mark the job awarded.
function accept(bidId) {
  const bid = getById(bidId);
  if (!bid) return null;

  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE bids SET status = 'rejected'
       WHERE jobId = ? AND id != ?`
    ).run(bid.jobId, bidId);
    db.prepare(`UPDATE bids SET status = 'accepted' WHERE id = ?`).run(bidId);
    db.prepare(`UPDATE jobs SET status = 'awarded' WHERE id = ?`).run(bid.jobId);
  });
  tx();

  return getById(bidId);
}

function countForUser(userId) {
  return db
    .prepare('SELECT COUNT(*) AS n FROM bids WHERE userId = ?')
    .get(userId).n;
}

function getByUser(userId) {
  return db
    .prepare(
      `SELECT b.*, j.title AS jobTitle, j.location AS jobLocation
       FROM bids b
       JOIN jobs j ON j.id = b.jobId
       WHERE b.userId = ?
       ORDER BY b.createdAt DESC`
    )
    .all(userId);
}

module.exports = { getByJob, getById, create, accept, countForUser, getByUser };
