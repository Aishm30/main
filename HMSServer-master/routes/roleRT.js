const express = require('express');
const router = express.Router();
const Role = require('../models/roleModel');
const { verifyToken } = require('../middleware/utilities');

// ✅ Add Role with duplicate check
router.post('/addRole', verifyToken, async (req, res) => {
  try {
    const { roleName, IPaddress } = req.body;

    if (!roleName) {
      return res.status(400).json({ code: 400, error: "Role Name is required" });
    }

    //❗Check if role already exists (case-insensitive)
    const existingRole = await Role.findOne({
      roleName: { $regex: new RegExp(`^${roleName.trim()}$`, 'i') }
    });

    if (existingRole) {
      return res.status(409).json({ code: 409, error: "Role already exists" });
    }

    const newRole = new Role({
      roleName: roleName.trim(),
      CreatedBy: req.user?._id || "Unknown User",
      IPaddress,
      sessionId: req.user.sessionId  // Use sessionId from the authenticated user
    });

    await newRole.save();
    res.status(201).json({ code: 201, message: 'Role is added successfully', role: newRole });

  } catch (error) {
    console.error("Error adding role:", error);
    res.status(500).json({ code: 500, error: error.message });
  }
});

// ✅ Get All Roles
router.get('/getRole', verifyToken, async (req, res) => {
  try {
    const roles = await Role.find({ isDeleted: false }); // Fetch only non-deleted roles
    res.status(200).json({ code: 200, roleDetails: roles });
  } catch (error) {
    res.status(500).json({ code: 500, error: error.message });
  }
});

// ✅ Edit Role
router.put('/editRole/:id', verifyToken, async (req, res) => {
  try {
    const { roleName } = req.body;

    if (!roleName) {
      return res.status(400).json({ code: 400, error: "Role Name is required" });
    }

    const updatedRole = await Role.findByIdAndUpdate(
      req.params.id,
      { roleName: roleName.trim(),
        CreatedBy: req.user?._id || "Unknown User",
        IPaddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
        sessionId: req.user.sessionId // Use sessionId from the authenticated user
       },
      { new: true }
    );

    if (!updatedRole) {
      return res.status(404).json({ code: 404, error: 'Role not found' });
    }

    res.status(200).json({ code: 200, message: 'Role updated successfully', role: updatedRole });
  } catch (error) {
    console.error("Error editing role:", error);
    res.status(500).json({ code: 500, error: error.message });
  }
});

// ✅ Delete Role
router.delete('/deleteRole/:id', verifyToken, async (req, res) => {
  try {
    const result = await Role.updateOne(
      { _id: req.params.id, isDeleted: false }, // Make sure it exists & is not already deleted
      { $set: { isDeleted: true, sessionId: req.user.sessionId } } // Mark as deleted & store session
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ code: 404, error: 'Role not found or already deleted' });
    }

    res.status(200).json({ code: 200, message: 'Role soft deleted successfully' });
  } catch (error) {
    console.error("Error soft deleting role:", error);
    res.status(500).json({ code: 500, error: error.message });
  }
});


module.exports = router;
