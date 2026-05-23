const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const Event = require('../models/Event');
const User = require('../models/User');
const EventRegistration = require('../models/EventRegistration');
const { protect, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Setup Multer (In-memory storage for file buffers)
const upload = multer({ storage: multer.memoryStorage() });

// Setup AWS S3 Client
const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

// Helper: Send Bulk Email
const sendBulkEmail = async (recipients, subject, messageBody) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    for (const toEmail of recipients) {
      const htmlContent = `
        <html>
          <body>
            <p>Hello,</p>
            <p>${messageBody}</p>
            <br/>
            <a href='https://maps.app.goo.gl/nkdCYpyUsCQmfrWP9?g_st=aw'>View Location</a>
            <p>Thanks,<br/>Eventor Team</p>
          </body>
        </html>
      `;

      await transporter.sendMail({
        from: `"${process.env.SENDER_NAME}" <${process.env.SENDER_EMAIL}>`,
        to: toEmail,
        subject: subject,
        html: htmlContent
      });
    }
  } catch (error) {
    console.error('🔴 Error sending bulk emails:', error.message);
  }
};

// Apply protect & isAdmin middleware globally to all routes in this file
router.use(protect, isAdmin);

// 1. POST /api/admin/events/ - Create Event
router.post('/', upload.single('image'), async (req, res) => {
  const {
    title,
    description,
    category,
    rulesAndRegulations,
    startTime,
    endTime,
    date,
    teamSize,
    registrationClosed
  } = req.body;

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image file is required.' });
    }

    // Upload file to AWS S3
    const filename = `${crypto.randomUUID()}_${req.file.originalname}`;
    const uploadParams = {
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: filename,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
      ACL: 'public-read'
    };

    const command = new PutObjectCommand(uploadParams);
    await s3Client.send(command);

    const imageUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${filename}`;

    // Create and save event
    const event = new Event({
      title,
      description,
      category,
      image: imageUrl,
      rulesAndRegulations,
      startTime,
      endTime,
      date,
      teamSize: parseInt(teamSize || '1'),
      registrationClosed: registrationClosed === 'true' || registrationClosed === true
    });

    const savedEvent = await event.save();

    // Find students interested in this category (case-insensitive query matching interest string in interests list)
    const interestedStudents = await User.find({
      role: 'STUDENT',
      interests: { $regex: new RegExp(`^${category}$`, 'i') }
    });

    if (interestedStudents.length > 0) {
      const recipientEmails = [...new Set(interestedStudents.map(student => student.email))];

      const emailSubject = `New Event: ${savedEvent.title}`;
      const emailBody = `Hello, we noticed you're interested in ${category}. A new event "${savedEvent.title}" has been created. Check it out!`;

      // Async bulk emailing to avoid blocking the API response
      sendBulkEmail(recipientEmails, emailSubject, emailBody);
    }

    // Convert Mongoose _id to virtual id for frontend compatibility
    const responseEvent = savedEvent.toObject();
    responseEvent.id = savedEvent._id.toString();

    return res.status(200).json(responseEvent);

  } catch (error) {
    console.error('🔴 Create event error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 2. GET /api/admin/events/ - Get all events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({});
    // Map _id to id for client consistency
    const mapped = events.map(ev => {
      const obj = ev.toObject();
      obj.id = ev._id.toString();
      return obj;
    });
    return res.status(200).json(mapped);
  } catch (error) {
    console.error('🔴 Admin get events error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 3. DELETE /api/admin/events/:id - Delete event
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).send('Event not found.');
  }

  try {
    const deleted = await Event.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).send('Event not found.');
    }
    return res.status(200).send('Event deleted.');
  } catch (error) {
    console.error('🔴 Delete event error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 4. PUT /api/admin/events/:id - Update Event
router.put('/:id', upload.single('image'), async (req, res) => {
  const { id } = req.params;
  const {
    title,
    description,
    category,
    rulesAndRegulations,
    startTime,
    endTime,
    date,
    teamSize,
    registrationClosed
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).send('Event not found.');
  }

  try {
    const event = await Event.findById(id);
    if (!event) {
      return res.status(404).send('Event not found.');
    }

    event.title = title;
    event.description = description;
    event.category = category;
    event.rulesAndRegulations = rulesAndRegulations;
    event.startTime = startTime;
    event.endTime = endTime;
    event.date = date;
    event.teamSize = parseInt(teamSize || '1');
    event.registrationClosed = registrationClosed === 'true' || registrationClosed === true;

    // Handle optional new image upload
    if (req.file) {
      const filename = `${crypto.randomUUID()}_${req.file.originalname}`;
      const uploadParams = {
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: filename,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
        ACL: 'public-read'
      };

      const command = new PutObjectCommand(uploadParams);
      await s3Client.send(command);

      const imageUrl = `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/${filename}`;
      event.image = imageUrl;
    }

    await event.save();
    return res.status(200).send('Updated successfully');

  } catch (error) {
    console.error('🔴 Update event error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 5. POST /api/admin/events/send-message - Send customized message to registered users
router.post('/send-message', async (req, res) => {
  const { eventName, subject, messageBody } = req.body;

  try {
    const registrations = await EventRegistration.find({});

    const recipientEmails = [];

    for (const reg of registrations) {
      const ev = await Event.findById(reg.eventId);
      if (ev && ev.title.toLowerCase() === eventName.toLowerCase()) {
        for (const tm of reg.teamMembers) {
          if (tm.email) {
            recipientEmails.push(tm.email);
          }
        }
      }
    }

    const uniqueEmails = [...new Set(recipientEmails)];

    if (uniqueEmails.length === 0) {
      return res.status(400).send('No users registered for this event.');
    }

    // Send emails
    await sendBulkEmail(uniqueEmails, subject, messageBody);

    return res.status(200).send(`Emails sent successfully to ${uniqueEmails.length} users.`);

  } catch (error) {
    console.error('🔴 Admin send message error:', error);
    return res.status(500).send(`Failed to send emails: ${error.message}`);
  }
});

module.exports = router;
