const mongoose = require('mongoose');
const { Schema } = mongoose; // ✅ ADD THIS LINE

const patientRegistrationSchema = new mongoose.Schema(
  {
   patientID: {
    type: String,
      required: true,  
    },
    name: { // Changed from patientName to match the route
      type: String,
      required: true,
    },
    mobile: { // Changed from patientMobile to match the route
      type: Number, // Changed from String to Number
      required: true,
    },
    dob: {
      type: Date, // Remains as dob
    },
    age: { // Changed from patientAge to match the route
      type: Number,
      required: true,
    },
    gender: { // Changed from patientGender to match the route
      type: String,
      required: true,
    },
    address: { // Changed from patientAddress to match the route
      type: String,
    },
    email: { // Changed from patientEmail to match the route
      type: String, // Corrected from Date to String
    },
    patientRegDate: {
      type: Date,
    },
    bloodGroup: {
      type: String, 
    },
    // CreatedBy: {
    //   type: String,
    //   required: true,
    // },
    IPaddress: {
      type: String,
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoginSession', // Reference to your LoginSession model
    },
    isDeleted: {
      type: Boolean,
      default: false, // New registrations are not deleted by default
    },
  },
  { timestamps: true } // Automatically adds createdAt and updatedAt fields
);

module.exports = mongoose.model('PatientRegistration', patientRegistrationSchema,'PatientRegistration');
