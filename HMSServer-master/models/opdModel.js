// models/opd.js

const mongoose = require('mongoose');

const opdSchema = new mongoose.Schema({
    OPDId: {
        type: String,
        required: true,
        unique: true
    },
    OPDNUM: {
        type: String,
        required: true,
        unique: true
    },
    PatientID: {
        type: String,
        required: true
    },
    OPDDate: {
        type: Date,
        required: true
    },
    ConsultantDoctor: {
        type: String,
        required: true
    },
    ConsultantFees: {
        type: Number,
        required: true
    },
    PrimaryInformation: {
        type: String,
        required: true
    },
    PrimaryHealthInfo: {
        type: String,
        required: true
    },
    PrescriptionDetails: {
        type: String,
        required: true
    },
    LabTests: {
        type: String,
        required: true
    },
    Scanning: {
        type: String,
        required: true
    },
    ConsultSummary: {
        type: String,
        required: true
    },
    IPDSuggestion: {
        type: String,
        required: true
    },
    ReceptionDeclartion: {
        type: String,
        required: true
    },
    opdStatus: {
        type: String,
        required: true,
        enum: ['Pending', 'Completed', 'Cancelled'] // Example statuses
    },
    closeDate: {
        type: Date
    },
    CreatedBy: {
        type: String,
        required: true
    },
    IPaddress: {
        type: String,
        required: true
    }
}, { timestamps: true });

const OPD = mongoose.model('OPD', opdSchema);

module.exports = OPD;
