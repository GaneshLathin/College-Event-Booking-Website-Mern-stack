const express = require('express');
const mongoose = require('mongoose');
const EventRegistration = require('../models/EventRegistration');
const Event = require('../models/Event');
const { protect, isStudentOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Apply protect middleware globally to registrations routes (except GET /:id which is public/auth but let's check)
// Actually in Spring Boot SecurityConfig:
// "/api/registrations/**" is allowed for STUDENT or ADMIN roles
// Let's use protect and isStudentOrAdmin as global middleware for these routes
router.use(protect, isStudentOrAdmin);

// 1. POST /api/registrations - Register for Event
router.post('/', async (req, res) => {
  const { eventId, teamMembers } = req.body;
  const userEmail = req.user.email;

  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    return res.status(404).send('Event not found.');
  }

  try {
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).send('Event not found.');
    }

    if (event.registrationClosed) {
      return res.status(400).send('Registration is closed for this event.');
    }

    // Check if the user is already registered for this event (email in teamMembers array)
    const existingRegistration = await EventRegistration.findOne({
      eventId,
      'teamMembers.email': userEmail
    });

    if (existingRegistration) {
      return res.status(409).send('Already registered for this event.');
    }

    // Validate team size
    if (!teamMembers || teamMembers.length !== event.teamSize) {
      return res.status(400).send('Incorrect number of team members.');
    }

    // Inject logged-in user's email into the first team member
    if (teamMembers.length > 0) {
      teamMembers[0].email = userEmail;
    }

    const { paymentId, orderId, paymentStatus } = req.body;

    const registration = new EventRegistration({
      eventId,
      teamMembers,
      paymentId: paymentId || '',
      orderId: orderId || '',
      paymentStatus: paymentStatus || 'CREATED'
    });

    const saved = await registration.save();
    
    // Map _id to id for frontend compatibility
    const responseObj = saved.toObject();
    responseObj.id = saved._id.toString();

    return res.status(200).json(responseObj);

  } catch (error) {
    console.error('🔴 Registration error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 2. GET /api/registrations/event/:eventId - Get registrations for a specific event
router.get('/event/:eventId', async (req, res) => {
  const { eventId } = req.params;

  try {
    const registrations = await EventRegistration.find({ eventId });
    const mapped = registrations.map(reg => {
      const obj = reg.toObject();
      obj.id = reg._id.toString();
      return obj;
    });
    return res.status(200).json(mapped);
  } catch (error) {
    console.error('🔴 Get registrations by event error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 3. GET /api/registrations - Get all registrations (Admin use)
router.get('/', async (req, res) => {
  try {
    const registrations = await EventRegistration.find({});
    const mapped = registrations.map(reg => {
      const obj = reg.toObject();
      obj.id = reg._id.toString();
      return obj;
    });
    return res.status(200).json(mapped);
  } catch (error) {
    console.error('🔴 Get all registrations error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 4. GET /api/registrations/user - Get registered events for the logged-in user
router.get('/user', async (req, res) => {
  const userEmail = req.user.email;

  try {
    const registrations = await EventRegistration.find({
      'teamMembers.email': userEmail
    });

    const events = [];
    for (const reg of registrations) {
      const ev = await Event.findById(reg.eventId);
      if (ev) {
        events.push({
          id: ev._id.toString(),
          title: ev.title,
          description: ev.description,
          startTime: ev.startTime,
          endTime: ev.endTime,
          rulesAndRegulations: ev.rulesAndRegulations,
          image: ev.image
        });
      }
    }

    return res.status(200).json(events);
  } catch (error) {
    console.error('🔴 Get user registrations error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 5. GET /api/registrations/user/with-team - Get registered events + team details for the logged-in user
router.get('/user/with-team', async (req, res) => {
  const userEmail = req.user.email;

  try {
    const registrations = await EventRegistration.find({
      'teamMembers.email': userEmail
    });

    const events = [];
    for (const reg of registrations) {
      const ev = await Event.findById(reg.eventId);
      if (ev) {
        events.push({
          eventId: ev._id.toString(),
          title: ev.title,
          description: ev.description,
          date: ev.date,
          startTime: ev.startTime,
          endTime: ev.endTime,
          rulesAndRegulations: ev.rulesAndRegulations,
          image: ev.image,
          teamSize: ev.teamSize,
          teamMembers: reg.teamMembers
        });
      }
    }

    return res.status(200).json(events);
  } catch (error) {
    console.error('🔴 Get user registrations with team error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 6. GET /api/registrations/all-registered-events - Get all registered events with team details
router.get('/all-registered-events', async (req, res) => {
  try {
    const registrations = await EventRegistration.find({});

    const response = [];
    for (const reg of registrations) {
      const ev = await Event.findById(reg.eventId);
      if (ev) {
        const teamMemberNames = reg.teamMembers.map(tm => tm.name);
        const teamMemberPhones = reg.teamMembers.map(tm => tm.phone);
        const leaderEmail = reg.teamMembers.length > 0 ? reg.teamMembers[0].email : null;

        response.push({
          eventName: ev.title,
          teamMemberNames,
          leaderEmail,
          teamMemberPhones
        });
      }
    }

    return res.status(200).json(response);
  } catch (error) {
    console.error('🔴 Get all registered events with team error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 7. GET /api/registrations/:id - Compatibility Endpoint: Get EVENT by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).send('Event not found.');
  }

  try {
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).send('Event not found.');
    }
    
    // Map _id to id for frontend compatibility
    const eventObj = event.toObject();
    eventObj.id = event._id.toString();

    return res.status(200).json(eventObj);
  } catch (error) {
    console.error('🔴 Get event compatibility error:', error);
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
