const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
    MDID: {
        type: String,
        required: true,
        unique: true
    },
    medicine_name: {
        type: String,
        required: true
    },
    stocks: {
        type: Number,
        required: true
    },
    createdBy: {
        type: String,
        required: true
    },
    IPaddress: {
        type: String,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Medicine', medicineSchema);
