const mongoose = require("mongoose");

const moduleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true, // Ensure no duplicate modules
      trim: true,
    },
    sessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'LoginSession', // Reference to your LoginSession model
          },
    isDeleted: {
      type: Boolean,
      default: false, // New modules are not deleted by default
    },
  },
  {
    timestamps: true, // Add createdAt and updatedAt timestamps
  }
);

const Module = mongoose.model("Module", moduleSchema);

module.exports = Module;
