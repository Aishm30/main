const mongoose = require("mongoose");

const IpdDischargeSchema = new mongoose.Schema({
  admissionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "IpdAdmission",
    required: true
  },
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PatientRegistration",
    required: true
  },
  mobileNumber: { // patient mobile at discharge
    type: String,
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Staff",
    required: true
  },
  department: {
    type: String,
  },
  admissionDate: {
    type: Date,
    required: true
  },
  dischargeDate: {
    type: Date,
    required: true
  },
  presentingComplaints: {
    type: String
  },
  keyFindings: {
    type: String
  },
  course: { // summary of hospital stay
    type: String
  },
  payment: {
    type: Number,
    default: 0
  },
  CreatedBy: {
    type: String,
  },
  IPaddress: {
    type: String
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LoginSession"
  },
  mlcNumber: { type: String },
firNumber: { type: String },
}, { timestamps: true });

module.exports = mongoose.model("IpdDischarge", IpdDischargeSchema, "ipdDischarges");
