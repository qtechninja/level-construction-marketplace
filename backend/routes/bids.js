const express = require('express');
const router = express.Router();
const Bids = require('../models/bids');

// POST /api/bids/:id/accept — accept a bid (awards the job, rejects others)
router.post('/:id/accept', (req, res) => {
  try {
    const existing = Bids.getById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Bid not found' });
    if (existing.status === 'accepted') {
      return res.status(400).json({ error: 'This bid is already accepted' });
    }

    const bid = Bids.accept(req.params.id);
    res.json({ data: bid });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to accept bid' });
  }
});

module.exports = router;
