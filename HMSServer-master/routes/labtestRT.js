const express = require('express');
const router = express.Router();
const LabTest = require('../models/labtestModel');
const { verifyToken } = require('../middleware/utilities'); // Middleware for token verification

// Add a new lab test
router.post('/addLabTest', verifyToken, async (req, res) => {
  const { testName, description, CreatedBy, IPaddress } = req.body;

  if (!testName || testName.trim() === "") {
    return res.status(400).json({ code: 400, error: "Test name is required" });
  }

  try {
    const newLabTest = new LabTest({
      testName: testName.trim(),
      description: description ? description.trim() : undefined, // If description is provided, trim it
      CreatedBy:req.user?._id || "Unknown User" ,
      IPaddress,
      sessionId: req.user?.sessionId // Use sessionId from the authenticated user
    });

    const savedLabTest = await newLabTest.save();
    res.status(201).json({ code: 201, message: "Lab test added successfully", labTest: savedLabTest });
  } catch (error) {
    console.error("Error adding lab test:", error);
    res.status(500).json({ code: 500, error: "Failed to add lab test" });
  }
});

// Get all lab tests
router.get('/getLabTests', verifyToken, async (req, res) => {
  try {
    const labTests = await LabTest.find({ isDeleted: false }); // Fetch only non-deleted lab tests
    res.status(200).json({ code: 200, labTestDetails: labTests });
  } catch (error) {
    console.error("Error fetching lab tests:", error);
    res.status(500).json({ code: 500, error: "Failed to fetch lab tests" });
  }
});

// Get a lab test by ID
router.get('/getLabTests/:id', verifyToken, async (req, res) => {
  const { id } = req.params; // Get lab test ID from URL

  if (!id) {
    return res.status(400).json({ code: 400, error: "Lab test ID is required" });
  }

  try {
    const labTest = await LabTest.findById(id);

    if (!labTest) {
      return res.status(404).json({ code: 404, error: "Lab test not found" });
    }

    res.status(200).json({ code: 200, labTestDetails: labTest });
  } catch (error) {
    console.error("Error fetching lab test by ID:", error);
    res.status(500).json({ code: 500, error: "Failed to fetch lab test" });
  }
});


// Update a lab test by ID
router.put('/editLabTest/:id', verifyToken, async (req, res) => {
  const { id } = req.params; // Get lab test ID from URL
  const { testName, description } = req.body;

  if (!id || !testName || testName.trim() === "") {
    return res.status(400).json({ code: 400, error: "Lab test ID and new test name are required" });
  }

  try {
    const updatedLabTest = await LabTest.findByIdAndUpdate(
      id,
      {
        testName: testName.trim(),
        description: description ? description.trim() : undefined,
        sessionId: req.user?.sessionId, // Use sessionId from the authenticated user
        // If description is provided, trim it
      },
      { new: true } // Return the updated document
    );

    if (!updatedLabTest) {
      return res.status(404).json({ code: 404, error: "Lab test not found" });
    }

    res.status(200).json({ code: 200, message: "Lab test updated successfully", labTest: updatedLabTest });
  } catch (error) {
    console.error("Error updating lab test:", error);
    res.status(500).json({ code: 500, error: "Failed to update lab test" });
  }
});

// Delete a lab test by ID
router.delete('/deleteLabTest/:id', verifyToken, async (req, res) => {
  const { id } = req.params; // Get lab test ID from URL

  if (!id) {
    return res.status(400).json({ code: 400, error: "Lab test ID is required for deletion" });
  }

  try {
    const result = await LabTest.findByIdAndUpdate(
      id,
      {
        $set: {
          isDeleted: true,                // 👈 Soft delete flag
          sessionId: req.user.sessionId,  // 👈 Track who deleted
        },
      },
      { new: true }
    );

    if (!result) {
      return res.status(404).json({ code: 404, error: "Lab test not found" });
    }

    res.status(200).json({ code: 200, message: "Lab test soft deleted successfully" });
  } catch (error) {
    console.error("Error soft deleting lab test:", error);
    res.status(500).json({ code: 500, error: "Failed to soft delete lab test" });
  }
});


module.exports = router;