const express = require('express');
const router = express.Router();
const Prescription = require('../models/prescriptionModel');
const { verifyToken } = require('../middleware/utilities'); // Import the verifyToken middleware

// Add a new prescription
router.post('/addprescriptions', verifyToken, async (req, res) => {
  try {
    // Create the prescription with data from the request body
    const prescription = new Prescription({
      ...req.body,
      sessionId: req.user?.sessionId // ✅ Add sessionId
    });

    console.log("prescription", prescription);

    const savedPrescription = await prescription.save();
    res.status(201).json({
      code: 201,
      message: 'Prescription added successfully',
      prescription: savedPrescription
    });
  } catch (error) {
    console.error('Error adding prescription:', error);
    res.status(400).json({
      code: 400,
      error: 'Failed to add prescription',
      details: error.message
    });
  }
});


router.get('/prescriptions/:id', verifyToken, async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ code: 400, error: 'Prescription ID is required' });
  }

  try {
    const prescription = await Prescription.findById(id);

    if (!prescription) {
      return res.status(404).json({ code: 404, error: 'Prescription not found' });
    }

    res.status(200).json({
      code: 200,
      prescription: {
        _id: prescription._id,
        tabletName: prescription.tabletName,
        dosageMg: prescription.dosageMg,
        quantity: prescription.quantity,
        description: prescription.description,
        active: prescription.active,
        stockDate: prescription.stockDate || prescription.createdAt,
        createdAt: prescription.createdAt,
        updatedAt: prescription.updatedAt,
      },
    });

  } catch (error) {
    console.error('Error fetching prescription:', error);
    res.status(500).json({ code: 500, error: 'Failed to fetch prescription', details: error.message });
  }
});



router.get('/tablets', verifyToken, async (req, res) => {
  try {
    const tabletNames = await Prescription.distinct('tabletName');
    res.status(200).json({ code: 200, tabletNames });
  } catch (error) {
    console.error('Error fetching tablet names:', error);
    res.status(500).json({ code: 500, error: 'Failed to fetch tablet names', details: error.message });
  }
});

router.post('/addpharmaprescriptions', verifyToken, async (req, res) => {
  try {
    const prescriptionsData = req.body;

    if (!Array.isArray(prescriptionsData) || prescriptionsData.length === 0) {
      return res.status(400).json({
        code: 400,
        error: 'Invalid data. Expected an array of prescriptions.'
      });
    }

    const results = [];

    for (const data of prescriptionsData) {
      const { tabletName, quantity, dosageMg, description, active, stockDate } = data;

      if (!tabletName) continue;

      // ✅ Instead of findOneAndUpdate, always create new:
      const newPrescription = new Prescription({
        tabletName: tabletName.trim(),
        quantity: quantity || 0,
        dosageMg,
        description,
        active,
        stockDate
      });

      const savedPrescription = await newPrescription.save();
      results.push(savedPrescription);
    }

    res.status(201).json({
      code: 201,
      message: 'Pharma prescriptions added successfully',
      prescriptions: results
    });

  } catch (error) {
    console.error('Error adding pharma prescriptions:', error);
    res.status(400).json({
      code: 400,
      error: 'Failed to add prescriptions',
      details: error.message
    });
  }
});





router.get('/prescriptions', verifyToken, async (req, res) => {
  try {
    const { fromDate, toDate } = req.query;

    // If both dates are provided, build the date filters
    let dateFilter = {};
    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);

      dateFilter = {
        $or: [
          { stockDate: { $gte: from, $lte: to } },
          { stockDate: null, createdAt: { $gte: from, $lte: to } }
        ]
      };
    }

    // Compose the final filter - if dateFilter empty, fetch all
    const filter = Object.keys(dateFilter).length ? dateFilter : {};

    const prescriptions = await Prescription.find(filter);

    const result = prescriptions.map((p) => {
      let stockDate = p.stockDate || p.createdAt;

      if (stockDate instanceof Date) {
        stockDate = stockDate.toISOString();
      }

      return {
        _id: p._id,
        tabletName: p.tabletName,
        dosageMg: p.dosageMg,
        quantity: p.quantity,
        description: p.description,
        active: p.active,
        stockDate: stockDate,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      };
    });

    res.status(200).json({ code: 200, prescriptions: result });
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    res.status(500).json({ code: 500, error: 'Failed to fetch prescriptions', details: error.message });
  }
});


router.put('/editPrescriptions/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      tabletName,
      quantity,
      dosageMg,
      description,
      active,
      stockDate,
    } = req.body;

    // Basic validation
    if (!id) {
      return res.status(400).json({ code: 400, error: 'Prescription ID is required' });
    }

    if (!tabletName || tabletName.trim() === '') {
      return res.status(400).json({ code: 400, error: 'Tablet name is required' });
    }

    // Build dynamic update object
    const updateFields = {
      tabletName: tabletName.trim(),
    };

    // Add optional fields if they exist
    if (quantity != null) updateFields.quantity = quantity;
    if (dosageMg != null) updateFields.dosageMg = dosageMg;
    if (description != null) updateFields.description = description;
    if (active != null) updateFields.active = active;
    if (stockDate != null) updateFields.stockDate = stockDate;

    // Attempt to update
    const updatedPrescription = await Prescription.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!updatedPrescription) {
      return res.status(404).json({ code: 404, error: 'Prescription not found' });
    }

    return res.status(200).json({
      code: 200,
      message: 'Prescription updated successfully',
      prescription: updatedPrescription,
    });

  } catch (err) {
    console.error('Failed to update prescription:', err);
    return res.status(500).json({
      code: 500,
      error: 'Internal server error',
      details: err.message,
    });
  }
});



// Edit a prescription by ID
router.put('/editPrescription/:id', verifyToken, async (req, res) => {
  const { id } = req.params; // Get prescription ID from URL
  const { tabletName, quantity, dosageMg, description, active } = req.body;

  if (!id || !tabletName || tabletName.trim() === '') {
    return res.status(400).json({ code: 400, error: 'Prescription ID and tablet name are required' });
  }

  try {
    // Find prescription by ID and update fields
    const updatedPrescription = await Prescription.findByIdAndUpdate(
      id,
      { tabletName: tabletName.trim(), quantity, dosageMg, description, active, stockDate },
      { new: true } // Return the updated document
    );

    if (!updatedPrescription) {
      return res.status(404).json({ code: 404, error: 'Prescription not found' });
    }

    res.status(200).json({ code: 200, message: 'Prescription updated successfully', updatedPrescription });

  } catch (error) {
    console.error('Error updating prescription:', error);
    res.status(500).json({ code: 500, error: 'Failed to update prescription', details: error.message });
  }
});

router.put('/editpharmaPrescription/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { tabletName, quantity, dosageMg } = req.body;

  if (!id || !tabletName || tabletName.trim() === '') {
    return res.status(400).json({ code: 400, error: 'Prescription ID and tablet name are required' });
  }

  try {
    const updatedPrescription = await Prescription.findByIdAndUpdate(
      id,
      { tabletName: tabletName.trim(), quantity, dosageMg },
      { new: true }
    );

    if (!updatedPrescription) {
      return res.status(404).json({ code: 404, error: 'Prescription not found' });
    }

    res.status(200).json({ code: 200, message: 'Prescription updated successfully', updatedPrescription });

  } catch (error) {
    console.error('Error updating prescription:', error);
    res.status(500).json({ code: 500, error: 'Failed to update prescription', details: error.message });
  }
});


// Delete a prescription by ID
router.delete('/deletePrescription/:id', verifyToken, async (req, res) => {
  const { id } = req.params; // Get prescription ID from URL

  if (!id) {
    return res.status(400).json({ code: 400, error: 'Prescription ID is required for deletion' });
  }

  try {
    // Find and delete prescription by ID
    const deletedPrescription = await Prescription.findByIdAndDelete(id);

    if (!deletedPrescription) {
      return res.status(404).json({ code: 404, error: 'Prescription not found' });
    }

    res.status(200).json({ code: 200, message: 'Prescription deleted successfully' });
  } catch (error) {
    console.error('Error deleting prescription:', error);
    res.status(500).json({ code: 500, error: 'Failed to delete prescription', details: error.message });
  }
});

router.get('/mediciensQuantity', async (req, res) => {
  try {
    const tablets = await Prescription.aggregate([
      {
        $group: {
          _id: '$tabletName',
          totalQuantity: { $sum: '$quantity' }
        }
      },
      {
        $project: {
          _id: 0,
          tabletName: '$_id',
          totalQuantity: 1
        }
      }
    ]);

    res.status(200).json({ tablets });
  } catch (error) {
    console.error('Error fetching tablets with quantity:', error);
    res.status(500).json({ message: 'Failed to fetch tablet quantities.' });
  }
});



module.exports = router;