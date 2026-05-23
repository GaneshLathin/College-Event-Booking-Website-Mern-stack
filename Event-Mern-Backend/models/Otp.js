const mongoose = require('mongoose');

const OtpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true
  },
  otpCode: {
    type: String,
    required: true
  },
  expiryTime: {
    type: Date,
    required: true
  },
  used: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Otp', OtpSchema);
