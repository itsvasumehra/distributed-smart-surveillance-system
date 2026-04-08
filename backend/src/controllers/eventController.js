const Event = require('../models/Event');

/**
 * POST /events
 * Receives an event from an edge device, persists it to MongoDB,
 * and broadcasts it to all connected WebSocket clients.
 *
 * Expected body:
 * {
 *   "device_id": "CAM-001",
 *   "event_type": "motion_detected",
 *   "timestamp": "2024-07-20T10:00:00Z",   // optional
 *   "metadata": { "confidence": 0.95, "zone": "entrance", "severity": "high" } // optional
 * }
 */
const createEvent = async (req, res) => {
  try {
    const { device_id, event_type, timestamp, metadata } = req.body;

    // --- Validation ---
    if (!device_id || !event_type) {
      return res.status(400).json({
        success: false,
        message: 'device_id and event_type are required fields.',
      });
    }

    // --- Persist to MongoDB ---
    const newEvent = await Event.create({
      device_id,
      event_type,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      metadata,
    });

    // --- Real-time broadcast via Socket.io ---
    // `req.io` is injected by middleware so controllers stay decoupled from socket logic
    if (req.io) {
      req.io.emit('new_event', newEvent); // Broadcast to ALL connected clients
      console.log(`📡 Event broadcast to clients: [${device_id}] ${event_type}`);
    }

    return res.status(201).json({
      success: true,
      data: newEvent,
    });
  } catch (error) {
    // Handle Mongoose validation errors gracefully
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    console.error('createEvent error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * GET /events
 * Returns a paginated, filterable list of events from the database.
 *
 * Query params (all optional):
 *  - device_id     Filter by device
 *  - event_type    Filter by event type
 *  - limit         Max records to return (default: 50)
 *  - page          Page number for pagination (default: 1)
 */
const getEvents = async (req, res) => {
  try {
    const { device_id, event_type, limit = 50, page = 1 } = req.query;
    const filter = {};

    if (device_id) filter.device_id = device_id;
    if (event_type) filter.event_type = event_type;

    const limitNum = Math.min(parseInt(limit, 10), 200); // Cap at 200 records
    const skip = (parseInt(page, 10) - 1) * limitNum;

    const [events, total] = await Promise.all([
      Event.find(filter).sort({ timestamp: -1 }).skip(skip).limit(limitNum),
      Event.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: parseInt(page, 10),
      limit: limitNum,
      data: events,
    });
  } catch (error) {
    console.error('getEvents error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * GET /events/stats
 * Returns aggregate statistics: total events per device and per event type.
 * Useful for dashboard summary panels.
 */
const getStats = async (req, res) => {
  try {
    const [byDevice, byType] = await Promise.all([
      Event.aggregate([{ $group: { _id: '$device_id', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Event.aggregate([{ $group: { _id: '$event_type', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    ]);

    return res.status(200).json({
      success: true,
      data: { byDevice, byType },
    });
  } catch (error) {
    console.error('getStats error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

module.exports = { createEvent, getEvents, getStats };
