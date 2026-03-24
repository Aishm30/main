const mongoose = require('mongoose');

const labTestSchema = new mongoose.Schema({
  testName: {
    type: String,
    required: true, // Test name is mandatory
    trim: true, // Remove extra spaces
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
    default: false, // New lab tests are not deleted by default
  }
 
},{ timestamps: true });

const LabTest = mongoose.model('LabTest', labTestSchema, 'LabTest');

module.exports = LabTest;
