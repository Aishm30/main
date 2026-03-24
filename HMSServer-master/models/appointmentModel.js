const mongoose = require('mongoose');
const { Schema } = mongoose; 
//newww
const appointmentSchema = new mongoose.Schema({
  appointmentID: {
    type: String,
    required: true,
    unique: true
},
patientID: {
 type: Schema.Types.ObjectId, 
  ref: 'PatientRegistration',  
  required: true,
},
mobile:{
    type: Number,
    required: true,

  },
  name: {
    type: String,
    required: true
},
age: {
    type: Number,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },
  department: {
    type: String,
    required: true,
  },
  doctor: {
  type: Schema.Types.ObjectId,  
  ref: 'Staff',  
  required: true, 
},
  appointmentDate: {
    type: Date,
    required: true,

  },
  reason: {
    type: String,
  },

tokenNum: {
    type: String, // Changed to String for flexibility
    required: true,

},
referBy:{
  type: String,

},
consultationFee:{
  type: Number,
  required: true,

},
bloodGroup:{
  type: String,
},
  bpLevel: {
    type: String,
    required: false,
  },
  oxygenLevel: {
    type: String,
    required: false,
  },
appointmentType: {
  type: String,
  required: true,
},
status: {
  type: String,
  enum: ['open','consult' ,'closed' ],
  default: 'open'
},
CreatedBy: {
    type: String,
    required: true
},
closedReason: {
  type: String,

},
IPaddress: {
    type: String
  },
  active: {
    type: Boolean,
    default: true,  // By default, appointments are active
  },
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LoginSession', // Reference to your LoginSession model
  }

}, { timestamps: true });
module.exports = mongoose.model('appointment', appointmentSchema ,'appointment');