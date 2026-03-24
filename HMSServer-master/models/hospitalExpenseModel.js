const mongoose = require('mongoose');

const hospitalExpenseSchema = new mongoose.Schema({
    expenseType: {
        type: String,
        required: true,
    },
   
    date: {
        type: Date,
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    description: {
        type: String,
    },
    file: {
        type: String,
    },
    CreatedBy: {
        type: String,
        
    },
    IPaddress: {
        type: String
      },
    sessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LoginSession', // Reference to your LoginSession model   
    },
    isDeleted: {
        type: Boolean,
        default: false, // New expenses are not deleted by default
    }   

}, { timestamps: true });

const HospitalExpense= mongoose.model('HospitalExpense', hospitalExpenseSchema, 'HospitalExpense');
module.exports = HospitalExpense;