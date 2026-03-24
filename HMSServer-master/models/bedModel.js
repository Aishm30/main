const mongoose = require('mongoose');

const BedSchema = new mongoose.Schema({
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true,
  },
  bedNumber: {
    type: String,
    required: true,
  },
  isOccupied: {
    type: Boolean,
    default: false,
  },
  occupiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PatientRegistration', // Optional: populated when assigned
    default: null,
  },
  consultationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'consultation', // Optional: when needed for tracking IPD consultation
    default: null,
  },
  admissionDate: {
    type: Date,
  },
  dischargeDate: {
    type: Date,
  },
  CreatedBy: {
    type: String,
    required: true,
  },
  IPaddress: {
    type: String,
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LoginSession',
  },
}, { timestamps: true });

module.exports = mongoose.model('Bed', BedSchema, 'beds');
