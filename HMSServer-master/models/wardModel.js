const mongoose = require('mongoose');

const WardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true, // Prevent duplicate ward names like "ICU Block A"
  },
  chargesPerDay: {
    type: Number,
    required: true, // Cost depends on the ward type like ICU, General, etc.
  },
  description: {
    type: String, // Optional note (e.g., "Deluxe ward with attached bathroom")
  },
  CreatedBy: {
    type: String,
    required: true,
  },
  IPaddress: {
    type: String,
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LoginSession',
  },
}, { timestamps: true });

module.exports = mongoose.model('Ward', WardSchema, 'wards');
