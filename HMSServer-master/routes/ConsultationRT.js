const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const puppeteer = require("puppeteer");
const Consultation = require("../models/ConsultationModel");
const hospitalProfile = require('../models/hospitalProfileModel');
const Patient = require("../models/patientModel");
const Staff = require("../models/staffModel");
const Appointment = require("../models/appointmentModel");
const { verifyToken } = require('../middleware/utilities');

// Add a new consultation
router.post('/createConsultation', verifyToken, async (req, res) => {
  const {
    appointmentID,
    patientId,
    doctorId,
    prescription,
    diagnosis,
    labTests,
    consultationDate,
    ipd,
    additionalNotes,
    followUp,
    customFollowUp
  } = req.body;

  if (!patientId || !doctorId || !prescription || !diagnosis || !labTests) {
    return res.json({ code: 400, error: "Patient, Doctor, Prescription, Diagnosis and Lab Tests are required" });
  }

  let followUpDate = null;

  if (req.body.followUp) {
    const today = new Date();
    switch (req.body.followUp) {
      case "After 3 days": today.setDate(today.getDate() + 3); break;
      case "After 7 days": today.setDate(today.getDate() + 7); break;
      case "After 1 month": today.setMonth(today.getMonth() + 1); break;
      case "After 3 months": today.setMonth(today.getMonth() + 3); break;
      case "After 6 months": today.setMonth(today.getMonth() + 6); break;
      case "After 1 year": today.setFullYear(today.getFullYear() + 1); break;
      case "Custom":
        followUpDate = req.body.customFollowUp || null;
        break;
      default:
        followUpDate = null;
    }
    if (req.body.followUp !== "Custom") {
      followUpDate = today.toISOString().split("T")[0];
    }
  }

  try {
    const newConsultation = new Consultation({
      appointmentID,
      patientId: new mongoose.Types.ObjectId(patientId),
      doctorId: new mongoose.Types.ObjectId(doctorId),
      prescription,
      diagnosis,
      labTests,
      consultationDate,
      additionalNotes,
      ipd,
      followUpVisit: customFollowUp || followUp,
      followUpDate,
      pending: true,
    });

    const savedConsultation = await newConsultation.save();
    res.json({ code: 201, message: "Consultation added successfully", consultation: savedConsultation });
  } catch (error) {
    console.error("Error adding consultation:", error);
    res.json({ code: 500, error: "Failed to add consultation" });
  }
});

// GET all consultations
router.get("/getConsultancyForMed", verifyToken, async (req, res) => {
  try {
    const consultations = await Consultation.find()
      .populate('patientId', 'name')
      .populate('doctorId', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json({ code: 200, consultations });
  } catch (error) {
    res.status(500).json({ code: 500, message: "Error fetching consultations" });
  }
});

// Pending prescriptions
router.get('/prescriptions/pending', verifyToken, async (req, res) => {
  try {
    const pendingConsultations = await Consultation.find({ pending: true })
      .populate('patientId', 'name')
      .populate('doctorId', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.status(200).json({ code: 200, consultations: pendingConsultations });
  } catch (error) {
    console.error("Error fetching pending consultations:", error);
    res.status(500).json({ code: 500, message: "Error fetching pending consultations" });
  }
});

// Mark as given
router.patch('/markAsGiven/:id', verifyToken, async (req, res) => {
  try {
    const consultationId = req.params.id;

    const updated = await Consultation.findByIdAndUpdate(
      consultationId,
      {
        pending: false,
        prescription: req.body.prescription
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({
        code: 404,
        message: "Consultation not found"
      });
    }

    // Deduct stock
    const Prescription = require('../models/prescriptionModel');
    for (const item of req.body.prescription) {
      const medName = item.tabletName;
      const qtyToDeduct = item.quantity || 0;
      if (!medName || qtyToDeduct <= 0) continue;
      await Prescription.findOneAndUpdate(
        { tabletName: medName },
        { $inc: { quantity: -qtyToDeduct } },
        { new: true }
      );
    }

    res.status(200).json({
      code: 200,
      message: "Marked as given and prescription updated",
      consultation: updated
    });

  }catch (error) {
    console.error("Error updating consultation:", error);
    res.status(500).json({
      code: 500,
      message: "Error updating consultation"
    });
  }
});

// Dispensed prescriptions
router.get('/prescriptions/dispensed', verifyToken, async (req, res) => {
  try {
    const { fromDate, toDate } = req.query;
    const filter = { pending: false }; // Only dispensed

    if (fromDate && toDate) {
      filter.consultationDate = {
        $gte: new Date(fromDate),
        $lte: new Date(toDate),
      };
    }

    const dispensedConsultations = await Consultation.find(filter)
      .populate('patientId', 'name')
      .populate('doctorId', 'firstName lastName')
      .sort({ createdAt: -1 });

    res.status(200).json({ code: 200, consultations: dispensedConsultations });
  } catch (error) {
    console.error("Error fetching dispensed consultations:", error);
    res.status(500).json({ code: 500, message: "Error fetching dispensed consultations" });
  }
});


// Get consultations (no date filter)
router.get('/getConsultations', verifyToken, async (req, res) => {
  try {
    const { patientId, doctorId } = req.query;
    const filter = {};
    if (patientId) filter.patientId = patientId;
    if (doctorId) filter.doctorId = doctorId;

    const consultations = await Consultation.find(filter)
      .populate("doctorId")
      .populate("patientId");

    if (!consultations || consultations.length === 0) {
      return res.json({ code: 404, message: "No consultations found" });
    }
    res.json({ code: 200, consultations });
  } catch (error) {
    console.error("Error fetching consultations:", error);
    res.json({ code: 500, error: "Failed to fetch consultations" });
  }
});

// Delete all consultations
router.delete('/deleteAllConsultations', verifyToken, async (req, res) => {
  try {
    const result = await Consultation.deleteMany({});
    res.json({ code: 200, message: "All consultations deleted successfully", deletedCount: result.deletedCount });
  } catch (error) {
    console.error("Error deleting consultations:", error);
    res.json({ code: 500, error: "Failed to delete consultations" });
  }
});

// Summary of dispensed prescriptions (only totalSale and totalPrescriptions)
router.get("/prescriptions/dispensed/summary", verifyToken, async (req, res) => {
  try {
    const { fromDate, toDate } = req.query;
    const filter = { pending: false }; // Only dispensed

    if (fromDate && toDate) {
      filter.consultationDate = {
        $gte: new Date(fromDate),
        $lte: new Date(toDate),
      };
    }

    const consultations = await Consultation.find(filter);

    let totalSale = 0;
    let totalPrescriptions = consultations.length;

    consultations.forEach((c) => {
      if (c.prescription && Array.isArray(c.prescription)) {
        c.prescription.forEach((item) => {
          totalSale += (item.salePrice || 0) * (item.quantity || 0);
        });
      }
    });

    res.json({
      totalSale,
      totalPrescriptions
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error generating summary" });
  }
});

//pdf
router.get("/generateAllConsultationsPdf", verifyToken, async (req, res) => {
  try {
    const { fromDate, toDate, search } = req.query;

    const filter = { pending: false };
    if (fromDate && toDate) {
      filter.consultationDate = {
        $gte: new Date(fromDate),
        $lte: new Date(toDate),
      };
    }

    let consultations = await Consultation.find(filter)
      .populate("patientId", "name")
      .populate("doctorId", "firstName lastName")
      .sort({ createdAt: -1 });

    // Filter by search
    if (search) {
      const s = search.toLowerCase();
      consultations = consultations.filter(c => {
        const p = c.patientId?.name?.toLowerCase() || "";
        const d = `${c.doctorId?.firstName || ""} ${c.doctorId?.lastName || ""}`.toLowerCase();
        return p.includes(s) || d.includes(s);
      });
    }

    // Launch Puppeteer
    const browser = await puppeteer.launch({
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();

    if (!consultations.length) {
      // If no consultations, still return a valid PDF
      const emptyHtml = `
        <html>
          <head>
            <style>
              body { font-family: Arial; text-align: center; padding: 40px; }
            </style>
          </head>
          <body>
            <h2>No consultations found for the selected criteria.</h2>
          </body>
        </html>`;
      await page.setContent(emptyHtml, { waitUntil: "networkidle0" });
      const emptyPdf = await page.pdf({ format: "A4", printBackground: true });
      await browser.close();

      res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="all_reports.pdf"',
      });
      return res.send(emptyPdf);
    }

    // Generate PDF with consultations
    let html = `
      <html>
      <head>
        <style>
          body { font-family: Arial; padding: 20px; }
          h1 { text-align: center; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #000; padding: 8px; font-size: 12px; }
          th { background: #f0f0f0; }
        </style>
      </head>
      <body>
        <h1>Consultation Reports</h1>
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Diagnosis</th>
            </tr>
          </thead>
          <tbody>
    `;

    consultations.forEach(c => {
      html += `
        <tr>
          <td>${c.patientId?.name || ""}</td>
          <td>${c.doctorId?.firstName || ""} ${c.doctorId?.lastName || ""}</td>
          <td>${new Date(c.consultationDate).toLocaleDateString()}</td>
          <td>${Array.isArray(c.diagnosis) ? c.diagnosis.join(", ") : c.diagnosis || ""}</td>
        </tr>`;
    });

    html += `</tbody></table></body></html>`;

    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });

    await browser.close();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="all_reports.pdf"',
    });

    res.send(pdfBuffer);

  } catch (error) {
    console.error("Error generating combined PDF:", error);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});


module.exports = router;
