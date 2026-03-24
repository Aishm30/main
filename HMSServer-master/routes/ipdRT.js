const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/utilities');

const Ward = require('../models/wardModel');
const Room = require('../models/roomModel');
const Bed = require('../models/bedModel');
const IpdAdmission = require('../models/ipdAdmissionsModel');
const Staff = require('../models/staffModel'); // Import Staff model
const PDFDocument = require('pdfkit');

// Import Consultation model
const Consultation = require('../models/ConsultationModel');
const Patient = require('../models/patientRegistrationModel');
const IpdFollowUp = require('../models/IpdFollowUp'); // adjust the path based on your project structure



const IpdDischarge = require("../models/IpdDischargeModel");



// ---------------------- WARD ROUTES ----------------------

// ✅ Add Ward
router.post('/addWard', verifyToken, async (req, res) => {
  try {
    const { name, chargesPerDay, IPaddress } = req.body;

    if (!name || !chargesPerDay) {
      return res.status(400).json({ code: 400, error: 'Name and chargesPerDay are required' });
    }

    const existingWard = await Ward.findOne({ name: name.trim() });
    if (existingWard) {
      return res.status(409).json({ code: 409, error: 'Ward already exists' });
    }

    const newWard = new Ward({
      name: name.trim(),
      chargesPerDay: Number(chargesPerDay),
      CreatedBy: req.user?._id || 'Unknown User',
      IPaddress,
      sessionId: req.user.sessionId,
    });

    await newWard.save();

    res.status(201).json({ code: 201, message: 'Ward added successfully', ward: newWard });
  } catch (error) {
    res.status(500).json({ code: 500, error: error.message });
  }
});


// ✅ Get All Wards
router.get('/getWards', verifyToken, async (req, res) => {
  try {
    const wards = await Ward.find();
    res.status(200).json({ code: 200, wards });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Failed to fetch wards.",
      error: error.message,
    });
  }
});



// UPDATE ward by ID
router.put('/updateWard', verifyToken, async (req, res) => {
  const { oldName, newName, chargesPerDay } = req.body;

  if (!oldName || !newName || chargesPerDay == null) {
    return res.status(400).json({
      code: 400,
      message: "oldName, newName, and chargesPerDay are required",
    });
  }

  try {
    const updatedWard = await Ward.findOneAndUpdate(
      { name: oldName },
      {
        name: newName,
        chargesPerDay,
        sessionId: req.user?.sessionId || null,
      },
      { new: true }
    );

    if (!updatedWard) {
      return res.status(404).json({ code: 404, message: "Ward not found" });
    }

    res.status(200).json({
      code: 200,
      message: "Ward updated successfully",
      updatedWard,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Internal server error",
      error: error.message,
    });
  }
});


router.delete('/deleteWard', verifyToken, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        code: 400,
        message: 'Ward name is required',
      });
    }

    const deletedWard = await Ward.findOneAndDelete({ name });

    if (!deletedWard) {
      return res.status(404).json({
        code: 404,
        message: 'Ward not found',
      });
    }

    res.status(200).json({
      code: 200,
      message: 'Ward deleted successfully',
      deletedWard,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: 'Internal server error',
      error: error.message,
    });
  }
});





// ---------------------- ROOM ROUTES ----------------------

// ✅ Add Room
  router.post('/addRoom', verifyToken, async (req, res) => {
    try {
      const { wardId, roomNumber, IPaddress } = req.body;

      if (!wardId || !roomNumber) {
        return res.status(400).json({ code: 400, error: 'wardId and roomNumber are required' });
      }

      // Check for existing room in the same ward
      const existingRoom = await Room.findOne({
        wardId,
        roomNumber: { $regex: `^${roomNumber}$`, $options: 'i' } // case-insensitive match
      });

      if (existingRoom) {
        return res.status(409).json({ code: 409, error: 'Room already exists in this ward' });
      }

      const newRoom = new Room({
        wardId,
        roomNumber,
        CreatedBy: req.user?._id || 'Unknown User',
        IPaddress,
        sessionId: req.user.sessionId,
      });

      await newRoom.save();
      res.status(201).json({ code: 201, message: 'Room added successfully', room: newRoom });
    } catch (error) {
      res.status(500).json({ code: 500, error: error.message });
    }
  });


// ✅ Get All Rooms
router.get('/getRooms', verifyToken, async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate({
        path: 'wardId',
        select: 'name', // Only include ward name
      });

    res.status(200).json({
      code: 200,
      message: 'Rooms fetched successfully',
      rooms,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: 'Failed to fetch rooms',
      error: error.message,
    });
  }
});

router.put('/updateRoom', verifyToken, async (req, res) => {
  const { wardId, oldRoomNumber, newRoomNumber, newWardId, IPaddress } = req.body;

  if (!wardId || !oldRoomNumber || !newRoomNumber || !newWardId) {
    return res.status(400).json({
      code: 400,
      message: "wardId, oldRoomNumber, newRoomNumber, and newWardId are required",
    });
  }

  try {
    const updatedRoom = await Room.findOneAndUpdate(
      {
        roomNumber: oldRoomNumber,
        wardId: wardId, // current ward ID (for match)
      },
      {
        roomNumber: newRoomNumber,
        wardId: newWardId, // update to new ward
        IPaddress,
        sessionId: req.user?.sessionId || null,
      },
      { new: true }
    );

    if (!updatedRoom) {
      return res.status(404).json({ code: 404, message: "Room not found" });
    }

    res.status(200).json({
      code: 200,
      message: "Room updated successfully",
      updatedRoom,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Internal server error",
      error: error.message,
    });
  }
});



router.delete('/deleteRoom', verifyToken, async (req, res) => {
  const { wardId, roomNumber } = req.body;

  if (!wardId || !roomNumber) {
    return res.status(400).json({
      code: 400,
      message: 'wardId and roomNumber are required',
    });
  }

  try {
    const deletedRoom = await Room.findOneAndDelete({ wardId, roomNumber });

    if (!deletedRoom) {
      return res.status(404).json({
        code: 404,
        message: 'Room not found',
      });
    }

    res.status(200).json({
      code: 200,
      message: 'Room deleted successfully',
      deletedRoom,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: 'Internal server error',
      error: error.message,
    });
  }
});


// ---------------------- BED ROUTES ----------------------

// ✅ Add Bed
router.post('/addBed', verifyToken, async (req, res) => {
  try {
    const { roomId, bedNumber, IPaddress } = req.body;

    if (!roomId || !bedNumber) {
      return res.status(400).json({ code: 400, error: 'roomId and bedNumber are required' });
    }

    // Check for existing bed in the same room
    const existingBed = await Bed.findOne({
      roomId,
      bedNumber: { $regex: `^${bedNumber}$`, $options: 'i' } // case-insensitive match
    });

    if (existingBed) {
      return res.status(409).json({ code: 409, error: 'Bed already exists in this room' });
    }

    const newBed = new Bed({
      roomId,
      bedNumber,
      CreatedBy: req.user?._id || 'Unknown User',
      IPaddress,
      sessionId: req.user.sessionId,
    });

    await newBed.save();
    res.status(201).json({ code: 201, message: 'Bed added successfully', bed: newBed });
  } catch (error) {
    res.status(500).json({ code: 500, error: error.message });
  }
});


// ✅ Get All Beds
router.get('/getBeds', verifyToken, async (req, res) => {
  try {
    const beds = await Bed.find().populate({
      path: 'roomId',
      populate: { path: 'wardId' },
    });
    res.status(200).json({ code: 200, beds });
  } catch (error) {
    res.status(500).json({ code: 500, error: error.message });
  }
});

router.put('/updateBed', verifyToken, async (req, res) => {
  const { oldBedNumber, roomId, newBedNumber, newRoomId, IPaddress } = req.body;

  if (!oldBedNumber || !roomId || !newBedNumber || !newRoomId) {
    return res.status(400).json({
      code: 400,
      message: "oldBedNumber, roomId, newBedNumber, and newRoomId are required",
    });
  }

  try {
    const updatedBed = await Bed.findOneAndUpdate(
      { bedNumber: oldBedNumber, roomId: roomId },
      {
        bedNumber: newBedNumber,
        roomId: newRoomId,
        IPaddress,
        sessionId: req.user?.sessionId || null,
      },
      { new: true }
    );

    if (!updatedBed) {
      return res.status(404).json({ code: 404, message: "Bed not found" });
    }

    res.status(200).json({
      code: 200,
      message: "Bed updated successfully",
      updatedBed,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Internal server error",
      error: error.message,
    });
  }
});



router.delete('/deleteBed', verifyToken, async (req, res) => {
  const { bedNumber, roomId } = req.body;

  if (!bedNumber || !roomId) {
    return res.status(400).json({
      code: 400,
      message: "bedNumber and roomId are required",
    });
  }

  try {
    const deletedBed = await Bed.findOneAndDelete({ bedNumber, roomId });

    if (!deletedBed) {
      return res.status(404).json({
        code: 404,
        message: "Bed not found",
      });
    }

    res.status(200).json({
      code: 200,
      message: "Bed deleted successfully",
      deletedBed,
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      message: "Internal server error",
      error: error.message,
    });
  }
});


// GET /ipd/ipdMarkedConsultations?search=abc&date=yyyy-mm-dd
// Route: GET /ipd/ipdMarkedConsultations
router.get('/ipdMarkedConsultations', verifyToken, async (req, res) => {
  try {
    const { search, date } = req.query;

    const query = {
      ipd: true,
      isDeleted: { $ne: true }
    };

    // Optional date filter
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      query.createdAt = { $gte: start, $lt: end };
    }

    // Fetch consultations
    let consultations = await Consultation.find(query)
      .populate('patientId')
      .populate('doctorId')
      .sort({ createdAt: -1 });

    // Fetch all active admissions
    const admissions = await IpdAdmission.find({ isDischarged: false })
      .populate('ward room bed') // optional: populate bed/ward info
      .lean();

    const admissionMap = new Map();
    for (const adm of admissions) {
      admissionMap.set(adm.consultationId.toString(), adm);
    }

    // Map isAdmitted and attach admission object (if any)
    consultations = consultations.map((c) => {
      const admission = admissionMap.get(c._id.toString());
      return {
        ...c.toObject(),
        isAdmitted: Boolean(admission),
        admission: admission || null
      };
    });

    // Optional search filter
    if (search) {
      const lowerSearch = search.toLowerCase();
      consultations = consultations.filter((c) => {
        const patientName = c.patientId?.name?.toLowerCase() || '';
        const doctorName = `${c.doctorId?.firstName || ''} ${c.doctorId?.lastName || ''}`.toLowerCase();
        return patientName.includes(lowerSearch) || doctorName.includes(lowerSearch);
      });
    }

    return res.json({ consultations });

  } catch (err) {
    console.error('Error fetching IPD-marked consultations:', err);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
});





// GET /ipd/rooms/byWard/:wardId
router.get('/rooms/byWard/:wardId', verifyToken, async (req, res) => {
  try {
    const { wardId } = req.params;

    const rooms = await Room.find({ wardId }).sort({ roomNumber: 1 });
    res.status(200).json({ rooms });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch rooms', error: err.message });
  }
});


// GET /ipd/beds/available/:roomId
router.get('/beds/available/:roomId', verifyToken, async (req, res) => {
  try {
    const { roomId } = req.params;

    const allBeds = await Bed.find({ roomId }).sort({ bedNumber: 1 });

    // Find occupied beds by checking admissions
const occupiedBeds = await IpdAdmission.find({ isDischarged: false }).select('bed');
 const occupiedBedIds = occupiedBeds.map(adm => adm.bed.toString());

    const result = allBeds.map(bed => ({
      _id: bed._id,
      bedNumber: bed.bedNumber,
      isOccupied: occupiedBedIds.includes(bed._id.toString()),
    }));

    res.status(200).json({ beds: result });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch beds', error: err.message });
  }
});


// POST /ipd/admitPatient
router.post('/admitPatient', verifyToken, async (req, res) => {
  try {
    const {
      consultationId,
      wardId,
      roomId,
      bedId,
      admissionDate,
      expectedDischargeDate,
      CreatedBy,
      IPaddress,
      sessionId,
    } = req.body;

    // 1. Fetch Consultation
    const consultation = await Consultation.findById(consultationId);
    if (!consultation) {
      console.log("❌ Consultation not found for ID:", consultationId);
      return res.status(404).json({ message: 'Consultation not found' });
    }
    console.log("✅ Consultation found:", consultation);

    const patientId = consultation.patientId;
    const doctorId = consultation.doctorId; // ✅ FIXED: Extracted doctorId from consultation

    console.log("🧾 Extracted patientId:", patientId);

    // 2. Fetch Patient using correct model
    const patient = await Patient.findById(patientId);
    if (!patient) {
      console.log("❌ Patient not found for ID:", patientId);
      return res.status(404).json({ message: 'Patient not found' });
    }

    const patientName = `${patient.firstName} ${patient.lastName || ''}`.trim();

    // 3. Check if bed is already occupied
    const occupied = await IpdAdmission.findOne({ bed: bedId, isDischarged: false });
    if (occupied) {
      return res.status(400).json({ message: 'Selected bed is already occupied' });
    }

    // 4. Create Admission
    const admission = await IpdAdmission.create({
      consultationId,
      ward: wardId,
      room: roomId,
      bed: bedId,
      admissionDate,
      expectedDischargeDate,
      CreatedBy,
      IPaddress,
      sessionId,
      isDischarged: false,
      patientId,
      doctorId,
    });

    // 5. Update Bed status
    await Bed.findByIdAndUpdate(bedId, {
      isOccupied: true,
      occupiedBy: patientId,
    });

    console.log("✅ Admission Payload:", admission);
    res.status(201).json({ message: 'Patient admitted successfully', admission });

  } catch (err) {
    console.error("❌ Admission Error:", err);
    res.status(500).json({ message: 'Admission failed', error: err.message });
  }
});

// GET /ipd/admissions
router.get('/admissions', verifyToken, async (req, res) => {
  try {
    const admissions = await IpdAdmission.find({ isDischarged: false })
      .populate('patientId', 'patientID mobile') // only needed fields
      .populate('doctorId', 'firstName lastName department') // only needed fields
      .populate('ward')
      .populate('room')
      .populate('bed')
      .sort({ admissionDate: -1 })
      .lean();

    const formatted = admissions.map(adm => ({
      ...adm,
      doctorName: adm.doctorId
        ? `${adm.doctorId.firstName} ${adm.doctorId.lastName}`
        : '',
      departmentName: adm.doctorId?.department || '',
      admissionDate: adm.admissionDate || null
    }));

    res.status(200).json({ admissions: formatted });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch admissions', error: err.message });
  }
});


router.post('/addFollowUp', verifyToken, async (req, res) => {
  try {
    console.log("Incoming follow-up data:", req.body); // ✅
    const { admissionId, bp, temperature, pulse, oxygen, notes, followUpDate, IPaddress, prescription } = req.body;
    
    const followUp = new IpdFollowUp({
      admissionId,
      bp,
      temperature,
      pulse,
      oxygen,
      notes,
      prescription,
      followUpDate: followUpDate || new Date(),
      CreatedBy: req.user?.username || "Unknown",
      IPaddress: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
      sessionId: req.headers['x-session-id'],
    });

    await followUp.save();
    res.status(200).json({ message: 'Follow-up saved', followUp });
  } catch (err) {
    console.error("Follow-up save error:", err); // ✅
    res.status(500).json({ error: err.message });
  }
});



// Get follow-ups for an admission
router.get('/getFollowUps/:admissionId', verifyToken, async (req, res) => {
  try {
    const admissionId = req.params.admissionId;
    console.log("Fetching follow-ups for admissionId:", admissionId);

    const data = await IpdFollowUp.find({ admissionId })
      .sort({ createdAt: -1 })
      .populate({
        path: "admissionId",
        populate: [
          { path: "patientId", select: "name" },
          { path: "doctorId", select: "firstName lastName" },
          { path: "ward", select: "name" },
          { path: "room", select: "roomNumber" },
          { path: "bed", select: "bedNumber" }
        ]
      });

    res.status(200).json({ followUps: data });
  } catch (err) {
    console.error("Error in getFollowUps:", err);
    res.status(500).json({ error: err.message });
  }
});



// routes/ipdRoutes.js
// routes/ipdRoutes.js
router.get('/prescriptions/pending', async (req, res) => {
  try {
    console.log("📌 Pending prescription request received");

    const pendingFollowUps = await IpdFollowUp.find({ pending: true })
      .populate({
        path: 'admissionId',
        populate: [
          { path: 'patientId', select: 'name' },
          { path: 'doctorId', select: 'firstName lastName' },
          { path: 'ward', select: 'name' },
          { path: 'room', select: 'roomNumber' },
          { path: 'bed', select: 'bedNumber' }
        ]
      });

    console.log("📌 Raw DB results:", pendingFollowUps);

    const formatted = pendingFollowUps.map(fu => ({
      _id: fu._id,
      admissionId: fu.admissionId,
      prescription: fu.prescription,
      CreatedBy: fu.CreatedBy,
      createdAt: fu.createdAt,
      updatedAt: fu.updatedAt
    }));

    console.log("📌 Formatted response data:", formatted);

    res.status(200).json({
      code: 200,
      followUps: formatted
    });
  } catch (err) {
    console.error("❌ Error fetching pending prescriptions:", err);
    res.status(500).json({ message: err.message });
  }
});

// routes/ipdRoutes.js
router.patch('/markAsGiven/:id', verifyToken, async (req, res) => {
  try {
    const followUpId = req.params.id;
    const prescription = req.body.prescription;

    // Calculate totalAmount here
    const totalAmount = prescription.reduce(
      (sum, p) => sum + (p.amount || 0) * (p.quantity || 0),
      0
    );

    const updatedFollowUp = await IpdFollowUp.findByIdAndUpdate(
      followUpId,
      {
        pending: false,
        prescription,
        totalAmount, // store totalAmount in DB
      },
      { new: true }
    ).populate({
      path: 'admissionId',
      populate: [
        { path: 'patientId', select: 'name' },
        { path: 'doctorId', select: 'firstName lastName' },
        { path: 'ward', select: 'name' },
        { path: 'room', select: 'roomNumber' },
        { path: 'bed', select: 'bedNumber' }
      ]
    });

    if (!updatedFollowUp) {
      return res.status(404).json({ code: 404, message: "Follow-up not found" });
    }

    // Update stock quantity if needed
    const Prescription = require('../models/prescriptionModel');
    for (const item of prescription) {
      if (!item.tabletName || !item.quantity) continue;
      await Prescription.findOneAndUpdate(
        { tabletName: item.tabletName },
        { $inc: { quantity: -item.quantity } }
      );
    }

    res.status(200).json({
      code: 200,
      message: "Marked as given and stock updated",
      followUp: updatedFollowUp
    });

  } catch (error) {
    console.error("Error updating follow-up:", error);
    res.status(500).json({
      code: 500,
      message: "Error updating follow-up"
    });
  }
});


// IPD Dispensed Medicines
router.get('/ipd/prescriptions/dispensed', verifyToken, async (req, res) => {
  try {
    const { fromDate, toDate } = req.query;
    const filter = { pending: false }; // Only dispensed

    if (fromDate && toDate) {
  filter.followUpDate = {
    $gte: new Date(fromDate),
    $lte: new Date(toDate),
  };
}


const dispensedIPD = await IpdFollowUp.find(filter)
  .populate({
    path: 'admissionId',
    populate: [
      { path: 'patientId', select: 'name' },
      { path: 'doctorId', select: 'firstName lastName' },
      { path: 'ward', select: 'name' },
      { path: 'room', select: 'roomNumber' },
      { path: 'bed', select: 'bedNumber' }
    ]
  })
  .sort({ createdAt: -1 });

res.status(200).json({ code: 200, followUps: dispensedIPD });

  } catch (error) {
    console.error("Error fetching dispensed IPD consultations:", error);
    res.status(500).json({ code: 500, message: "Error fetching dispensed IPD consultations" });
  }
});

// GET /ipd/admission/:id
router.get("/admission/:id", async (req, res) => {
  try {
    const admission = await IpdAdmission.findById(req.params.id)
      .populate({
        path: "doctorId",
        select: "firstName lastName department"
      })
      .populate({
        path: "patientId",
        select: "patientID name mobile"
      })
      .populate({
        path: "ward",
        select: "chargesPerDay"
      });

    if (!admission) {
      return res.status(404).json({ message: "Admission not found" });
    }

    const admissionDate = new Date(admission.admissionDate);
    const dischargeDate = new Date(); // default to today until user changes
    const diffDays = Math.ceil((dischargeDate - admissionDate) / (1000 * 60 * 60 * 24)) || 1;
    const bedCharge = diffDays * (admission.ward?.chargesPerDay || 0);

    res.json({
      _id: admission._id,
      patientName: `${admission.patientId.firstName} ${admission.patientId.lastName}`,
      patientId: admission.patientId,
      ipdAdmissionId: admission._id,
      doctorName: `${admission.doctorId.firstName} ${admission.doctorId.lastName}`,
      department: admission.doctorId.department || "",
      admissionDate: admission.admissionDate,
        wardChargesPerDay: admission.ward?.chargesPerDay || 0,
      bedCharge,
      extraBills: [], // frontend can fill this
      payment: bedCharge
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});




// POST /api/ipd/discharge/:admissionId
router.post("/discharge/:admissionId", verifyToken, async (req, res) => {

    console.log("✅ /discharge route hit");
  console.log("📌 Params:", req.params);
  console.log("📌 Body:", req.body);
  try {
    const { admissionId } = req.params;
const {
  presentingComplaints,
  keyFindings,
  course,
  payment,
  sessionId,
  mlcNumber,
  firNumber
} = req.body;


    const admission = await IpdAdmission.findById(admissionId);
    if (!admission) {
      return res.status(404).json({ error: "Admission not found" });
    }

    // Only update minimal fields in admission
    admission.isDischarged = true;
    admission.dischargeDate = new Date();
    admission.dischargeNotes = course; // optional: short summary

    await admission.save();

    // Create discharge record
   await IpdDischarge.create({
  admissionId,
  patientId: admission.patientId,
  doctorId: admission.doctorId,
department: req.body.department || admission.department,
mobileNumber: req.body.mobileNumber || admission.mobileNumber,

  admissionDate: admission.admissionDate,
  dischargeDate: admission.dischargeDate,
  presentingComplaints,
  keyFindings,
  course,
  payment,
  mlcNumber,
  firNumber,
  sessionId
});


    res.status(200).json({ message: "Patient discharged successfully", admission });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/getDischarge/:admissionId", verifyToken, async (req, res) => {
  try {
    const discharge = await IpdDischarge.findOne({ admissionId: req.params.admissionId })
      .populate("patientId")
      .populate("doctorId");

    if (!discharge) {
      return res.status(404).json({ error: "Discharge record not found" });
    }

    res.json({ discharge });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});





module.exports = router;
