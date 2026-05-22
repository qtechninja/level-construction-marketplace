const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/stats — dashboard metrics
router.get('/', (req, res) => {
  try {
    const totalJobs = db.prepare('SELECT COUNT(*) AS n FROM jobs').get().n;
    const openJobs = db.prepare("SELECT COUNT(*) AS n FROM jobs WHERE status = 'open'").get().n;
    const totalBids = db.prepare('SELECT COUNT(*) AS n FROM bids').get().n;
    const professionals = db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'engineer'").get().n;

    res.json({
      data: { totalJobs, openJobs, totalBids, professionals },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load stats' });
  }
});

module.exports = router;
