const mongoose = require('mongoose');

// Define the schema for subscriptions
const subscriptionSchema = new mongoose.Schema({
  activeModules: {
    type: [String], // Array of module names that are active
    required: true
  },
  startDate: {
    type: Date,
    required: true,
    default: Date.now // Default to current date
  },
  endDate: {
    type: Date,
    required: true
  },
  subscriptionPackage: {
    type: String,
    enum: ['7 days', '15 days', '30 days', '1 year'], // Allowed subscription packages
    required: true
  },
  amount: {
    type: Number, // Field for subscription amount
    required: true, // Make it mandatory
  },
  isActive: {
    type: Boolean,
    default: true // Automatically active when subscription is created
  },
  CreatedBy: {
    type: String,
    required: true
  },
  IPaddress: {
    type: String
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LoginSession', // Reference to your LoginSession model
  }
}, { timestamps: true }); // Automatically adds createdAt and updatedAt fields

// Define the model for the collection
const Subscription = mongoose.model('Subscription', subscriptionSchema);

module.exports = Subscription;
