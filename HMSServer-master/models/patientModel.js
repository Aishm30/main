const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  mobile: {
    type: String,
    required: true,
    match: /^[0-9]{10}$/,
  },
  age: {
    type: Number,
    required: true,
  },
  gender: {
    type: String,
    enum: ["Male", "Female", "Other"],
    required: true,
  },
  address: {
    type: String,
  },
  registrationDate: {
    type: Date,
    required: true,
  },
  dob: {
    type: Date,
  },
  email: {
    type: String,
    match: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LoginSession', // Reference to your LoginSession model
  },
  isDeleted: {
    type: Boolean,
    default: false, // New patients are not deleted by default    
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model("Patient", patientSchema);
