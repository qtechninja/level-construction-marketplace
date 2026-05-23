function enrichBid(db, bid) {
  if (!bid) return null;
  const bidder = db.prepare('SELECT id, name, role, skills, bio, projectCount FROM users WHERE id = ?').get(bid.bidderId);
  if (bidder) bidder.skills = JSON.parse(bidder.skills || '[]');
  return { ...bid, bidder };
}

function getByJobId(db, jobId) {
  const bids = db.prepare('SELECT * FROM bids WHERE jobId = ? ORDER BY price ASC').all(jobId);
  return bids.map(b => enrichBid(db, b));
}

function getById(db, id) {
  const bid = db.prepare('SELECT * FROM bids WHERE id = ?').get(id);
  return enrichBid(db, bid);
}

function getByBidderId(db, bidderId) {
  const bids = db.prepare('SELECT bids.*, jobs.title as jobTitle, jobs.city as jobCity, jobs.trade as jobTrade FROM bids JOIN jobs ON bids.jobId = jobs.id WHERE bids.bidderId = ? ORDER BY bids.createdAt DESC').all(bidderId);
  return bids;
}

function create(db, { jobId, bidderId, price, timeline, pitch }) {
  const info = db.prepare(`
    INSERT INTO bids (jobId, bidderId, price, timeline, pitch)
    VALUES (?, ?, ?, ?, ?)
  `).run(jobId, bidderId, price, timeline, pitch);
  return getById(db, info.lastInsertRowid);
}

function accept(db, bidId) {
  db.prepare("UPDATE bids SET status = 'accepted' WHERE id = ?").run(bidId);
  db.prepare("UPDATE bids SET status = 'rejected' WHERE id != ? AND jobId = (SELECT jobId FROM bids WHERE id = ?)").run(bidId, bidId);
  return getById(db, bidId);
}

function getAcceptedBid(db, jobId) {
  const bid = db.prepare("SELECT * FROM bids WHERE jobId = ? AND status = 'accepted'").get(jobId);
  return enrichBid(db, bid);
}

module.exports = { getByJobId, getById, getByBidderId, create, accept, getAcceptedBid };
