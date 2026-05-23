const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const Otp = require('../models/Otp');

const router = express.Router();

// Helper: Setup Nodemailer Transporter using Brevo SMTP
const getMailTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// Helper: Generate a 6-digit OTP
const generateOtp = () => {
  const randomVal = Math.floor(100000 + Math.random() * 900000);
  return String(randomVal);
};

// 1. POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, email, password, interests } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json('Email already registered!');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: 'STUDENT',
      interests: interests || []
    });

    await user.save();
    return res.status(201).json('User registered successfully!');
  } catch (error) {
    console.error('🔴 Registration error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 2. POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  console.log(`🔍 Login attempt: email="${email}", passwordLength=${password ? password.length : 0}`);

  try {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    console.log(`🔍 User found in DB: ${!!user}`);
    if (user) {
      console.log(`   Registered role: "${user.role}"`);
    }

    if (!user) {
      console.log("❌ Login failed: User not found");
      return res.status(401).json('Invalid email or password!');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    console.log(`🔍 Password match result: ${isMatch}`);
    if (!isMatch) {
      console.log("❌ Login failed: Password mismatch");
      return res.status(401).json('Invalid email or password!');
    }

    // Generate JWT token (matches Jwts.builder() in Java JwtUtil)
    const token = jwt.sign(
      { role: user.role },
      process.env.JWT_SECRET,
      { subject: user.email, expiresIn: '10h' }
    );

    console.log(`✅ Login successful: ${user.email} (Role: ${user.role})`);
    return res.status(200).json({
      token,
      role: user.role
    });
  } catch (error) {
    console.error('🔴 Login error:', error);
    return res.status(500).json({ error: error.message });
  }
});

// 3. POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json('User not found with this email. Please register.');
    }

    // Generate OTP & Expiry (5 minutes)
    const otpCode = generateOtp();
    const expiryTime = new Date(Date.now() + 5 * 60 * 1000);

    // Save/Update OTP in DB (Upsert to avoid unique index conflict on email)
    await Otp.findOneAndUpdate(
      { email },
      { otpCode, expiryTime, used: false },
      { upsert: true, new: true }
    );

    // Send SMTP Email via Brevo
    const transporter = getMailTransporter();
    const htmlContent = `
      <html>
        <body>
          <p>Hello,</p>
          <p>Your One-Time Password (OTP) for password reset is: <strong>${otpCode}</strong></p>
          <p>This OTP is valid for 5 minutes. Please do not share it with anyone.</p>
          <p>If you did not request a password reset, please ignore this email.</p>
          <p>Thanks,<br/>Eventor Team</p>
        </body>
      </html>
    `;

    const mailOptions = {
      from: `"${process.env.SENDER_NAME}" <${process.env.SENDER_EMAIL}>`,
      to: email,
      subject: 'Password Reset OTP for Eventor',
      html: htmlContent
    };

    await transporter.sendMail(mailOptions);
    return res.status(200).json('OTP sent to your email. Please check your inbox.');

  } catch (error) {
    console.error('🔴 Forgot Password error:', error);
    return res.status(500).json('Failed to send OTP. Please try again later.');
  }
});

// 4. POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  const { email, otpCode, newPassword } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json('User not found.');
    }

    const otp = await Otp.findOne({ email, otpCode, used: false });
    if (!otp) {
      return res.status(400).json('Invalid or expired OTP.');
    }

    const now = new Date();
    if (otp.expiryTime < now) {
      otp.used = true;
      await otp.save();
      return res.status(400).json('OTP has expired. Please request a new one.');
    }

    // Check if new password is the same as the old password
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword) {
      return res.status(400).json('New password cannot be the same as the old password.');
    }

    // Update password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    // Mark OTP as used
    otp.used = true;
    await otp.save();

    return res.status(200).json('Password reset successfully!');

  } catch (error) {
    console.error('🔴 Reset Password error:', error);
    return res.status(500).json({ error: error.message });
  }
});

module.exports = router;
