const express = require('express');
const router = express.Router();
const OPD = require('../models/opdModel');
const { verifyToken } = require("../middleware/utilities"); // Import the verifyToken middleware

// Route to create a new OPD entry
router.post('/opdCreate', verifyToken, async (req, res) => {
    const {
        OPDId, OPDNUM, PatientID, OPDDate, ConsultantDoctor, ConsultantFees, PrimaryInformation,
        PrimaryHealthInfo, PrescriptionDetails, LabTests, Scanning, ConsultSummary,
        IPDSuggestion, ReceptionDeclartion, opdStatus, closeDate, CreatedBy
    } = req.body;

    // Validation
    if (!OPDId || !OPDNUM || !PatientID || !OPDDate || !ConsultantDoctor || !ConsultantFees ||
        !PrimaryInformation || !PrimaryHealthInfo || !PrescriptionDetails || !LabTests ||
        !Scanning || !ConsultSummary || !IPDSuggestion || !ReceptionDeclartion || !opdStatus || !CreatedBy) {
        return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Get client IP address
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    try {
        const opdEntry = new OPD({
            OPDId,
            OPDNUM,
            PatientID,
            OPDDate: new Date(OPDDate),
            ConsultantDoctor,
            ConsultantFees,
            PrimaryInformation,
            PrimaryHealthInfo,
            PrescriptionDetails,
            LabTests,
            Scanning,
            ConsultSummary,
            IPDSuggestion,
            ReceptionDeclartion,
            opdStatus,
            closeDate: closeDate ? new Date(closeDate) : null,
            CreatedBy,
            IPaddress: clientIp
        });

        await opdEntry.save();
        res.status(201).json({ message: 'OPD entry created successfully', opdEntry });
    } catch (error) {
        res.status(500).json({ message: 'Error creating OPD entry', error });
    }
});

// Route to get all OPD entries
router.get('/list', verifyToken, async (req, res) => {
    try {
        const opdEntries = await OPD.find();
        res.status(200).json(opdEntries);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching OPD entries', error });
    }
});

// Route to get a specific OPD entry by ID
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const opdEntry = await OPD.findById(req.params.id);
        if (!opdEntry) {
            return res.status(404).json({ message: 'OPD entry not found' });
        }
        res.status(200).json(opdEntry);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching OPD entry', error });
    }
});

// Route to update an OPD entry by ID
router.put('/:id', verifyToken, async (req, res) => {
    const {
        OPDId, OPDNUM, PatientID, OPDDate, ConsultantDoctor, ConsultantFees, PrimaryInformation,
        PrimaryHealthInfo, PrescriptionDetails, LabTests, Scanning, ConsultSummary,
        IPDSuggestion, ReceptionDeclartion, opdStatus, closeDate, CreatedBy
    } = req.body;

    try {
        const opdEntry = await OPD.findById(req.params.id);
        if (!opdEntry) {
            return res.status(404).json({ message: 'OPD entry not found' });
        }

        opdEntry.OPDId = OPDId || opdEntry.OPDId;
        opdEntry.OPDNUM = OPDNUM || opdEntry.OPDNUM;
        opdEntry.PatientID = PatientID || opdEntry.PatientID;
        opdEntry.OPDDate = OPDDate ? new Date(OPDDate) : opdEntry.OPDDate;
        opdEntry.ConsultantDoctor = ConsultantDoctor || opdEntry.ConsultantDoctor;
        opdEntry.ConsultantFees = ConsultantFees || opdEntry.ConsultantFees;
        opdEntry.PrimaryInformation = PrimaryInformation || opdEntry.PrimaryInformation;
        opdEntry.PrimaryHealthInfo = PrimaryHealthInfo || opdEntry.PrimaryHealthInfo;
        opdEntry.PrescriptionDetails = PrescriptionDetails || opdEntry.PrescriptionDetails;
        opdEntry.LabTests = LabTests || opdEntry.LabTests;
        opdEntry.Scanning = Scanning || opdEntry.Scanning;
        opdEntry.ConsultSummary = ConsultSummary || opdEntry.ConsultSummary;
        opdEntry.IPDSuggestion = IPDSuggestion || opdEntry.IPDSuggestion;
        opdEntry.ReceptionDeclartion = ReceptionDeclartion || opdEntry.ReceptionDeclartion;
        opdEntry.opdStatus = opdStatus || opdEntry.opdStatus;
        opdEntry.closeDate = closeDate ? new Date(closeDate) : opdEntry.closeDate;
        opdEntry.CreatedBy = CreatedBy || opdEntry.CreatedBy;

        await opdEntry.save();
        res.status(200).json({ message: 'OPD entry updated successfully', opdEntry });
    } catch (error) {
        res.status(500).json({ message: 'Error updating OPD entry', error });
    }
});

// Route to delete an OPD entry by ID
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const opdEntry = await OPD.findById(req.params.id);
        if (!opdEntry) {
            return res.status(404).json({ message: 'OPD entry not found' });
        }

        await opdEntry.remove();
        res.status(200).json({ message: 'OPD entry deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting OPD entry', error });
    }
});

module.exports = router;
