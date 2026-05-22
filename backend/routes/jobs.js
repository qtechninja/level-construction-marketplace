const express = require('express');
const router = express.Router();
const Jobs = require('../models/jobs');
const Bids = require('../models/bids');
const Messages = require('../models/messages');
const Users = require('../models/users');

// GET /api/jobs — list with optional ?trade=&location=&status=&search=
router.get('/', (req, res) => {
  try {
    const { trade, location, status, search } = req.query;
    const jobs = Jobs.getAll({ trade, location, status, search });
    res.json({ data: jobs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load jobs' });
  }
});

// GET /api/jobs/filters — distinct trades/locations for filter UI
router.get('/filters', (req, res) => {
  try {
    res.json({ data: Jobs.getFilters() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load filters' });
  }
});

// POST /api/jobs — create a job
router.post('/', (req, res) => {
  try {
    const { userId, title, description, trade, budget, location } = req.body;
    const errors = {};
    if (!userId) errors.userId = 'Please choose who is posting this job';
    if (!title || !title.trim()) errors.title = 'Title is required';
    if (!description || !description.trim()) errors.description = 'Description is required';
    if (!trade || !trade.trim()) errors.trade = 'Trade is required';
    if (!location || !location.trim()) errors.location = 'Location is required';
    const budgetNum = Number(budget);
    if (!budget || Number.isNaN(budgetNum) || budgetNum <= 0) {
      errors.budget = 'Budget must be a positive number';
    }
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: 'Validation failed', fields: errors });
    }

    const poster = Users.getById(userId);
    if (!poster) return res.status(400).json({ error: 'Poster not found' });

    const job = Jobs.create({
      userId,
      title: title.trim(),
      description: description.trim(),
      trade: trade.trim(),
      budget: Math.round(budgetNum),
      location: location.trim(),
    });
    res.status(201).json({ data: job });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

// GET /api/jobs/:id
router.get('/:id', (req, res) => {
  try {
    const job = Jobs.getById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json({ data: job });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load job' });
  }
});

// GET /api/jobs/:id/bids
router.get('/:id/bids', (req, res) => {
  try {
    const job = Jobs.getById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json({ data: Bids.getByJob(req.params.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load bids' });
  }
});

// POST /api/jobs/:id/bids
router.post('/:id/bids', (req, res) => {
  try {
    const job = Jobs.getById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    if (job.status !== 'open') {
      return res.status(400).json({ error: 'This job is no longer accepting bids' });
    }

    const { userId, amount, timeline, note } = req.body;
    const errors = {};
    if (!userId) errors.userId = 'Please choose who is bidding';
    const amountNum = Number(amount);
    if (!amount || Number.isNaN(amountNum) || amountNum <= 0) {
      errors.amount = 'Amount must be a positive number';
    }
    if (!timeline || !timeline.trim()) errors.timeline = 'Timeline is required';
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: 'Validation failed', fields: errors });
    }

    const bidder = Users.getById(userId);
    if (!bidder) return res.status(400).json({ error: 'Bidder not found' });
    if (Number(userId) === job.userId) {
      return res.status(400).json({ error: 'You cannot bid on your own job' });
    }

    const bid = Bids.create({
      jobId: req.params.id,
      userId,
      amount: Math.round(amountNum),
      timeline: timeline.trim(),
      note: note ? note.trim() : null,
    });
    res.status(201).json({ data: bid });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit bid' });
  }
});

// GET /api/jobs/:id/messages
router.get('/:id/messages', (req, res) => {
  try {
    const job = Jobs.getById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json({ data: Messages.getByJob(req.params.id) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load messages' });
  }
});

// POST /api/jobs/:id/messages
router.post('/:id/messages', (req, res) => {
  try {
    const job = Jobs.getById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const { senderId, body } = req.body;
    const errors = {};
    if (!senderId) errors.senderId = 'Sender is required';
    if (!body || !body.trim()) errors.body = 'Message cannot be empty';
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: 'Validation failed', fields: errors });
    }

    const sender = Users.getById(senderId);
    if (!sender) return res.status(400).json({ error: 'Sender not found' });

    const message = Messages.create({
      jobId: req.params.id,
      senderId,
      body: body.trim(),
    });
    res.status(201).json({ data: message });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

module.exports = router;
