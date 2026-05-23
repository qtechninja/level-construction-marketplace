const express = require('express');
const { requireAuth } = require('../middleware/auth');
const users = require('../models/users');
const bids = require('../models/bids');

const router = express.Router();

router.get('/me', requireAuth, (req, res) => {
  try {
    const db = req.app.locals.db;
    const user = users.getById(db, req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const stats = users.getUserStats(db, req.user.id);
    res.json({ data: { ...user, stats } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const user = users.getById(db, req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const stats = users.getUserStats(db, req.params.id);
    const userBids = bids.getByBidderId(db, req.params.id);
    res.json({ data: { ...user, stats, bids: userBids } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

router.put('/me', requireAuth, (req, res) => {
  try {
    const { name, role, skills, bio } = req.body;
    if (!name || !role) {
      return res.status(400).json({ error: 'Name and role are required' });
    }
    const db = req.app.locals.db;
    const user = users.update(db, req.user.id, { name, role, skills: skills || [], bio: bio || '' });
    res.json({ data: user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

module.exports = router;
