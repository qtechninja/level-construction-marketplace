const express = require('express');
const router = express.Router();
const Users = require('../models/users');
const Jobs = require('../models/jobs');
const Bids = require('../models/bids');

// GET /api/profiles — list all users (optional ?role=&trade=&location=&search=)
router.get('/', (req, res) => {
  try {
    const { role, trade, location, search } = req.query;
    let users = Users.getAll();
    if (role) users = users.filter((u) => u.role === role);
    if (trade) users = users.filter((u) => u.trade === trade);
    if (location) {
      const q = location.toLowerCase();
      users = users.filter((u) => (u.location || '').toLowerCase().includes(q));
    }
    if (search) {
      const q = search.toLowerCase();
      users = users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          (u.trade || '').toLowerCase().includes(q) ||
          (u.bio || '').toLowerCase().includes(q)
      );
    }
    res.json({ data: users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load profiles' });
  }
});

// GET /api/profiles/:id — profile plus their posted jobs (contractor) or bids (engineer)
router.get('/:id', (req, res) => {
  try {
    const user = Users.getById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Profile not found' });

    const jobs = Jobs.getAll().filter((j) => j.userId === user.id);
    const bids = Bids.getByUser(user.id);

    res.json({ data: { ...user, jobs, bids } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load profile' });
  }
});

module.exports = router;
