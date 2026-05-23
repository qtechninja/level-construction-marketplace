const express = require('express');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const jobs = require('../models/jobs');
const bids = require('../models/bids');
const messages = require('../models/messages');

const router = express.Router();

// GET /api/jobs
router.get('/', (req, res) => {
  try {
    const { trade, city, status } = req.query;
    const db = req.app.locals.db;
    const data = jobs.getAll(db, { trade, city, status });
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// POST /api/jobs
router.post('/', requireAuth, (req, res) => {
  try {
    const { title, description, trade, city, budgetMin, budgetMax, deadline } = req.body;
    if (!title || !description || !trade || !city || !budgetMin || !budgetMax || !deadline) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    if (Number(budgetMin) >= Number(budgetMax)) {
      return res.status(400).json({ error: 'Budget minimum must be less than maximum' });
    }
    const db = req.app.locals.db;
    const job = jobs.create(db, {
      ownerId: req.user.id,
      title, description, trade, city,
      budgetMin: Number(budgetMin),
      budgetMax: Number(budgetMax),
      deadline,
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
    const db = req.app.locals.db;
    const job = jobs.getById(db, req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json({ data: job });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch job' });
  }
});

// GET /api/jobs/:id/bids
router.get('/:id/bids', (req, res) => {
  try {
    const db = req.app.locals.db;
    const job = jobs.getById(db, req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    const data = bids.getByJobId(db, req.params.id);
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bids' });
  }
});

// POST /api/jobs/:id/bids
router.post('/:id/bids', requireAuth, (req, res) => {
  try {
    const { price, timeline, pitch } = req.body;
    if (!price || !timeline || !pitch) {
      return res.status(400).json({ error: 'Price, timeline, and pitch are required' });
    }
    if (Number(price) <= 0) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }

    const db = req.app.locals.db;
    const job = jobs.getById(db, req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    if (job.status !== 'open') return res.status(400).json({ error: 'This job is not accepting bids' });
    if (job.ownerId === req.user.id) return res.status(400).json({ error: 'You cannot bid on your own job' });

    const existing = db.prepare('SELECT id FROM bids WHERE jobId = ? AND bidderId = ?').get(req.params.id, req.user.id);
    if (existing) return res.status(409).json({ error: 'You have already submitted a bid for this job' });

    const bid = bids.create(db, {
      jobId: Number(req.params.id),
      bidderId: req.user.id,
      price: Number(price),
      timeline,
      pitch,
    });
    res.status(201).json({ data: bid });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit bid' });
  }
});

// PATCH /api/jobs/:id/bids/:bidId/accept
router.patch('/:id/bids/:bidId/accept', requireAuth, (req, res) => {
  try {
    const db = req.app.locals.db;
    const job = jobs.getById(db, req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    if (job.ownerId !== req.user.id) return res.status(403).json({ error: 'Only the job owner can accept bids' });

    const bid = bids.getById(db, req.params.bidId);
    if (!bid || bid.jobId !== Number(req.params.id)) return res.status(404).json({ error: 'Bid not found' });

    const accepted = bids.accept(db, req.params.bidId);
    jobs.updateStatus(db, req.params.id, 'active');
    res.json({ data: accepted });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to accept bid' });
  }
});

// GET /api/jobs/:id/messages
router.get('/:id/messages', requireAuth, (req, res) => {
  try {
    const db = req.app.locals.db;
    const job = jobs.getById(db, req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const acceptedBid = bids.getAcceptedBid(db, req.params.id);
    if (!acceptedBid) return res.status(403).json({ error: 'Project room is only available once a bid has been accepted' });

    const data = messages.getByJobId(db, req.params.id);
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// POST /api/jobs/:id/messages
router.post('/:id/messages', requireAuth, (req, res) => {
  try {
    const { body, attachmentUrl } = req.body;
    if (!body || !body.trim()) {
      return res.status(400).json({ error: 'Message body is required' });
    }

    const db = req.app.locals.db;
    const job = jobs.getById(db, req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const acceptedBid = bids.getAcceptedBid(db, req.params.id);
    if (!acceptedBid) return res.status(403).json({ error: 'Project room is only available once a bid has been accepted' });

    const isParticipant = job.ownerId === req.user.id || acceptedBid.bidderId === req.user.id;
    if (!isParticipant) return res.status(403).json({ error: 'You are not a participant in this project' });

    const message = messages.create(db, {
      jobId: Number(req.params.id),
      senderId: req.user.id,
      body: body.trim(),
      attachmentUrl: attachmentUrl || null,
    });
    res.status(201).json({ data: message });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

module.exports = router;
