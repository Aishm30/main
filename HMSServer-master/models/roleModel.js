const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
    roleName: {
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
        default: false // New roles are not deleted by default
    }
}, { timestamps: true });

const Role = mongoose.model('Role', roleSchema, 'Role');
module.exports = Role;