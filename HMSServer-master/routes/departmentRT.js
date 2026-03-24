// dept route
const express = require('express');
const router = express.Router();
const Department = require('../models/departmentModel');
const { verifyToken } = require('../middleware/utilities');

// Add Department
router.post('/addDepartment', verifyToken, async (req, res) => {
    const { departmentName } = req.body;


    if (!departmentName) {
        return res.status(400).json({ code: 400, error: "Department Name is required" });
    }

    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const sessionId = req.user.sessionId; // Get sessionId from the authenticated user

    try {
        // Check for existing department (case-insensitive)
        const existing = await Department.findOne({
            departmentName: { $regex: new RegExp(`^${departmentName.trim()}$`, 'i') }
        });

        if (existing) {
            return res.status(409).json({
                code: 409,
                error: "Department already exists"
            });
        }

        const newDepartment = new Department({
            departmentName: departmentName.trim(),
            CreatedBy: req.user?._id || "Unknown User",
            IPaddress: clientIp,
            sessionId: sessionId || null // Use sessionId from the authenticated user
        });

        const savedDepartment = await newDepartment.save();
        res.status(201).json({ code: 201, message: "Department added successfully", department: savedDepartment });

    } catch (error) {
        console.error("Error adding department:", error);
        res.status(500).json({ code: 500, error: "Failed to add department" });
    }
});

// Get All Departments
router.get('/getDepartment', verifyToken, async (req, res) => {
    try {
        const departments = await Department.find({ isDeleted: false }); // Fetch only non-deleted departments
        
        res.status(200).json({ code: 200, departmentDetails: departments });
    } catch (error) {
        console.error("Error fetching departments:", error);
        res.status(500).json({ code: 500, error: "Failed to fetch departments" });
    }
});

// Edit Department by ID
router.put('/editDepartment/:id', verifyToken, async (req, res) => {
    console.log('req.headers.authorization =', req.headers.authorization);
    console.log('req.params.id =', req.params.id);
    console.log('req.body =', req.body);
    const { departmentName } = req.body;

    if (!departmentName) {
        return res.status(400).json({ code: 400, error: "Department Name is required" });
    }

    try {
        const updatedDepartment = await Department.findByIdAndUpdate(
            req.params.id,
            { departmentName: departmentName.trim(),
                CreatedBy: req.user?._id || "Unknown User",
                IPaddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
                sessionId: req.user.sessionId // Use sessionId from the authenticated user
             },
            { new: true }
        );

        if (!updatedDepartment) {
            return res.status(404).json({ code: 404, error: "Department not found" });
        }

        res.status(200).json({ code: 200, message: "Department updated successfully", department: updatedDepartment });
    } catch (error) {
        console.error("Error updating department:", error);
        res.status(500).json({ code: 500, error: "Failed to update department" });
    }
});

// Delete Department by ID
router.delete('/deleteDepartment/:id', verifyToken, async (req, res) => {
  try {
    const result = await Department.updateOne(
      { _id: req.params.id, isDeleted: false },
      { $set: { isDeleted: true, sessionId: req.user.sessionId } }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ code: 404, error: "Department not found or already deleted" });
    }

    res.status(200).json({ code: 200, message: "Department soft deleted successfully" });
  } catch (error) {
    console.error("Error soft deleting department:", error);
    res.status(500).json({ code: 500, error: "Failed to soft delete department" });
  }
});


module.exports = router;
