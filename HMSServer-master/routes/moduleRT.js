const express = require('express');
const router = express.Router();
const Module = require("../models/ModuleModel");
const { verifyToken } = require("../middleware/utilities"); // Import the verifyToken middleware
const Auth = require("../models/authModel");

// Add a new module
router.post("/addModule", verifyToken, async (req, res) => {
  const { name } = req.body;
  const sessionId = req.user.sessionId;

  if (!sessionId) {
    return res.status(401).json({ code: 401, error: "Missing session ID." });
  }

  if (!name || name.trim() === "") {
    return res.status(400).json({ code: 400, error: "Module name is required." });
  }

  try {
    const existingModule = await Module.findOne({ name: name.trim() });
    if (existingModule) {
      return res.status(409).json({ code: 409, error: "Module already exists." });
    }

    const newModule = new Module({
      name: name.trim(),
      sessionId: sessionId,
      CreatedBy: req.user?._id || "Unknown User",
    });

    await newModule.save();

    return res.status(201).json({
      code: 201,
      message: "Module added successfully.",
      module: newModule,
    });
  } catch (error) {
    console.error("Error adding module:", error);
    return res.status(500).json({ code: 500, error: "Internal server error." });
  }
});



// Get all modules
router.get("/getModule", verifyToken, async (req, res) => {
  try {
    const modules = await Module.find({ isDeleted: false }); 
    return res.json({ code: 200, moduleDetails: modules });
  } catch (error) {
    console.error("Error fetching modules:", error);
    return res.status(500).json({ code: 500, error: "Server error" });
  }
});



// Delete a module
router.delete("/deleteModule", verifyToken, async (req, res) => {
  const { name } = req.body;

  if (!name || name.trim() === "") {
    return res.json({ code: 400, error: "Module name is required" });
  }

  try {
    const result = await Module.updateOne(
      {
        name: name.trim(),
        isDeleted: false,
      },
      {
        $set: {
          isDeleted: true,
          sessionId: req.user.sessionId
        }
      }
    );

    if (result.modifiedCount === 0) {
      return res.json({
        code: 404,
        error: "Module not found or already deleted"
      });
    }

    res.json({ code: 200, message: "Module soft deleted successfully" });
  } catch (error) {
    console.error(error);
    res.json({ code: 500, error: "Server error" });
  }
});




// Edit a module
router.put("/editModule", verifyToken, async (req, res) => {
  const { oldName, newName } = req.body;

  if (!oldName || !newName) {
    return res.json({ code: 400, error: "Old name and new name are required." });
  }

  try {
    const module = await Module.findOne({ name: oldName });

    if (!module) {
      return res.json({ code: 404, error: "Module not found" });
    }

    module.name = newName;
    module.sessionId = req.user.sessionId; // ✅ Store sessionId from token

    await module.save();

    res.json({ code: 200, message: "Module updated successfully" });
  } catch (error) {
    console.error(error);
    res.json({ code: 500, error: "Server error" });
  }
});


module.exports = router;
