const express = require('express');
const router = express.Router();
const Appointment = require('../models/appointmentModel');
const { verifyToken, convertAmountToWords } = require('../middleware/utilities');
const patientRegistration = require('../models/patientRegistrationModel');
const hospitalProfile = require('../models/hospitalProfileModel');
const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const Auth = require('../models/authModel');
const Staff = require('../models/staffModel');

const generateAppointmentID = async (appointmentDate) => {
  const dateObj = new Date(appointmentDate);
  const year = dateObj.getFullYear().toString().slice(-2); // Get last 2 digits of the year
  const month = (dateObj.getMonth() + 1).toString().padStart(2, '0'); // Get month (01-12)
  const day = dateObj.getDate().toString().padStart(2, '0'); // Get day (01-31)

  const datePrefix = `appt${year}${month}${day}`; // Construct the base format: apptYYMMDD

  // Find the latest appointment on the same date to determine the next sequence
  const latestAppointment = await Appointment.findOne({
    appointmentID: { $regex: `^${datePrefix}` }, // Match only today's appointments
  }).sort({ appointmentID: -1 });

  let sequence = '001'; // Default sequence number

  if (latestAppointment) {
    const lastID = latestAppointment.appointmentID;
    const lastSequence = parseInt(lastID.slice(-3)); // Extract last 3 digits
    sequence = (lastSequence + 1).toString().padStart(3, '0'); // Increment and pad with zeros
  }

  return `${datePrefix}${sequence}`; // Final format: apptYYMMDDXXX
};


const generateTokenNum = async (appointmentDate) => {
  const appointmentDateStr = appointmentDate.toISOString().split('T')[0]; // Get the date in YYYY-MM-DD format
  const hospital = await hospitalProfile.findOne(); // Fetch the single hospital profile
  if (!hospital) {
    throw new Error('Hospital profile not found'); // Changed from `res.json` to throwing an error
  }

  const tokenCapacity = hospital.tokenCapacity;
  console.log(`Generating token for date: ${appointmentDateStr}`);

  // Query all appointments on the same date to get the latest token, regardless of status or activity
  const allAppointmentsForDay = await Appointment.find({
    appointmentDate: {
      $gte: new Date(`${appointmentDateStr}T00:00:00`),
      $lt: new Date(`${appointmentDateStr}T23:59:59`),
    },
  }).sort({ tokenNum: 1 });

  let newToken = 'TK001'; // Default Token for the first appointment

  // If there are existing appointments for the day, determine the next token number
  if (allAppointmentsForDay.length > 0) {
    const lastToken = allAppointmentsForDay[allAppointmentsForDay.length - 1].tokenNum; // Get the last token of the day
    const num = parseInt(lastToken.replace('TK', '')) + 1;
    newToken = `TK${num.toString().padStart(3, '0')}`;
  }

  // Check if the new token exceeds the token capacity
  if (allAppointmentsForDay.length >= tokenCapacity) {
    throw new Error(`Token capacity of ${tokenCapacity} exceeded for the day.`);
  }

  console.log(`Generated token: ${newToken}`); // Log the generated token for debugging
  return newToken;
};


  // Function to strip time and leave only the date part
  const stripTime = (date) => {
    const strippedDate = new Date(date);
    strippedDate.setHours(0, 0, 0, 0); // Set the time to 00:00:00.000 to only compare the date part
    return strippedDate;
  };

  router.post('/createAppointment', verifyToken, async (req, res) => {
    const {
      name,
      mobile,
      age,
      gender,
      department,
      doctor,
      appointmentDate,
      reason,
      referBy,
      consultationFee,
      bpLevel,
      oxygenLevel,
      registerPatient,
      bloodGroup,
      appointmentType
    } = req.body;

    
    // Get client IP address
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const sessionId = req.user.sessionId; // Use sessionId from the authenticated user

    // Validate the required fields
    if (
      !name ||
      !mobile ||
      !age ||
      !gender ||
      !department ||
      !appointmentDate ||
      !consultationFee
    ) {
      return res.json({ code: 400, message: 'Please provide all required fields' });
    }

    // Validate the mobile number (assuming mobile should be 10 digits)
    const mobileRegex = /^\d{10}$/;
    if (!mobileRegex.test(mobile)) {
      return res.json({ code: 400, message: 'Mobile number must be a valid 10-digit number' });
    }

    // Validate the appointment date (should be in the future)
    const appointmentDateObj = new Date(appointmentDate);
    console.log(appointmentDateObj)
    if (stripTime(appointmentDateObj) < stripTime(new Date())) {
      return res.json({ code: 400, message: 'Appointment date cannot be in the past' });
    }

    // Check for the number of appointments already made for this date
    const appointmentDateStr = appointmentDateObj.toISOString().split('T')[0]; // YYYY-MM-DD format
    const appointmentCount = await Appointment.countDocuments({
      appointmentDate: { $gte: new Date(`${appointmentDateStr}T00:00:00`), $lt: new Date(`${appointmentDateStr}T23:59:59`) },
    });
console.log(req.body);
    const hospital = await hospitalProfile.findOne(); // Fetch the single hospital profile
    if (!hospital) {
      return res.json({ code: 400, message: 'Hospital profile not found' });
    }

    const tokenCapacity = hospital.tokenCapacity; // Directly access tokenCapacity
    if (appointmentCount >= tokenCapacity) {
      return res.json({ code: 400, message: 'Appointment slots for this day are full' });
    }

    // Generate unique appointmentID and tokenNum
    const appointmentID = await generateAppointmentID(appointmentDate);

    const tokenNum = await generateTokenNum(appointmentDateObj);

    // Get the user ID from the token (this will come from the verifyToken middleware)
    const CreatedBy = req.user.id;

    try {
      let patientID = null; // Declare a variable to hold the patientID

      // Check if the patient is already registered
      if (registerPatient == true ) {
        // If patient doesn't exist or needs to register
        const existingPatient = await patientRegistration.findOne({ mobile });

        if (existingPatient) {
          patientID = existingPatient._id;
           existingPatient.name = name;
           existingPatient.age = age;
           existingPatient.gender = gender;

           await existingPatient.save();

        } else {
          // If the patient doesn't exist, create a new patient registration
          const newPatientID = `patient${(await patientRegistration.countDocuments()) + 1}`;

          const newPatient = new patientRegistration({
            patientID: newPatientID,
            name,
            mobile,
            age,
            gender,
            bloodGroup,
            CreatedBy: req.user._id || "Admin",
            IPaddress: clientIp,
            sessionId:req.user?.sessionId,
            patientRegDate: new Date(),
          });

          // Save the new patient registration
          await newPatient.save();
          patientID = newPatient._id; // Set patientID of newly registered patient
        }
      } else {
        const existingPatient = await patientRegistration.findOne({ mobile });
        patientID = existingPatient._id; // Get the existing patient's ID if already registered
      }

      // Create the new appointment
      const appointment = new Appointment({
        appointmentID,
        name,
        mobile,
        age,
        gender,
        department,
        doctor,
        appointmentDate: appointmentDateObj,
        reason,
        tokenNum,
        referBy,
        consultationFee,
        bloodGroup,
        bpLevel,
          oxygenLevel,
        CreatedBy: req.user?._id || " Admin", // Automatically sets the user who created this appointment
        sessionId: sessionId, // Use sessionId from the authenticated user
        IPaddress: clientIp,
        appointmentType,
        patientID: patientID, // Link patientID with the appointment
      });

      // Save the new appointment to the database
      await appointment.save();

      // Send success response
      res.json({
        code: 201,
        message: 'Appointment created successfully',
        appointment,
      });
    } catch (error) {
      console.error('Error creating appointment:', error); // Log error
      res.json({ code: 500, message: 'Error creating appointment', error: error.message });
    }
  });

  router.get('/getTodayAppointments', verifyToken, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let start, end;

    if (startDate && endDate) {
      // User provided date range → use it
      start = new Date(startDate);
      start.setHours(0, 0, 0, 0);

      end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
    } else {
      // No dates → default to today
      start = new Date();
      start.setHours(0, 0, 0, 0);

      end = new Date(start);
      end.setDate(end.getDate() + 1);
    }

    const appointments = await Appointment.aggregate([
      {
        $match: {
          appointmentDate: {
            $gte: start,
            $lt: end,
          },
        },
      },
      {
        $lookup: {
          from: 'staffs',
          localField: 'doctor',
          foreignField:'_id',
          as: 'doctorDetails',
        },
      },
      {
        $unwind: {
          path: '$doctorDetails',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          appointmentID: 1,
          patientID: 1,
          mobile: 1,
          name: 1,
          age: 1,
          gender: 1,
          department: 1,
          doctor: 1,
          doctorName: {
            $ifNull: [
              { $concat: ['$doctorDetails.firstName', ' ', '$doctorDetails.lastName'] },
              'N/A',
            ],
          },
          appointmentDate: 1,
          reason: 1,
          tokenNum: 1,
          referBy: 1,
          consultationFee: 1,
          bloodGroup: 1,
          appointmentType: 1,
          status: 1,
          closedReason: 1,
          CreatedBy: 1,
          IPaddress: 1,
          active: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      },
      {
        $sort: { appointmentDate: 1 },
      },
    ]);

    if (!appointments || appointments.length === 0) {
      return res.json({
        code: 404,
        message: 'No appointments found for the selected date(s)',
      });
    }

    res.json({
      code: 200,
      message: 'Appointments fetched successfully',
      appointments,
    });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.json({
      code: 500,
      message: 'Error fetching appointments',
      error: error.message,
    });
  }
});


router.get("/generateTodayAppointmentsPdf", async (req, res) => {
  try {
    // Define today's start and end
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    // Fetch today's appointments
    const appointments = await Appointment.aggregate([
      {
        $match: {
          appointmentDate: { $gte: today, $lt: tomorrow },
        },
      },
      {
        $lookup: {
          from: "staffs",
          localField: "doctor",
          foreignField: "staffCode",
          as: "doctorDetails",
        },
      },
      {
        $unwind: { path: "$doctorDetails", preserveNullAndEmptyArrays: true },
      },
      {
        $sort: { tokenNum: 1 },
      },
    ]);

    // Fetch hospital details
    const hospital = await hospitalProfile.findOne();
    if (!hospital) {
      return res.status(404).json({ message: "Hospital profile not found" });
    }

    const formatDate = (date) => {
      const d = new Date(date);
      return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
        .toString()
        .padStart(2, "0")}/${d.getFullYear()}`;
    };

    const hospitalData = {
      name: hospital.hospitalName,
      phoneNumber: hospital.hospitalPhone,
      mobileNumber: hospital.hospitalMobile,
      address: hospital.hospitalAddress,
      email: hospital.hospitalEmail,
      website: hospital.website,
      logoUrl: hospital.logo
        ? `${process.env.SERVER_BASE_URL}/uploads/hospitallogo/${hospital.logo}`
        : null,
    };

    // Calculate total amount and convert to words
    const totalAmount = appointments.reduce(
      (sum, a) => sum + (Number(a.consultationFee) || 0),
      0
    );
    const totalAmountInWords = convertAmountToWords(totalAmount); // Utility function

    // Generate table rows
    const rowsHtml = appointments
      .map(
        (a) => `
        <tr>
          <td>${a.tokenNum || "-"}</td>
          <td>${a.name || "-"}</td>
          <td>${a.mobile || "-"}</td>
          <td>${a.department || "-"}</td>
          <td>${a.doctorDetails ? `${a.doctorDetails.firstName} ${a.doctorDetails.lastName || ""}`.trim() : "N/A"}</td>
          <td>Rs. ${a.consultationFee || "0"}</td>
        </tr>`
      )
      .join("");

    // HTML Template
   const htmlContent = `
  <html>
    <head>
      <style>
        html, body {
          margin: 0;
          padding: 0;
          background: white;
          font-family: Arial, sans-serif;
          color: #000;
        }

        .header {
          display: flex;
          align-items: center;
          margin-bottom: 30px;
        }

        .header img {
          width: 80px;
          height: 80px;
          object-fit: contain;
          border-radius: 8px;
          margin-right: 20px;
        }

        .hospital-info {
          flex: 1;
          text-align: center;
        }

        .hospital-info .name {
          font-size: 20px;
          font-weight: bold;
        }

        .hospital-info .details {
          font-size: 14px;
        }

        h2 {
          text-align: center;
          margin-bottom: 20px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th, td {
          border: 1px solid #000;
          padding: 10px;
          font-size: 14px;
          text-align: left;
        }

        th {
          background-color: #f2f2f2;
        }

        .total-section {
          margin-top: 20px;
          font-size: 15px;
          text-align: left;
        }

        .signature {
          margin-top: 80px;
          font-size: 16px;
          text-align: right;
          font-style: italic;
        }

        .footer {
          text-align: center;
          font-size: 12px;
          color: #444;
          margin-top: 30px;
        }
      </style>
    </head>
    <body>

      <div class="header">
        ${
          hospitalData.logoUrl
            ? `<img src="${hospitalData.logoUrl}" alt="Logo" />`
            : ""
        }

        <div class="hospital-info">
          <div class="name">${hospitalData.name}</div>
          <div class="details">
            ${hospitalData.address} <br />
            Phone: ${hospitalData.phoneNumber}, Mobile: ${hospitalData.mobileNumber} <br />
            Email: ${hospitalData.email}
          </div>
        </div>

      </div>


      <h2>Today's Appointments - ${formatDate(new Date())}</h2>

      <table>
        <thead>
          <tr>
            <th>Token</th>
            <th>Patient Name</th>
            <th>Phone</th>
            <th>Department</th>
            <th>Doctor</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          ${
            rowsHtml ||
            '<tr><td colspan="6" style="text-align:center;">No appointments today</td></tr>'
          }
        </tbody>
      </table>

      <div class="total-section">
        <strong>Total Amount:</strong> Rs. ${totalAmount.toFixed(2)}<br/><br/>
        <strong>Total Amount In Words:</strong> ${totalAmountInWords}
      </div>

      <div class="signature">
        Receptionist Signature: ______________
      </div>

      <div class="footer">Generated on ${formatDate(new Date())}</div>
    </body>
  </html>
`;


    // Generate PDF using Puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox"],
    });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "domcontentloaded" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "0.5in",
        bottom: "1in",
        left: "0.5in",
        right: "0.5in",
      },
    });

    await browser.close();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=today_appointments_${formatDate(new Date())}.pdf`
    );
    res.end(pdfBuffer);
  } catch (error) {
    console.error("Error generating today's appointment PDF:", error);
    res.status(500).json({
      message: "Error generating PDF",
      error: error.message,
    });
  }
});

module.exports = router;


  router.get('/getAllAppointments', verifyToken, async (req, res) => {
    try {
      const { status } = req.query; // Get status from query parameters (optional)

      // Build the filter dynamically
      const filter = {};
      if (status) {
        filter.status = status; // e.g., 'open' or 'closed'
      }

      // Use aggregation to join Appointment and Staff based on staffCode and doctor
      const appointments = await Appointment.aggregate([
        {
          $match: filter, // Apply the filter (status, etc.)
        },
        {
          $lookup: {
            from: 'staffs', // The name of the collection for the Staff model
            localField: 'doctor', // The field in Appointment that holds the staffCode
            foreignField: 'staffCode', // The field in Staff that we want to match against
            as: 'doctorDetails', // Alias for the joined data
          },
        },
        {
          $unwind: {
            path: '$doctorDetails', // Unwind the array to get individual objects from the 'doctorDetails' array
            preserveNullAndEmptyArrays: true, // To keep appointments even if no staff match
          },
        },
        {
          $project: {
            appointmentID: 1,
            patientID: 1,
            mobile: 1,
            name: 1,
            age: 1,
            gender: 1,
            department: 1,
            doctor: 1,
            doctorName: {
              $ifNull: [
                { $concat: ['$doctorDetails.firstName', ' ', '$doctorDetails.lastName'] },
                'N/A'
              ]
            },
            appointmentDate: 1,
            reason: 1,
            tokenNum: 1,
            referBy: 1,
            consultationFee: 1,
            bloodGroup: 1,
            appointmentType: 1,
            status: 1,
             closedReason: 1,
            CreatedBy: 1,
            IPaddress: 1,
            active: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        },
        {
          $sort: { appointmentDate: 1 }, // Sorting by appointment date (ascending)
        },
      ]);

      if (!appointments || appointments.length === 0) {
        return res.json({
          code: 404,
          message: 'No appointments found',
        });
      }
  console.log(appointments)
      res.json({
        code: 200,
        message: 'Appointments fetched successfully',
        appointments,
      });
    } catch (error) {
      console.error('Error fetching appointments:', error);
      res.json({
        code: 500,
        message: 'Error fetching appointments',
        error: error.message,
      });
    }
  });

router.get('/getAppointment/:appointmentId', async (req, res) => {
  const { appointmentId } = req.params;

  if (!appointmentId) {
    return res.status(400).json({ message: 'Invalid appointment ID' });
  }

  try {
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.status(200).json({ code: 200, appointment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/assignToDoctor/:appointmentId', verifyToken, async (req, res) => {
  const { appointmentId } = req.params;

  try {
    // Find the appointment by ID
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ code: 404, message: 'Appointment not found' });
    }

    // Check if the appointment is already assigned for consultation
    if (appointment.status === 'consult') {
      return res.status(400).json({ code: 400, message: 'Appointment is already assigned to consultation' });
    }

    // Update status to "consult"
    appointment.status = 'consult';
    await appointment.save();


    // Send updated appointment and patient details
    res.status(200).json({
      code: 200,
      message: 'Appointment assigned to doctor successfully',
      appointment,

    });

  } catch (error) {
    console.error('Error assigning appointment to doctor:', error);
    res.status(500).json({ code: 500, message: 'Error assigning appointment', error: error.message });
  }
});




// Route to get doctor's appointment for today
router.get('/doctorAppointment', verifyToken, async (req, res) => {
  try {
    // Fetch the logged-in staff/doctor using token's _id
    const user = await Auth.findById(req.user._id);
    if (!user || !user.staffCode) {
      return res.json({ code: 404, message: "Doctor not found or missing staffCode" });
    }

   const today = new Date();
const yyyy = today.getUTCFullYear();
const mm = today.getUTCMonth();
const dd = today.getUTCDate();

const startOfDay = new Date(Date.UTC(yyyy, mm, dd, 0, 0, 0));
const endOfDay = new Date(Date.UTC(yyyy, mm, dd, 23, 59, 59, 999));


    //Fetching Staff _id(doctor) 
     const doctor = await Staff.findOne({ staffCode: user.staffCode });
     console.log("Doctor _id",doctor._id)  
     if (!doctor || !doctor._id) {
         return res.json({ code: 404, message: "Doctor not found or missing staffCode" });
    }
    /**/
    // Find one consultation appointment for this doctor (matched via staffCode)
    const appointment = await Appointment.findOne({
      doctor:doctor._id,
      appointmentDate: {
        $gte: startOfDay,
        $lte: endOfDay
      },
      status:'consult'
    });
    // doctor is stored as plain string, so cannot populate

    console.log("📋 Appointment Found:", appointment);

    if (!appointment) {
      return res.json({
        code: 404,
        message: "No consultation appointment found for today",
      });
    }

    res.json({
      code: 200,
      message: "Appointment fetched successfully",
      appointment,
    });

  } catch (error) {
    console.error("❌ Error fetching doctor's appointment:", error);
    res.json({
      code: 500,
      message: "Internal Server Error",
      error: error.message,
    });
  }
});




router.get('/monthlyAppointments', verifyToken, async (req, res) => {
  try {
    // Get the user from JWT token (_id from decoded token)
    const user = await Auth.findById(req.user._id);
    if (!user || !user.staffCode) {
      return res.json({ code: 400, message: 'Doctor staffCode is missing or invalid' });
    }

    const staffCode = user.staffCode;

    // Get the current year
    const currentYear = new Date().getFullYear();

    // Aggregation pipeline to filter and group by month
    const monthlyAppointments = await Appointment.aggregate([
      {
        $match: {
          doctor: staffCode, // Filter by doctor's staff code
          appointmentDate: {
            $gte: new Date(`${currentYear}-01-01T00:00:00.000Z`), // Start of current year
            $lt: new Date(`${currentYear + 1}-01-01T00:00:00.000Z`), // Start of next year
          },
        },
      },
      {
        $group: {
          _id: { month: { $month: '$appointmentDate' } }, // Group by month number
          totalAppointments: { $sum: 1 }, // Count appointments
          totalAmount: { $sum: '$consultationFee' }, // Sum consultation fees
        },
      },
      {
        $sort: { '_id.month': 1 }, // Sort by month number (ascending)
      },
    ]);

    // Convert month number to month name and format response
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const formattedData = monthNames.map((month, index) => {
      const monthData = monthlyAppointments.find(item => item._id.month === index + 1);
      return {
        month: month,
        totalAppointments: monthData ? monthData.totalAppointments : 0, // Default to 0 if no data
        appointmentCost: monthData ? monthData.totalAmount : 0, // Default to 0 if no data
      };
    });

    res.json({
      code: 200,
      message: 'Monthly appointment data fetched successfully',
      data: formattedData,
    });

  } catch (error) {
    console.error('Error fetching monthly appointment data:', error);
    res.json({ code: 500, message: 'Internal Server Error', error: error.message });
  }
});

router.get('/doctorAppointmentsHistory', verifyToken, async (req, res) => {
  try {
    const user = await Auth.findById(req.user._id);
    if (!user || !user.staffCode) {
      return res.json({ code: 400, message: 'Doctor staffCode is missing or invalid' });
    }

    const staffCode = user.staffCode;

    console.log("Auth User:", user);
console.log("staffCode from Auth:", user.staffCode);

    // ✅ Find the staff document
    const staff = await Staff.findOne({ staffCode: user.staffCode });
    console.log("Staff found:", staff);
    if (!staff) {
      return res.json({ code: 404, message: 'Doctor not found' });
    }

    // ✅ Use _id for the lookup
    const appointments = await Appointment.find({
      doctor: staff._id,  // ✅ Correct!
    }).sort({ createdAt: -1 })
      .populate('patientID', 'name mobile') // Optional: populate patient info
      .populate('doctor', 'staffId firstName lastName'); // Optional: populate doctor info

    if (!appointments || appointments.length === 0) {
      return res.json({
        code: 404,
        message: "No appointments found for this doctor",
      });
    }

    res.json({
      code: 200,
      message: "Appointments history fetched successfully",
      appointments,
    });

  } catch (error) {
    console.error("Error fetching appointments history:", error);
    res.json({
      code: 500,
      message: "Internal Server Error",
      error: error.message,
    });
  }
});



router.get('/generateDoctorAppointmentsPdf', verifyToken, async (req, res) => {
  try {
    const user = await Auth.findById(req.user._id);
    if (!user || !user.staffCode) {
      return res.status(400).json({ message: 'Doctor staffCode is missing or invalid' });
    }

    const staff = await Staff.findOne({ staffCode: user.staffCode });
    const appointments = await Appointment.find({ doctor: staff._id });

    if (!appointments || appointments.length === 0) {
      return res.status(404).json({ message: "No appointments found for this doctor" });
    }

    const hospital = await hospitalProfile.findOne();
    if (!hospital) {
      return res.status(404).json({ message: "Hospital profile not found" });
    }

    const formatDate = (date) => {
      const d = new Date(date);
      return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1).toString().padStart(2, "0")}/${d.getFullYear()}`;
    };

    const hospitalData = {
      name: hospital.hospitalName,
      phoneNumber: hospital.hospitalPhone,
      mobileNumber: hospital.hospitalMobile,
      address: hospital.hospitalAddress,
      email: hospital.hospitalEmail,
      website: hospital.website,
      logoUrl: hospital.logo
        ? `${process.env.SERVER_BASE_URL}/uploads/hospitallogo/${hospital.logo}`
        : null,
    };

    const totalAmount = appointments.reduce((sum, a, i) => sum + (Number(a.consultationFee) || 0), 0);
    const totalPatients = appointments.length;

    const totalAmountInWords = convertAmountToWords(totalAmount);

    const rowsHtml = appointments.map((a, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${a.name || "-"}</td>
        <td>${a.status || "-"}</td>
        <td>${a.mobile || "-"}</td>
        <td>${a.gender || "-"}</td>
        <td>Rs. ${a.consultationFee || "0"}</td>
      </tr>
    `).join("");

    const htmlContent = `
      <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              color: #000;
              margin: 0;
              padding: 0;
            }
            .header {
              display: flex;
              align-items: center;
              margin-bottom: 30px;
            }
            .header img {
              width: 80px;
              height: 80px;
              object-fit: contain;
              border-radius: 8px;
              margin-right: 20px;
            }
            .hospital-info {
              flex: 1;
              text-align: center;
            }
            .hospital-info .name {
              font-size: 20px;
              font-weight: bold;
            }
            .hospital-info .details {
              font-size: 14px;
            }
            h2 {
              text-align: center;
              margin-bottom: 20px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
            }
            th, td {
              border: 1px solid #000;
              padding: 10px;
              font-size: 14px;
              text-align: left;
            }
            th {
              background-color: #f2f2f2;
            }
            .total-section {
              margin-top: 20px;
              font-size: 15px;
            }
            .signature {
              margin-top: 60px;
              font-size: 16px;
              text-align: right;
              font-style: italic;
            }
            .footer {
              text-align: center;
              font-size: 12px;
              color: #444;
              margin-top: 30px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            ${hospitalData.logoUrl ? `<img src="${hospitalData.logoUrl}" alt="Logo" />` : ""}
            <div class="hospital-info">
              <div class="name">${hospitalData.name}</div>
              <div class="details">
                ${hospitalData.address} <br />
                Phone: ${hospitalData.phoneNumber}, Mobile: ${hospitalData.mobileNumber} <br />
                Email: ${hospitalData.email}
              </div>
            </div>
          </div>

          <h2>Doctor Appointment History - ${formatDate(new Date())}</h2>

          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Patient Name</th>
                <th>Status</th>
                <th>Mobile</th>
                <th>Gender</th>
                <th>Consultation Fee</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml || `<tr><td colspan="6" style="text-align:center;">No appointments found</td></tr>`}
            </tbody>
          </table>

          <div class="total-section">
            <strong>Total Number of Patients:</strong> ${totalPatients}<br/>
            <strong>Total Amount:</strong> Rs. ${totalAmount.toFixed(2)}<br/><br/>
            <strong>Amount in Words:</strong> ${totalAmountInWords}
          </div>

          <div class="signature">
            Doctor's Signature: ______________
          </div>

          <div class="footer">
            Generated on ${formatDate(new Date())}
          </div>
        </body>
      </html>
    `;

    const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"] });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "domcontentloaded" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: {
        top: "0.5in",
        bottom: "1in",
        left: "0.5in",
        right: "0.5in",
      },
    });

    await browser.close();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=doctor_appointment_history_${formatDate(new Date())}.pdf`);
    res.end(pdfBuffer);
  } catch (error) {
    console.error("Error generating doctor appointment history PDF:", error);
    res.status(500).json({ message: "Error generating PDF", error: error.message });
  }
});

// Route to temporarily close an appointment (set status to "closed") by ID
router.put('/closeAppointment/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  if (!reason || reason.trim() === '') {
    return res.status(400).json({
      code: 400,
      message: 'A reason is required to close an appointment',
    });
  }

  try {
    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({
        code: 404,
        message: 'Appointment not found',
      });
    }

    appointment.status = 'closed';
    appointment.active = false;
    appointment.reason = reason;
    appointment.sessionId = req.user.sessionId; // Set sessionId from the authenticated user

    await appointment.save();

    res.json({
      code: 200,
      message: 'Appointment closed successfully',
      appointment,
      reason
    });
  } catch (error) {
    console.error('Error closing appointment:', error);
    res.status(500).json({
      code: 500,
      message: 'Error closing appointment',
      error: error.message,
    });
  }
});



// Route to permanently delete an appointment by ID
router.delete('/permanentDelete/:id', verifyToken, async (req, res) => {
  const { id } = req.params; // Get the appointment ID from the URL

  try {
    const result = await Appointment.findByIdAndDelete(id);

    if (!result) {
      return res.json({
        code: 404,
        message: 'Appointment not found',
      });
    }

    res.json({
      code: 200,
      message: 'Appointment deleted permanently',
    });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    res.json({
      code: 500,
      message: 'Error deleting appointment',
      error: error.message,
    });
  }
});


// Route to permanently delete all appointments
router.delete('/deleteAllAppointments', verifyToken, async (req, res) => {
  try {
    // Delete all appointments
    const result = await Appointment.deleteMany({});

    // Check if any appointments were deleted
    if (result.deletedCount === 0) {
      return res.json({
        code: 404,
        message: 'No appointments found to delete',
      });
    }

    // Send success response
    res.json({
      code: 200,
      message: 'All appointments deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting all appointments:', error); // Log error
    res.json({
      code: 500,
      message: 'Error deleting all appointments',
      error: error.message,
    });
  }
});

router.get("/generateAppointmentPdf/:appointmentID", verifyToken, async (req, res) => {
  const { appointmentID } = req.params;

  try {
      // Fetch appointment details
      const appointment = await Appointment.findOne({ appointmentID });
      if (!appointment) {
          return res.status(404).json({ message: "Appointment not found" });
      }

// Manually fetch doctor name based on staffCode
let doctorName = "N/A";
if (appointment.doctor) {
    const doctor = await Staff.findOne({ staffCode: appointment.doctor }, 'firstName lastName');
    if (doctor) {
        doctorName = `${doctor.firstName} ${doctor.lastName || ''}`.trim();
    }
}
      // Fetch hospital profile
      const hospital = await hospitalProfile.findOne();
      if (!hospital) {
          return res.status(404).json({ message: "Hospital profile not found" });
      }

      // Format Date
      const formatDate = (date) => {
          const d = new Date(date);
          return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
              .toString()
              .padStart(2, "0")}/${d.getFullYear()}`;
      };

      // Prepare Data
      const hospitalData = {
          name: hospital.hospitalName,
          phoneNumber: hospital.hospitalPhone,
          mobileNumber: hospital.hospitalMobile,
          address: hospital.hospitalAddress,
          email: hospital.hospitalEmail,
          website: hospital.website,
          logoUrl: hospital.logo  ? `${process.env.SERVER_BASE_URL}/uploads/hospitallogo/${hospital.logo}`
          : null,
      };

      const appointmentData = {
          appointmentID: appointment.appointmentID,
          patientID: appointment.patientID || "N/A",
          name: appointment.name,
          mobile: appointment.mobile,
          age: appointment.age,
          gender: appointment.gender,
          department: appointment.department,
          bloodGroup: appointment.bloodGroup || "N/A",
          doctor: doctorName || "N/A",
          appointmentDate: formatDate(appointment.appointmentDate),
          reason: appointment.reason || "N/A",
          tokenNum: appointment.tokenNum || "N/A",
          consultationFee: appointment.consultationFee || "N/A",
          bpLevel: appointment.bpLevel || "N/A",
          oxygenLevel: appointment.oxygenLevel || "N/A",
      };

      // HTML Template for PDF
     const htmlContent = `
<html>
  <head>
    <style>
      body {
        font-family: Arial, sans-serif;
        margin: 40px;
        padding: 0;
        background-color: white;
        color: #000;
      }

      h2 {
        text-align: center;
        color: rgb(29, 63, 97);
        margin-top: 0;
        font-size: 24px;
      }

      .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 30px;
      }

      .header img {
        width: 90px;
        height: 90px;
        object-fit: contain;
        border-radius: 8px;
      }

      .hospital-info {
        text-align: center;
        width: 100%;
      }

      .hospital-info .hospital-name {
        font-size: 22px;
        font-weight: bold;
        color: #2c3e50;
      }

      .hospital-info .address {
        font-size: 14px;
        color: #333;
      }

      .hospital-info .contact {
        font-size: 12px;
        color: #333;
      }

      .info-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 50px;
      }

      .info-table td {
        padding: 14px 18px;
        border: 1px solid #000;
        text-align: left;
        font-size: 16px;
        color: #000;
      }

      .info-table .reason-row td {
        background-color: #f0f0f0;
        font-style: italic;
        color: #000;
      }

      .signature {
        margin-top: 80px;
        font-size: 16px;
        text-align: right;
        font-style: italic;
      }

      .footer {
        margin-top: 30px;
        text-align: center;
        font-size: 12px;
        color: #000;
      }
    </style>
  </head>
  <body>
    <div class="header">
      ${
        hospitalData.logoUrl
          ? `<img src="${hospitalData.logoUrl}" alt="Hospital Logo" />`
          : ""
      }
      <div class="hospital-info">
        <div class="hospital-name">${hospitalData.name}</div>
        <div class="address">${hospitalData.address}</div><br/>
        <div class="contact">
          <div>Phone: ${hospitalData.phoneNumber} | Mobile: ${hospitalData.mobileNumber}</div>
          <div>Email: ${hospitalData.email}</div>
        </div>
      </div>
    </div>

    <h2>Appointment Confirmation</h2>

    <table class="info-table">
      <tr>
        <td><b>Token Number:</b> ${appointmentData.tokenNum}</td>
        <td><b>Appointment ID:</b> ${appointmentData.appointmentID}</td>
        <td><b>Appointment Date:</b> ${appointmentData.appointmentDate}</td>
      </tr>

      <tr>
        <td><b>Name:</b> ${appointmentData.name}</td>
        <td><b>Gender:</b> ${appointmentData.gender}</td>
        <td><b>Age:</b> ${appointmentData.age}</td>
      </tr>

      <tr>
        <td><b>Mobile:</b> ${appointmentData.mobile}</td>
        <td><b>Department:</b> ${appointmentData.department}</td>
        <td><b>Doctor:</b> ${appointmentData.doctor}</td>
      </tr>

      <tr>
        <td><b>Consultation Fee:</b> Rs. ${appointmentData.consultationFee}</td>
        <td><b>BP Level:</b> ${appointmentData.bpLevel}</td>
        <td><b>Oxygen Level:</b> ${appointmentData.oxygenLevel}</td>
      </tr>

      <tr class="reason-row">
        <td colspan="3"><b>Reason for Appointment:</b> ${appointmentData.reason}</td>
      </tr>
    </table>

    <div class="signature">
      Receptionist Signature: ______________
    </div>

    <div class="footer">
      <p>Generated on: ${formatDate(new Date())}</p>
    </div>
  </body>
</html>
`;
      // Generate PDF using Puppeteer
      const browser = await puppeteer.launch({ headless: true, args: ["--no-sandbox"] });
      const page = await browser.newPage();
      await page.setContent(htmlContent, { waitUntil: "domcontentloaded" });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename=${appointmentID}_appointment.pdf`);

      const pdfBuffer = await page.pdf({
  format: "A4",
  printBackground: true,
  margin: {
    top: "0.5in",
    bottom: "1in", // Extra space for signature
    left: "0.5in",
    right: "0.5in",
  },
});

      await browser.close();

      res.end(pdfBuffer);
  } catch (error) {
      console.error("Error generating appointment PDF:", error);
      res.status(500).json({ message: "Internal Server Error", error });
  }
});

module.exports = router;