const express = require('express');
const router = express.Router();
const multer = require('multer');
const Staff = require('../models/staffModel');
const HospitalProfile = require("../models/hospitalProfileModel");
const { verifyToken,generateRandomPassword,sendEmail } = require('../middleware/utilities');
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const nodemailer = require("nodemailer");
const Auth=require('../models/authModel');
const bcrypt = require('bcryptjs'); 
require('dotenv').config();
const session = require('express-session');



// Use .env variable for upload directory
const uploadBaseDir = process.env.UPLOADS_DIR || 'uploads'; // Default is "uploads"
const staffPhotoDir = path.join(__dirname, `../${uploadBaseDir}/staffPhoto`);

// Ensure the uploads directory exists
if (!fs.existsSync(staffPhotoDir)) {
    fs.mkdirSync(staffPhotoDir, { recursive: true });
}

// Set up Multer for file storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, staffPhotoDir);
    },
    filename: function (req, file, cb) {
        const filename = Date.now() + path.extname(file.originalname);
        cb(null, filename);
    }
});
const upload = multer({ storage: storage });
// Route to create a new staff member with an optional photo
router.post('/staffCreate', verifyToken, upload.single('staffPhoto'), async (req, res) => {
  const { firstName,lastName, staffMobile, staffEmailID, roles, department, staffDOB, staffGender, staffDOA, staffAddress, staffPOD, bloodGroup, CreatedBy } = req.body;
  const staffPhoto = req.file ? req.file.filename : null;// Generate the file URL  // Only save the file path if a photo is uploaded

  // Validation
  if (!firstName || !lastName || !staffMobile  || !roles || !department  || !staffGender || !staffDOA || !staffAddress) {
      return res.json({code:400, message: 'Please provide all required fields' });
  }

  try {
      // Check if mobile number or email already exists
      const existingStaffMobile = await Staff.findOne({ staffMobile });
      const existingStaffEmail = await Staff.findOne({ staffEmailID });

      if (existingStaffMobile) {
          return res.json({code:400, message: 'Mobile number already exists' });
      }

      if (existingStaffEmail) {
          return res.json({code:400, message: 'Email address already exists' });
      }

      // Parse date fields
      const parsedDOB = new Date(staffDOB);
      const parsedDOA = new Date(staffDOA);

      if (isNaN(parsedDOB.getTime()) || isNaN(parsedDOA.getTime())) {
          return res.json({code:400, message: 'Invalid date format for DOB or DOA.' });
      }

      const year = new Date().getFullYear(); // Current year
      const staffCount = await Staff.countDocuments({ staffCode: { $regex: `^STAFF${year}` } });
      const staffCode = `STAFF${year}${String(staffCount + 1).padStart(3, '0')}`;

      // Create new staff member
      const staff = new Staff({
          firstName,
          lastName,
          staffMobile,
          staffEmailID,
          roles,
          department,
          staffDOB: parsedDOB,
          staffGender,
          staffDOA: parsedDOA,
          staffAddress,
          staffPOD,       
          CreatedBy: req.user?._id || "Unknown User" ,
          sessionId: req.user.sessionId, // Use sessionId from the authenticated user
          staffPhoto,  // Optional photo
          staffCode,
          bloodGroup,
          isActive: true
      });

      await staff.save();

     

      res.json({ code: 201, message: 'Staff member created successfully', staff });
  } catch (error) {
      console.error('Error creating staff member:', error);
      res.status(500).json({ message: 'Error creating staff member', error });
  }
});



//email
// Route to send login credentials email
router.post("/sendEmail", verifyToken, async (req, res) => {
  try {
    const { staffEmailID, staffMobile, firstName,lastName, roles, staffCode } = req.body;
    console.log("Request body:", req.body);

    if (!staffEmailID || !staffMobile || !staffCode) {
      return res.json({ code: 400, message: "Email and mobile are required." });
    }

    // Generate a random password
    const password = generateRandomPassword();
    console.log("Generated password:", password);

    // Check if the staff member already exists in the authentication collection
    const existingAdmin = await Auth.findOne({ staffCode });

    if (existingAdmin) {
      // If the admin already exists, update the password
      existingAdmin.email = staffEmailID; 
      existingAdmin.password = password;
      existingAdmin.role = roles;
      await existingAdmin.save();
      
    } else {
      // If the admin does not exist, create a new authentication entry
      const newAdmin = new Auth({
        firstName: firstName,
        lastName: lastName,
        email: staffEmailID,
        mobileNo: staffMobile,
        staffCode: staffCode,
        password: password,
        role: roles,
        CreatedBy: req.user?._id || "Admin",
        sessionId: req.user.sessionId, // Use sessionId from the authenticated user,
        IPaddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress
      });

      console.log("New Admin:", newAdmin);

      await newAdmin.save();
    }

    // Send email
    const subject = "Your Login Credentials";
    const message = `
        Dear ${firstName},

        Here are your Login credentials:
        Email: ${staffEmailID}
        Password: ${password}
        
        Please log in and update your password for security reasons.

        Regards,
        HospiRecoS+
      `;

    await sendEmail(staffEmailID, subject, message);

    res.json({ code: 200, message: "Email sent successfully.", password });
  } catch (error) {
    console.error("Error sending email:", error);
    res.json({ code: 500, message: "Error sending email." });
  }
});

//
router.get('/allList', verifyToken, async (req, res) => {
  try {
    const staffList = await Staff.find({}, [
      'firstName', 
      'lastName', 
      'staffMobile', 
      'staffEmailID', 
      'roles', 
      'department', 
      'staffDOB',
      'staffGender', 
      'staffDOA', 
      'staffAddress', 
      'staffPOD', 
      'CreatedBy', 
      'staffPhoto',  // Optional photo
      'staffCode',
      'bloodGroup',
      'isActive',
    ]);

    // Optionally, format or parse the date fields if needed
    staffList.forEach(staff => {
      staff.staffDOB = new Date(staff.staffDOB).toISOString().split('T')[0];  // Format DOB as YYYY-MM-DD
      staff.staffDOA = new Date(staff.staffDOA).toISOString().split('T')[0];  // Format DOA as YYYY-MM-DD
    });

    res.json({code:200,data:staffList});
  } catch (error) {
    res.json({code:500, message: 'Error fetching staff list', error });
  }
});

// active list
router.get('/list', verifyToken, async (req, res) => {
  try {
      const staffList = await Staff.find({ isDeleted: false }); // Fetch only active staff
      res.json({code:200,data:staffList});
  } catch (error) {
      res.json({code:500, message: 'Error fetching staff list', error });
  }
});

router.delete('/deleteAll', verifyToken, async (req, res) => {
    try {
        const deletedStaff = await Staff.deleteMany();  // Delete all staff records
        res.json({code:200, message: 'All staff deleted successfully', deletedStaff });
    } catch (error) {
        res.json({code:500, message: 'Error deleting all staff', error });
    }
});


router.get('/DoctorList', verifyToken, async (req, res) => {
  try {
    const doctorList = await Staff.find({ isActive: true,  roles: "Doctor" }, [
      'firstName',
      'lastName',
      'staffMobile',
      'staffEmailID',
      'department',
      'roles',
      'staffDOB',
      'staffGender',
      'staffDOA',
      'staffAddress',
      'staffPOD',
      'CreatedBy',
      'staffPhoto',  
      'staffCode',
      'bloodGroup',
      'isActive',
    ]);

    // Optionally, format date fields
    doctorList.forEach(doctor => {
      doctor.staffDOB = new Date(doctor.staffDOB).toISOString().split('T')[0];  
      doctor.staffDOA = new Date(doctor.staffDOA).toISOString().split('T')[0];  
    });

    res.json({ code: 200, data: doctorList });
  } catch (error) {
    res.json({ code: 500, message: 'Error fetching doctor list', error });
  }
});


router.get('/staffID/:id', verifyToken, async (req, res) => {
    try {
      const staff = await Staff.findById(req.params.id);
      if (!staff) return res.json({code:404, message: 'Staff not found' });

      // If the staff has a photo, append the full URL only if not already present
      if (staff.staffPhoto ) {
        staff.staffPhoto = `${staff.staffPhoto}`;
      
      }

      res.json({code:200,data:staff});
    } catch (error) {
      res.json({code:500, message: 'Error fetching staff...', error });
    }
});


router.put('/update/:id', verifyToken, upload.single('staffPhoto'), async (req, res) => {
  try {
      const updates = req.body;
      if (req.file) updates.staffPhoto = req.file ? req.file.filename : null; // Ensure full URL
      updates.sessionId = req.user?.sessionId;
      const staff = await Staff.findByIdAndUpdate(req.params.id, updates, { new: true });
      if (!staff) return res.json({code:404, message: 'Staff not found' });

      res.json({code:200, message: 'Staff updated successfully', staff });
  } catch (error) {
      res.json({code:500, message: 'Error updating staff', error });
  }
});




router.delete('/delete/:id', verifyToken, async (req, res) => {
  try {
    const staff = await Staff.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false }, // Ensure not already deleted
      { $set: { isDeleted: true, sessionId: req.user.sessionId } }, // Soft delete + sessionId
      { new: true }
    );

    if (!staff) {
      return res.json({ code: 404, message: 'Staff not found or already deleted' });
    }

    res.json({ code: 200, message: 'Staff soft deleted successfully', staff });
  } catch (error) {
    console.error('Error soft deleting staff:', error);
    res.json({ code: 500, message: 'Error updating staff', error });
  }
});


  router.get('/generateIdCard/:id', verifyToken, async (req, res) => {
    const { id } = req.params;

    try {
        // Fetch the staff details by ID
        const staff = await Staff.findById(id);
        if (!staff) {
            return res.status(404).json({ message: 'Staff member not found' });
        }

        // Fetch the hospital profile details
        const hospitalProfile = await HospitalProfile.findOne();
        if (!hospitalProfile) {
            return res.status(404).json({ message: 'Hospital profile not found' });
        }

        const hospitalName = hospitalProfile.hospitalName;

        // Prepare the staff photo URL
        const photoUrl = staff.staffPhoto && !staff.staffPhoto.startsWith('http')
            ? `${process.env.SERVER_BASE_URL}/uploads/staffPhoto/${path.basename(staff.staffPhoto)}`
            : staff.staffPhoto || `${process.env.SERVER_BASE_URL}/uploads/default-photo.jpg`;

        // Log the photo URL for debugging
        console.log('Photo URL:', photoUrl);

        // HTML template for the ID card
const htmlContent = `
<div style="width:300px; background:#fff; border-radius:20px; box-shadow:0 6px 16px rgba(0,0,0,0.15); overflow:hidden; font-family:'Segoe UI',sans-serif;">
  <div style="background:linear-gradient(135deg,#29b6f6,#0288d1); padding:12px; color:white; text-align:center;">
    <h2 style="margin:0; font-size:18px;">Staff ID Card</h2>
  </div>
  <div style="margin:16px auto 10px; display:flex; justify-content:center;">
    <img src="${photoUrl}" alt="Staff Photo" style="width:80px; height:80px; border-radius:50%; border:3px solid #0288d1; object-fit:cover;" />
  </div>
  <div style="padding:0 20px; font-size:14px; text-align:center;">
    <div style="font-weight:700; font-size:16px; color:#333; margin-top:8px; margin-bottom:5px;">${staff.firstName.toUpperCase()} ${staff.lastName.toUpperCase()}</div>
    <p>Dept: <span style="font-weight:600;">${staff.department.toUpperCase()}</span></p>
    <p>ID: <span style="font-weight:600;">${staff.staffCode}</span></p>
    <p>Mobile: <span style="font-weight:600;">${staff.staffMobile}</span></p>
    <p>Email: <span style="font-weight:600;">${staff.staffEmailID}</span></p>
    <p style="color:red; font-weight:bold; margin-top:6px;">🩸 BLOOD GROUP: ${staff.bloodGroup.toUpperCase()}</p>
  </div>
  <div style="background-color:#0288d1; color:#fff; font-weight:600; text-align:center; padding:10px 0;">${staff.roles.toUpperCase()}</div>
</div>
`;



        // Check the `Accept` header to determine the response format
        const acceptHeader = req.headers.accept;

        if (acceptHeader && acceptHeader.includes('application/pdf')) {
            // Generate PDF using Puppeteer
            const browser = await puppeteer.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
            });
            const page = await browser.newPage();

            // Set the HTML content
            await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
            
     console.log(staff.staffCode);
            // Set headers for PDF download
            res.setHeader('Content-Type', 'application/pdf');
           
            res.setHeader('Content-Disposition', `attachment; filename=${staff.staffCode}_id_card.pdf`);
            res.setHeader('X-Staff-Code', staff.staffCode); // Set the staff code header
            res.setHeader('Access-Control-Expose-Headers', 'X-Staff-Code');
            console.log(staff.staffCode);

            await page.pdf({ format: 'A4', printBackground: true }).then((pdfBuffer) => {
                res.end(pdfBuffer);
            });

            await browser.close();
        } else {
            // Serve the HTML content
            res.status(200).send(htmlContent);
        }
    } catch (error) {
        console.error('Error generating ID card:', error);
        res.status(500).json({ message: 'Internal Server Error', error });
    }
});



//profile Update 

// Session Middleware Setup
router.use(session({
  secret: `${process.env.KEYFORTOKEN}`, // Change this to a secure secret key
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // Set to true if using HTTPS
}));

// Step 1: Send OTP to Entered Email
router.post("/send-otp", async (req, res) => {
  try {
    const { staffEmailID } = req.body;

    if (!staffEmailID) {
      return res.json({ code: 400, message: "Email is required." });
    }

    // Check if the staff exists
    const staff = await Auth.findOne({ email: staffEmailID });
    if (!staff) {
      return res.json({ code: 404, message: "Staff not found with this email." });
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000);
    console.log("Generated OTP:", otp);

    // Store OTP in session
    req.session.otp = otp;
    req.session.email = staffEmailID;
    req.session.otpExpires = Date.now() + 10 * 60 * 1000; // OTP valid for 10 minutes

    // Send OTP via email
    const subject = "Your OTP for Password Reset";
    const message = `
  <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background-color: #f9f9f9; max-width: 500px;">
    <h2 style="color: #2c3e50; text-align: center;">🔑 Password Reset OTP</h2>
    <p>Dear <strong>${staff.firstName}</strong>,</p>
    <p>We received a request to reset your password. Use the OTP below to proceed:</p>
    <div style="text-align: center; padding: 10px; background: #2ecc71; color: white; font-size: 20px; font-weight: bold; border-radius: 5px;">
      ${otp}
    </div>
    <p style="margin-top: 15px;">⚠️ This OTP is valid for <strong>10 minutes</strong>. Do not share it with anyone.</p>
    <p>If you didn’t request this, please ignore this email.</p>
    <hr style="border: none; border-top: 1px solid #ddd;">
    <p style="text-align: center; font-size: 12px; color: #7f8c8d;">Best regards,<br><strong>Sushma</strong></p>
  </div>
`;

    await sendEmail(staffEmailID, subject, message);
    console.log("Session after setting OTP:", req.session);
    res.json({ code: 200, message: "OTP sent successfully." });
  } catch (error) {
    console.error("Error sending OTP:", error);
    res.json({ code: 500, message: "Error sending OTP." });
  }
});

// Step 2: Verify OTP and Allow Password Change
router.post("/verify-otp", async (req, res) => {
  try {
    const { staffEmailID, otp } = req.body;

    if (!staffEmailID || !otp) {
      return res.json({ code: 400, message: "Email and OTP are required." });
    }

    // Check if OTP exists in session
    console.log("Session at OTP verification:", req.session);

    if (req.session.otp && req.session.email === staffEmailID) {
      if (Date.now() > req.session.otpExpires) {
        return res.json({ code: 400, message: "OTP expired. Please request a new one." });
      }

      if (parseInt(otp) !== req.session.otp) {
        return res.json({ code: 400, message: "Invalid OTP. Please try again." });
      }

      // OTP verified, allow password change
      return res.json({ code: 200, message: "OTP verified. You can now reset your password." });
    } else {
      return res.json({ code: 400, message: "OTP not found or expired." });
    }
  } catch (error) {
    console.error("Error verifying OTP:", error);
    res.json({ code: 500, message: "Error verifying OTP." });
  }
});

// Step 3: Update Password After OTP Verification
router.post("/update-password", async (req, res) => {
  try {
    const { staffEmailID, newPassword, confirmPassword } = req.body;

    if (!staffEmailID || !newPassword || !confirmPassword) {
      return res.json({ code: 400, message: "Email, new password, and confirm password are required." });
    }

    if (newPassword !== confirmPassword) {
      return res.json({ code: 400, message: "Passwords do not match." });
    }

    // Check if OTP was verified before allowing password change
    if (!req.session.otp || req.session.email !== staffEmailID) {
      return res.json({ code: 400, message: "OTP verification required before password reset." });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password in the database
    const staff = await Auth.findOneAndUpdate(
      { email: staffEmailID },
      { password: hashedPassword },
      { new: true }
    );

    if (!staff) {
      return res.json({ code: 404, message: "Staff not found." });
    }

    // Clear OTP from session
    req.session.otp = null;
    req.session.email = null;
    req.session.otpExpires = null;

    res.json({ code: 200, message: "Password updated successfully." });
  } catch (error) {
    console.error("Error updating password:", error);
    res.json({ code: 500, message: "Error updating password." });
  }
});

// Route to update staff photo
router.put('/updatePhoto/:id', verifyToken, upload.single('staffPhoto'), async (req, res) => {
  try {
      const staffId = req.params.id;

      // Ensure a file was uploaded
      if (!req.file) {
          return res.json({ code: 400, message: "Please upload a new staff photo." });
      }

      // Find the staff member by ID
      const staff = await Staff.findById(staffId);
      if (!staff) {
          return res.json({ code: 404, message: 'Staff member not found' });
      }

      // Update the staff's photo URL
      staff.staffPhoto = req.file.filename;

      // Save the updated staff data
      await staff.save();

      res.json({ code: 200, message: 'Staff photo updated successfully', staff });
  } catch (error) {
      console.error('Error updating staff photo:', error);
      res.json({ code: 500, message: 'Error updating staff photo', error });
  }
});

router.put('/updateByCode/:code', verifyToken, upload.single('staffPhoto'), async (req, res) => {
  try {
    const { code } = req.params;
    const {
      firstName,
      lastName,
      staffMobile,
      staffEmailID,
      staffGender,
      roles,
      department
    } = req.body;

    // Validate input
    if (!firstName || !lastName || !staffMobile || !staffEmailID || !staffGender || !roles || !department) {
      return res.json({ code: 400, message: 'All fields are required.' });
    }

    // Find staff by code
    const staff = await Staff.findOne({ staffCode: code });
    if (!staff) {
      return res.json({ code: 404, message: 'Staff not found' });
    }

    // Update fields
    staff.firstName = firstName;
    staff.lastName = lastName;
    staff.staffMobile = staffMobile;
    staff.staffEmailID = staffEmailID;
    staff.staffGender = staffGender;
    staff.roles = roles;
    staff.department = department;

    if (req.file) {
      staff.staffPhoto = req.file.filename;
    }

    await staff.save();

    res.json({ code: 200, message: 'Staff updated successfully', staff });

  } catch (error) {
    console.error('Error updating staff by code:', error);
    res.json({ code: 500, message: 'Internal server error', error });
  }
});

// ✅ GET: Fetch staff by staffCode
router.get('/staffByCode/:code', verifyToken, async (req, res) => {
  try {
    const staff = await Staff.findOne({ staffCode: req.params.code });

    if (!staff) {
      return res.json({ code: 404, message: 'Staff not found' });
    }

    res.json({ code: 200, data: staff });
  } catch (error) {
    console.error('Error fetching staff by code:', error);
    res.json({ code: 500, message: 'Error fetching staff by code', error });
  }
});


router.get('/fetchDetails', verifyToken, async (req, res) => {
  
  try {
      
        // Get the user from the JWT token (_id from decoded token)
      const user = await Auth.findById(req.user._id);
      const staffCode = user.staffCode;
      
      const staff = await Staff.find({staffCode:staffCode}, [
          'staffPhoto',
          'firstName',
          'lastName',
          'staffMobile',
          'staffEmailID',
          'staffDOB',
          'staffAddress'
      ]);

      if (!staff) {
          return res.json({ code: 404, message: 'Staff member not found' });
      }

      // Append base URL if staffPhoto exists
      if (staff.staffPhoto) {
        staff.staffPhoto = `${staff.staffPhoto}`;
      }

      res.json({ code: 200, data: staff });
  } catch (error) {
      console.error('Error fetching updated staff details:', error);
      res.json({ code: 500, message: 'Error fetching staff details', error });
  }
});


module.exports = router;
