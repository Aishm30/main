const express = require('express');
const router = express.Router();
const HospitalExpense = require('../models/hospitalExpenseModel');
const { verifyToken } = require('../middleware/utilities');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// File upload directory
const uploadBaseDir = process.env.UPLOADS_DIR || 'uploads';
const expenseDir = path.join(__dirname, `../${uploadBaseDir}/expenses`);

if (!fs.existsSync(expenseDir)) {
    fs.mkdirSync(expenseDir, { recursive: true });
}

// Multer setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, expenseDir);
    },
    filename: function (req, file, cb) {
        const filename = Date.now() + path.extname(file.originalname);
        cb(null, filename);
    }
});
const upload = multer({ storage });

// ✅ Add a new hospital expense
router.post('/add', verifyToken, upload.single('file'), async (req, res) => {
    try {
        const { expenseType, date, amount, description, IPaddress, customExpense } = req.body;

        if (!expenseType || !date || !amount) {
            return res.status(400).json({ message: 'expenseType, date, and amount are required' });
        }

        let finalExpenseType = expenseType;
        if (expenseType === 'Miscellaneous' && customExpense) {
            finalExpenseType = `${expenseType}-${customExpense}`;
        }

        const file = req.file ? req.file.filename : null;
        const CreatedBy = req.user ? req.user.id : 'default_user';

        const newExpense = new HospitalExpense({
            expenseType: finalExpenseType,
            date,
            amount,
            description,
            file,
            CreatedBy,
            IPaddress,
            sessionId: req.user?.sessionId // Use sessionId from the authenticated user
        });

        await newExpense.save();
        res.status(201).json({ message: 'Expense added successfully', newExpense });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
});

// ✅ Get all hospital expenses
router.get('/all', verifyToken, async (req, res) => {
    try {
        const expenses = await HospitalExpense.find({isDeleted: false}).sort({ createdAt: -1 });
        res.status(200).json(expenses);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// ✅ Get hospital expenses by date range
router.get('/by-date', verifyToken, async (req, res) => {
    try {
        const { from, to } = req.query;

        if (!from || !to) {
            return res.status(400).json({ message: "From and To dates are required" });
        }

        const fromDate = new Date(from);
        const toDate = new Date(to);
        toDate.setHours(23, 59, 59, 999); // Include entire day

        const expenses = await HospitalExpense.find({
            date: { $gte: fromDate, $lte: toDate }
        }).sort({ date: -1 });

        const totalAmount = expenses.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);

        res.status(200).json({ expenses, totalAmount });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error });
    }
});

// ✅ Get a single hospital expense by ID
router.get('/getExpense/:id', verifyToken, async (req, res) => {
    try {
        const expense = await HospitalExpense.findById(req.params.id);
        if (!expense) return res.status(404).json({ message: 'Expense not found' });

        if (expense.file) {
            const baseUrl = process.env.BASE_URL || "http://localhost:5000";
            expense.fileUrl = `${baseUrl}/uploads/expenses/${expense.file}`;
        }

        res.status(200).json({ code: 200, data: expense });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching expense', error });
    }
});

// ✅ Update hospital expense
router.put('/update/:id', verifyToken, upload.single('file'), async (req, res) => {
    try {
        let { expenseType, customExpense, date, amount, description } = req.body;
        const file = req.file ? req.file.filename : undefined;

        if (expenseType === "Miscellaneous" && customExpense) {
            expenseType = `${expenseType}-${customExpense}`;
        }

        const updateData = { expenseType, date, amount, description };
        if (file) updateData.file = file;

        updateData.sessionId = req.user.sessionId;

        const updatedExpense = await HospitalExpense.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );

        if (!updatedExpense) return res.status(404).json({ message: "Expense not found" });

        res.status(200).json({ message: "Expense updated successfully", updatedExpense });
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
});

// ✅ Delete hospital expense
router.delete('/delete/:id', verifyToken, async (req, res) => {
  try {
    const updatedExpense = await HospitalExpense.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          isDeleted: true,             // ✅ Soft delete flag
          sessionId: req.user.sessionId, // ✅ Track who deleted
        },
      },
      { new: true }
    );

    if (!updatedExpense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.status(200).json({ message: 'Expense soft deleted successfully', expense: updatedExpense });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
});


// ✅ Delete all hospital expenses (optional)
router.delete('/deleteAll', verifyToken, async (req, res) => {
    try {
        const deleteResult = await HospitalExpense.deleteMany({});
        res.status(200).json({
            message: 'All Expenses deleted successfully',
            deletedCount: deleteResult.deletedCount
        });
    } catch (error) {
        res.status(500).json({ message: 'Internal Server Error', error });
    }
});

module.exports = router;
