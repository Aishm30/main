const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  tabletName: {
    type: String,
    required: true, // Tablet name is mandatory
    trim: true, // Removes extra spaces
  },
  quantity: {
    type: Number,
    required: true, // Quantity is mandatory
    min: 1, // Ensure at least 1 tablet
  },
  dosageMg: {
    type: Number,
    required: true, // Dosage in mg is mandatory
    min: 1, // Ensure positive values
  },
  description: {
    type: String,
     // Optional field for additional details
    trim: true,
  },
  stockDate: {
  type: Date, // or String if you prefer
},
  active: {
    type: Boolean,
    default: true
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
  }
},{ timestamps: true });

const Prescription = mongoose.model('Prescription', prescriptionSchema, 'Prescription');

module.exports = Prescription;