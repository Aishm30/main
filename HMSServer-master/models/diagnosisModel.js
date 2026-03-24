const mongoose = require('mongoose');

const diagnosisSchema = new mongoose.Schema({
  
  testNames: {
    type: String, // Array to hold multiple test names or scan names
    required: true, // Test names are mandatory for the diagnosis
  },
  description: {
    type: String,
    // Optional field for additional information
    trim: true,
  },
  active: {
    type: Boolean,
    default: true
  },
  CreatedBy: {
    type: String,
},
  IPaddress: {
    type: String
},
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LoginSession', // Reference to your LoginSession model
  },
  isDeleted: {
    type: Boolean,
    default: false, // New diagnoses are not deleted by default
  }
},{ timestamps: true });

const Diagnosis = mongoose.model('Diagnosis', diagnosisSchema, 'Diagnosis');

module.exports = Diagnosis;
