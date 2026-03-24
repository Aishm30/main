const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },

    staffCode: {
        type: String,
        unique: true,   // Ensures uniqueness of the staff code
        required: true  // We will generate this in the backend before saving
    },
    staffMobile: {
        type: Number,
        required: true,
        unique: true

    },
    staffEmailID: {
        type: String,
        unique: true
    },
    roles: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    staffDOB: {
        type: Date,
       
    },
    staffGender: {
        type: String,
        required: true
    },
    staffDOA: {
        type: Date,
        required: true
    },
    staffAddress: {
        type: String,
        required: true
    },
    staffPOD: {
        type: String
    },
    staffPhoto: {  // Optional field to store photo path
        type: String
    },
    CreatedBy: {
        type: String,
    },
    isActive: {
        type: Boolean,
        default: true, // Default to true when a staff member is created
      },
    bloodGroup: {  // Added blood group field
        type: String,
         // Set this to true if blood group is mandatory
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
        default: false // New staff members are not deleted by default
    }
    
   
}, { timestamps: true });

const Staff = mongoose.model('Staff', staffSchema);

module.exports = Staff;
