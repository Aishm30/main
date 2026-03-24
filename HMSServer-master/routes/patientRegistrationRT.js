const express = require('express');
const router = express.Router();
const PatientRegistration = require('../models/patientRegistrationModel'); // Import the patient registration model
const { verifyToken } = require('../middleware/utilities'); // Import the verifyToken middleware
const session = require('express-session');

// Route to create a new patient registration
router.post('/registerPatient', verifyToken, async (req, res) => {
  const {
    name,
    mobile,
    dob,
    age,
    gender,
    address,
    email
  } = req.body;

  // Validate required fields
  if (!name || !mobile || !age || !gender) {
    return res.json({
      code: 400,
      message: 'Please provide all required fields for patient registration'
    });
  }

  // Validate mobile number (assuming it should be a valid 10-digit number)
  const mobileRegex = /^\d{10}$/;
  if (!mobileRegex.test(mobile)) {
    return res.json({
      code: 400,
      message: 'Mobile number must be a valid 10-digit number'
    });
  }

  // Generate unique patientID
  const patientID = `patient${(await PatientRegistration.countDocuments()) + 1}`;

  const CreatedBy = req.user._id; // Assuming the user ID is available in req.user._id
  console.log("req.user:", req.user);
  console.log("Token verified successfully");

  try {
    // Create the new patient registration
    const newPatient = new PatientRegistration({
      patientID,
      name,
      mobile,
      dob,
      age,
      gender,
      address,
      email,
      patientRegDate: new Date(),
      CreatedBy,
      IPaddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      sessionId: req.user?.sessionId ,// Use sessionId from the authenticated user
      
    });

    // Save the new patient to the database
    await newPatient.save();

    // Send success response
    res.json({
      code: 201,
      message: 'Patient registered successfully',
      patient: newPatient
    });
  } catch (error) {
    console.error('Error registering patient:', error);
    res.json({
      code: 500,
      message: 'Error registering patient',
      error: error.message
    });
  }
});

// Route to get all registered patients
router.get('/getPatients', verifyToken, async (req, res) => {
  try {
    const patients = await PatientRegistration.find({ isDeleted: false }) // Fetch only non-deleted patients;

    if (patients.length === 0) {
      return res.json({
        code: 404,
        message: 'No patients found',
        patients: []
      });
    }

    res.json({
      code: 200,
      message: 'Patients retrieved successfully',
      patients
    });
  } catch (error) {
    console.error('Error retrieving patients:', error);
    res.json({
      code: 500,
      message: 'Error retrieving patients',
      error: error.message
    });
  }
});

// Route to get a patient by _id
router.get('/getPatients/:id', verifyToken, async (req, res) => {
  const { id } = req.params;

  try {
    const patient = await PatientRegistration.findById(id);

    if (!patient) {
      return res.json({
        code: 404,
        message: 'Patient not found with the given ID',
      });
    }

    res.json({
      code: 200,
      message: 'Patient retrieved successfully',
      patient,
    });
  } catch (error) {
    console.error('Error retrieving patient:', error);
    res.json({
      code: 500,
      message: 'Error retrieving patient',
      error: error.message,
    });
  }
});

// Route to permanently delete all registered patients
router.delete('/deleteAllPatients', verifyToken, async (req, res) => {
  try {
    const result = await PatientRegistration.deleteMany({});

    if (result.deletedCount === 0) {
      return res.json({
        code: 404,
        message: 'No patients found to delete',
      });
    }

    res.json({
      code: 200,
      message: 'All patients deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting all patients:', error);
    res.json({
      code: 500,
      message: 'Error deleting all patients',
      error: error.message,
    });
  }
});

// Route to delete a single patient by _id
router.delete('/deletePatient/:id', verifyToken, async (req, res) => {
  const { id } = req.params;

  try {
    const updatedPatient = await PatientRegistration.findByIdAndUpdate(
      id,
      {
        $set: {
          isDeleted: true,          // ✅ Soft delete flag
          sessionId: req.user.sessionId, // ✅ Store who did it
        },
      },
      { new: true }
    );

    if (!updatedPatient) {
      return res.json({
        code: 404,
        message: 'Patient not found with the given ID',
      });
    }

    res.json({
      code: 200,
      message: 'Patient soft deleted successfully',
      patient: updatedPatient,
    });
  } catch (error) {
    console.error('Error soft deleting patient:', error);
    res.json({
      code: 500,
      message: 'Error soft deleting patient',
      error: error.message,
    });
  }
});


// Route to search for a patient by mobile number
router.get('/searchPatient', verifyToken, async (req, res) => {
  const { mobile } = req.query;

  const mobileRegex = /^\d{10}$/;
  if (!mobileRegex.test(mobile)) {
    return res.json({
      code: 400,
      message: 'Invalid mobile number format. Please provide a 10-digit mobile number.',
    });
  }

  try {
    const patient = await PatientRegistration.findOne({ mobile: Number(mobile) });

    if (!patient) {
      return res.json({
        code: 404,
        message: 'Patient not found.',
      });
    }

    res.json({
      code: 200,
      message: 'Patient found',
      patient,
    });
  } catch (error) {
    console.error('Error searching patient:', error);
    res.json({
      code: 500,
      message: 'Error searching patient',
      error: error.message,
    });
  }
});

// Route to update patient by _id
router.put('/updatePatientById/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  if (req.user && req.user.sessionId) {
    updateData.sessionId = req.user.sessionId;
  }

  try {
    const updatedPatient = await PatientRegistration.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!updatedPatient) {
      return res.json({ code: 404, message: 'Patient not found with the given ID' });
    }

    res.json({
      code: 200,
      message: 'Patient updated successfully',
      patient: updatedPatient,
    });
  } catch (error) {
    console.error('Error updating patient:', error);
    res.json({
      code: 500,
      message: 'Error updating patient',
      error: error.message,
    });
  }
});


module.exports = router;

