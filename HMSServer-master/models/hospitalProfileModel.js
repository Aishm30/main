const mongoose = require('mongoose');

// Define the HospitalProfile schema
const hospitalProfileSchema = new mongoose.Schema({
    hospitalName: {
        type: String,
        required: true
    },
    hospitalAddress: {
        type: String,
        required: true
    },
    hospitalPhone: {
        type: Number,
        unique: true,
        required: true
    },
    hospitalMobile: {
        type: Number,
        required: true
    },
    hospitalEmail:{
       type: String,
       required:true
    },
    tokenCapacity:{
        type: String,
    },
    logo: {
        type: String
    },
    CreatedBy: {
        type: String,
        required: true 
    },
    IPaddress: {
        type: String
      },
      sessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LoginSession', // Reference to your LoginSession model
      }
    }, { timestamps: true });

// Define the model with the correct model name and collection name
const HospitalProfile = mongoose.model('hospital_profiles', hospitalProfileSchema, 'hospital_profiles');

// Export the model
module.exports = HospitalProfile;