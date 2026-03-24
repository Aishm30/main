const mongoose = require("mongoose");

const loginSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "authentication", // Reference to your Auth model
    required: true,
  },
  loginTime: {
    type: Date,
    default: Date.now,
  },
  logoutTime: {
    type: Date,
    default: null,
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String, // Browser, OS, device info
  },
  location: {
    type: String, // Optional: city/country based on IP
  },
  isSuccess: {
    type: Boolean,
    default: true,
  },
  sessionStatus: {
    type: String,
    enum: ["active", "expired", "logged_out", "terminated"],
    default: "active",
  },
});

module.exports = mongoose.model("LoginSession", loginSessionSchema);
