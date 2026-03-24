const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
    departmentName: {
        type: String,
        required: true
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
        default: false // New departments are not deleted by default
    }
}, { timestamps: true });

const Department = mongoose.model('Department', departmentSchema, 'Department');
module.exports = Department;