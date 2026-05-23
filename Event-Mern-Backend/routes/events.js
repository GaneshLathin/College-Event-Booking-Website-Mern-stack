const express = require('express');
const Event = require('../models/Event');

const router = express.Router();

// GET /api/events - Retrieve all events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({});
    return res.status(200).json(events);
  } catch (error) {
    console.error('🔴 Get events error:', error);
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
