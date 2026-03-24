// models/IpdFollowUp.js
const mongoose = require("mongoose");

const IpdFollowUpSchema = new mongoose.Schema({
  admissionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "IpdAdmission",
    required: true,
  },
  bp: String,
  temperature: String,
  pulse: String,
  oxygen: String,
  notes: String,
  followUpDate: {
    type: Date,
    default: Date.now,
  },
    prescription: [
    {
      tabletName: { type: String, required: true },
      days: { type: String, required: true },
      dosage: {
        morning: { type: String, default: "0" },
        afternoon: { type: String, default: "0" },
        evening: { type: String, default: "0" },
      },
       amount: { type: Number, default: 0 },
    }
  ],
  CreatedBy: {
    type: String,
    required: true,
  },
  IPaddress: String,
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "LoginSession",
  },
  
  pending: {
  type: Boolean,
  default: true
},
  totalAmount: {
    type: Number,
    default: 0
  }


}, { timestamps: true });

module.exports = mongoose.model("IpdFollowUp", IpdFollowUpSchema, "ipdFollowUps");
