const express = require('express');
const router = express.Router();
const { createEvent, getEvents, getStats } = require('../controllers/eventController');

// GET  /api/events/stats  → aggregate statistics (must appear BEFORE /:id routes)
router.get('/stats', getStats);

// GET  /api/events        → fetch all events (supports ?device_id, ?event_type, ?limit, ?page)
router.get('/', getEvents);

// POST /api/events        → receive a new event from an edge device
router.post('/', createEvent);

module.exports = router;
