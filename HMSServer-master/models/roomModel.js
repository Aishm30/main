const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  wardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ward',
    required: true,
  },
  roomNumber: {
    type: String,
    required: true,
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

module.exports = mongoose.model('Room', RoomSchema, 'rooms');
