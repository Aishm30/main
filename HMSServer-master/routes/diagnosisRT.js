const express = require('express');
const router = express.Router();
const Diagnosis = require('../models/diagnosisModel');
const { verifyToken } = require('../middleware/utilities'); // Middleware for token verification

// Add a new diagnosis
router.post('/addDiagnosis', verifyToken, async (req, res) => {
  const { testNames, description, CreatedBy, IPaddress } = req.body;

  if (!testNames || testNames.trim() === "") {
    return res.status(400).json({ code: 400, error: "Test names are required" });
  }

  try {
    const newDiagnosis = new Diagnosis({
      testNames: testNames.trim(),
      description: description?.trim(),
      CreatedBy:req.user?._id || "Unknown User" ,
      IPaddress,
      sessionId: req.user?.sessionId // Use sessionId from the authenticated user
    });

    const savedDiagnosis = await newDiagnosis.save();
    res.status(201).json({ code: 201, message: "Diagnosis added successfully", diagnosis: savedDiagnosis });
  } catch (error) {
    console.error("Error adding diagnosis:", error);
    res.status(500).json({ code: 500, error: "Failed to add diagnosis" });
  }
});

// Get all diagnoses
router.get('/getDiagnosis', verifyToken, async (req, res) => {
  try {
    const diagnoses = await Diagnosis.find({ isDeleted: false }); // Fetch only non-deleted diagnoses
    res.status(200).json({ code: 200, diagnosisDetails: diagnoses });
  } catch (error) {
    console.error("Error fetching diagnoses:", error);
    res.status(500).json({ code: 500, error: "Failed to fetch diagnoses" });
  }
});

// Get a diagnosis by ID
router.get('/getDiagnosis/:id', verifyToken, async (req, res) => {
  const { id } = req.params; // Get diagnosis ID from URL

  if (!id) {
    return res.status(400).json({ code: 400, error: "Diagnosis ID is required" });
  }

  try {
    const diagnosis = await Diagnosis.findById(id);

    if (!diagnosis) {
      return res.status(404).json({ code: 404, error: "Diagnosis not found" });
    }

    res.status(200).json({ code: 200, diagnosisDetails: diagnosis });
  } catch (error) {
    console.error("Error fetching diagnosis by ID:", error);
    res.status(500).json({ code: 500, error: "Failed to fetch diagnosis" });
  }
});

// Update a diagnosis by ID
router.put('/editDiagnosis/:id', verifyToken, async (req, res) => {
  const { id } = req.params;  // Get diagnosis ID from URL
  const { testNames, description } = req.body;

  if (!id) {
    return res.status(400).json({ code: 400, error: "Diagnosis ID is required for updating" });
  }

  try {
    const updatedDiagnosis = await Diagnosis.findByIdAndUpdate(
      id,
      { testNames: testNames?.trim(), description: description?.trim(), sessionId: req.user?.sessionId },
      { new: true } // Return the updated document
    );

    if (!updatedDiagnosis) {
      return res.status(404).json({ code: 404, error: "Diagnosis not found" });
    }

    res.status(200).json({ code: 200, message: "Diagnosis updated successfully", diagnosis: updatedDiagnosis });
  } catch (error) {
    console.error("Error updating diagnosis:", error);
    res.status(500).json({ code: 500, error: "Failed to update diagnosis" });
  }
});

// Delete a diagnosis by ID
router.delete('/deleteDiagnosis/:id', verifyToken, async (req, res) => {
  const { id } = req.params; // Get diagnosis ID from URL

  if (!id) {
    return res.status(400).json({ code: 400, error: "Diagnosis ID is required for deletion" });
  }

  try {
    const result = await Diagnosis.findByIdAndUpdate(
      id,
      {
        $set: {
          isDeleted: true,               // 👈 Soft delete flag
          sessionId: req.user.sessionId, // 👈 Store who deleted it
        },
      },
      { new: true }
    );

    if (!result) {
      return res.status(404).json({ code: 404, error: "Diagnosis not found" });
    }

    res.status(200).json({ code: 200, message: "Diagnosis soft deleted successfully" });
  } catch (error) {
    console.error("Error soft deleting diagnosis:", error);
    res.status(500).json({ code: 500, error: "Failed to soft delete diagnosis" });
  }
});


module.exports = router;
