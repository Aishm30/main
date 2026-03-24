const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const HospitalProfile = require("../models/hospitalProfileModel");
const { verifyToken,generateRandomPassword,sendEmail } = require("../middleware/utilities"); // Import verifyToken middleware

const Auth=require('../models/authModel');
const bcrypt = require('bcryptjs'); 

// Ensure the 'uploads' directory exists
// Define upload directories
const uploadBaseDir = process.env.UPLOADS_DIR || "uploads";
const hospitalLogoDir = path.join(__dirname, `../${uploadBaseDir}/hospitallogo`);

// Ensure the 'hospitallogo' directory exists
if (!fs.existsSync(hospitalLogoDir)) {
  fs.mkdirSync(hospitalLogoDir, { recursive: true });
}

// Configure Multer for file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, hospitalLogoDir); // Store in 'uploads/hospitallogo'
  },
  filename: (req, file, cb) => {
    const filename = Date.now() + path.extname(file.originalname);
    cb(null, filename); // Save only filename, not full path
  },
});

const upload = multer({ storage });

// Configure Nodemailer with the given sender details


// Create a new hospital profile (POST request)
router.post("/ProfileCreate", verifyToken, upload.single("logo"), async (req, res) => {
  
  try {
    const { hospitalName, hospitalAddress, hospitalPhone, hospitalMobile, hospitalEmail , tokenCapacity ,logo} = req.body;
    console.log('Request body:', req.body);
    const CreatedBy = req.user?._id || "Unknown User";


    if (!hospitalName || !hospitalAddress || !hospitalPhone || !hospitalMobile || !hospitalEmail) {
      return res.json({  code:400, message: "All fields are required except logo." });
    }
 
    // Check if a hospital with the same phone number exists
    const existingHospital = await HospitalProfile.findOne({ hospitalPhone });
    if (existingHospital) {
      return res.json({   code:400,message: "Hospital with this phone number already exists." });
    }
 
    // Get client IP address
    const clientIp = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
   
    const logoFilename = req.file ? req.file.filename : null;
 
    // Create a new hospital profile
    const newHospitalProfile = new HospitalProfile({
      hospitalName,
      hospitalAddress,
      hospitalPhone,
      hospitalMobile,
      hospitalEmail,
      tokenCapacity,
      logo: logoFilename,  // Save relative file path
      CreatedBy,
      IPaddress: clientIp,
      sessionId: req.user.sessionId // Assuming sessionId is stored in user object
    });
 
    await newHospitalProfile.save();

    res.json({
      code:201,
      message: "Hospital profile created successfully.",
      data: newHospitalProfile,
    });
  } catch (error) {
    //console.error("Error creating hospital profile:", error);
    res.json({  code:500, message: "Internal Server Error." });
  }
});
 
// Serve uploaded files


 
// Get profile route
router.get("/getprofile", verifyToken, async (req, res) => {
  try {
    const hospitalProfile = await HospitalProfile.findOne();

    if (!hospitalProfile) {
      return res.status(404).json({
        code: 404,
        message: "Hospital profile not found.",
      });
    }

    res.status(200).json({
      code: 200,
      message: "Hospital profile fetched successfully.",
      data: {
        ...hospitalProfile.toObject(),
        logo: hospitalProfile.logo || null,
      },
    });
  } catch (error) {
    console.error("Error fetching hospital profile:", error.message);

    res.status(500).json({
      code: 500,
      message: "An unexpected error occurred while fetching the hospital profile.",
    });
  }
});


// Edit profile route with email functionality
router.put("/editprofile", verifyToken, upload.single("logo"), async (req, res) => {
  try {
    const sessionId = req.user.sessionId;
    const { hospitalName, hospitalAddress, hospitalPhone, hospitalMobile, hospitalEmail, tokenCapacity } = req.body;

    const updateFields = {
      hospitalName,
      hospitalAddress,
      hospitalPhone,
      hospitalMobile,
      hospitalEmail,
      tokenCapacity,
      sessionId,
    };

    if (req.file) {
      updateFields.logo = req.file.filename;
    }

    const updatedHospitalProfile = await HospitalProfile.findOneAndUpdate(
      {},
      { $set: updateFields },
      { new: true }
    );

    if (!updatedHospitalProfile) {
      return res.status(404).json({
        code: 404,
        message: "Hospital profile not found.",
      });
    }

    res.status(200).json({
      code: 200,
      message: "Hospital profile updated successfully.",
      data: updatedHospitalProfile,
      logo: updatedHospitalProfile.logo
        ? `${process.env.SERVER_BASE_URL}/uploads/hospitallogo/${updatedHospitalProfile.logo}`
        : null,
    });

  } catch (error) {
    console.error("Error updating hospital profile:", error);
    res.status(500).json({
      code: 500,
      message: "An unexpected error occurred while updating the profile.",
    });
  }
});



router.post("/sendEmail", verifyToken, async (req, res) => {
  try {
    const sessionId = req.user.sessionId;

    if (!sessionId) {
      return res.status(401).json({ code: 401, message: "Missing session ID." });
    }

    const { hospitalEmail, hospitalName, hospitalMobile } = req.body;

    if (!hospitalEmail || !hospitalName) {
      return res.status(400).json({ code: 400, message: "Hospital email and name are required." });
    }

    const password = generateRandomPassword();

    let existingAdmin = await Auth.findOne({ email: hospitalEmail });

    if (existingAdmin) {
      existingAdmin.password = password;
      await existingAdmin.save();
    } else {
      const newAdmin = new Auth({
        firstName: hospitalName,
        lastName: hospitalName,
        email: hospitalEmail,
        mobileNo: hospitalMobile,
        password: password,
        role: "Admin",
        CreatedBy: req.user?._id || "Super Admin",
      });

      await newAdmin.save();
    }

    const subject = "Your Updated Hospital Credentials";
    const message = `
      Dear ${hospitalName},

      Here are your login credentials:
      Email: ${hospitalEmail}
      Password: ${password}

      Please log in and update your password for security reasons.

      Regards,
      Sushma
    `;

    await sendEmail(hospitalEmail, subject, message);

    res.status(200).json({
      code: 200,
      message: "Email sent successfully.",
      data: { password },
    });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({
      code: 500,
      message: "An unexpected error occurred while sending the email.",
    });
  }
});



// Get all hospital profiles
router.get('/', verifyToken, async (req, res) => {
  const sessionId = req.headers["x-session-id"];
  
    if (!sessionId) {
      return res.status(401).json({ code: 401, error: "Missing session ID" });
    }
  
    // ✅ Check sessionId in Auth/User model
    const user = await Auth.findOne({ 
      _id: req.user._id, 
       
    });
  
    if (!user) {
      return res.status(401).json({ code: 401, error: "Invalid or expired session ID" });
    }
  try {
    const hospitalProfiles = await HospitalProfile.find();
    res.json({ code:200 ,data: hospitalProfiles  });
  } catch (error) {
    // console.error('Error fetching hospital profiles:', error);
    res.json({  code:500, message: 'Internal Server Error' });
  }
});
 
// Get a single hospital profile by ID
router.get('/:id', verifyToken, async (req, res) => {
  const sessionId = req.headers["x-session-id"];
  
    if (!sessionId) {
      return res.status(401).json({ code: 401, error: "Missing session ID" });
    }
  
    // ✅ Check sessionId in Auth/User model
    const user = await Auth.findOne({ 
      _id: req.user._id, 
      sessionId: sessionId 
    });
  
    if (!user) {
      return res.status(401).json({ code: 401, error: "Invalid or expired session ID" });
    }
  try {
    const hospitalProfile = await HospitalProfile.findById(req.params.id);
    if (!hospitalProfile) {
      return res.json({  code:404, message: 'Hospital profile not found' });
    }
    res.json( { code:200,data:hospitalProfile });
  } catch (error) {
    // console.error('Error fetching hospital profile:', error);
    res.json({   code:500, message: 'Internal Server Error' });
  }
});

// Update a hospital profile by ID
router.put('/:id', verifyToken, async (req, res) => {
  const sessionId = req.headers["x-session-id"];
  
    if (!sessionId) {
      return res.status(401).json({ code: 401, error: "Missing session ID" });
    }
  
    // ✅ Check sessionId in Auth/User model
    const user = await Auth.findOne({ 
      _id: req.user._id, 
      sessionId: sessionId 
    });
  
    if (!user) {
      return res.status(401).json({ code: 401, error: "Invalid or expired session ID" });
    }
  try {
    const { hospitalName, hospitalAddress, hospitalPhone, hospitalMobile, logo } = req.body;
 
    const updatedProfile = await HospitalProfile.findByIdAndUpdate(req.params.id, {
      hospitalName,
      hospitalAddress,
      hospitalPhone,
      hospitalMobile,
      logo,
     CreatedBy: req.user?._id || "Unknown User"
    }, { new: true });
 
    if (!updatedProfile) {
      return res.status(404).json({ message: 'Hospital profile not found' });
    }
 
    res.status(200).json({ message: 'Hospital profile updated successfully', data: updatedProfile });
  } catch (error) {
    console.error('Error updating hospital profile:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// Delete all hospital profiles
router.delete('/deleteAll', verifyToken, async (req, res) => {
  const sessionId = req.headers["x-session-id"];
  
    if (!sessionId) {
      return res.status(401).json({ code: 401, error: "Missing session ID" });
    }
  
    // ✅ Check sessionId in Auth/User model
    const user = await Auth.findOne({ 
      _id: req.user._id, 
      sessionId: sessionId 
    });
  
    if (!user) {
      return res.status(401).json({ code: 401, error: "Invalid or expired session ID" });
    }
  try {
    const deleteResult = await HospitalProfile.deleteMany({});
    res.json({ 
      code:200,
      message: 'All hospital profiles deleted successfully', 
      deletedCount: deleteResult.deletedCount 

    });
  } catch (error) {
    // console.error('Error deleting all hospital profiles:', error);
    res.json({  code:500,  message: 'Internal Server Error' });
  }
});
 
// Delete a hospital profile by ID
router.delete('/:id', verifyToken, async (req, res) => {
  const sessionId = req.headers["x-session-id"];
  
    if (!sessionId) {
      return res.status(401).json({ code: 401, error: "Missing session ID" });
    }
  
    // ✅ Check sessionId in Auth/User model
    const user = await Auth.findOne({ 
      _id: req.user._id, 
      sessionId: sessionId 
    });
  
    if (!user) {
      return res.status(401).json({ code: 401, error: "Invalid or expired session ID" });
    }
  try {
    const deletedProfile = await HospitalProfile.findByIdAndDelete(req.params.id);
    if (!deletedProfile) {
      return res.json({  code:404,message: 'Hospital profile not found' });
    }
    res.json({ code:200, message: 'Hospital profile deleted successfully' });
  } catch (error) {
    // console.error('Error deleting hospital profile:', error);
    res.json({ code:500,  message: 'Internal Server Error' });
  }
});
 
module.exports = router;