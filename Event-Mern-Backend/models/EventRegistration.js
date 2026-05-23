const mongoose = require('mongoose');

const TeamMemberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: false
  },
  phone: {
    type: String,
    required: true
  }
}, { _id: false });

const EventRegistrationSchema = new mongoose.Schema({
  eventId: {
    type: String,
    required: true
  },
  teamMembers: {
    type: [TeamMemberSchema],
    required: true
  },
  paymentId: {
    type: String,
    default: ''
  },
  orderId: {
    type: String,
    default: ''
  },
  paymentStatus: {
    type: String,
    enum: ['CREATED', 'SUCCESS', 'FAILED'],
    default: 'CREATED'
  }
}, { 
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      return ret;
    }
  },
  toObject: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id.toString();
      return ret;
    }
  }
});

module.exports = mongoose.model('EventRegistration', EventRegistrationSchema);
