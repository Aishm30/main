const mongoose = require('mongoose');
const { Schema } = mongoose;

const ipdAdmissionSchema = new Schema({
  consultationId: {
    type: Schema.Types.ObjectId,
    ref: 'consultation',
    required: true,
  },
  patientId: {
    type: Schema.Types.ObjectId,
    ref: 'PatientRegistration',
    required: true,
  },
  doctorId: {
    type: Schema.Types.ObjectId,
    ref: 'Staff',
    required: true,
  },
  ward: {
    type: Schema.Types.ObjectId,
    ref: 'Ward',
    required: true,
  },
  room: {
    type: Schema.Types.ObjectId,
    ref: 'Room',
    required: true,
  },
  bed: {
    type: Schema.Types.ObjectId,
    ref: 'Bed',
    required: true,
  },
  admissionDate: {
    type: Date,
    default: Date.now,
  },
  expectedDischargeDate: {
    type: Date,
  },
  isDischarged: {
    type: Boolean,
    default: false,
  },
  dischargeDate: {
    type: Date,
  },
  dischargeNotes: {
    type: String,
  },
  CreatedBy: {
    type: String,
    required: true,
  },
  IPaddress: {
    type: String,
  },
  sessionId: {
    type: Schema.Types.ObjectId,
    ref: 'LoginSession',
  },
}, { timestamps: true });

module.exports = mongoose.model('IpdAdmission', ipdAdmissionSchema, 'ipdAdmissions');