const mongoose = require('mongoose');
const { Schema } = mongoose; 

const ConsultationSchema = new mongoose.Schema({
  appointmentID: {
     type: Schema.Types.ObjectId,
     ref: 'appointment',
    required: true,
  },
  patientId: {
  type: Schema.Types.ObjectId,
  ref: 'PatientRegistration',
  required: true,
},
doctorId: {
  type: Schema.Types.ObjectId,
  ref: 'Staff',
  required: true,
},

  prescription: [
    {
      tabletName: {
        type: String,
        required: true,
      },
      days: {
        type: String,
      },
      dosage: {
        morning: {
          type: String,
        },
        afternoon: {
          type: String,
        },
        evening: {
          type: String,
        },


      },
      quantity: { type: Number, },

      amount: { type: String, },

      //report , add these two fields:
    salePrice: { type: Number, default: 0 },
    },
  ],
  diagnosis: {
    type: [String],
  },
  labTests: {
    type: [String],
  },
  consultationDate: {
    type: Date,
  },

  followUpVisit: {
    type: String, // "After 7 days", or "Type manually"
    default: ""
  },

  followUpDate: {
    type: String, //  "25-07-2025"
    default: ""
  },

  additionalNotes: {
    type: String,
  },

  ipd: {
    type: Boolean,
    default: false,
  },


pending: {
  type: Boolean,
  default: true
},
sessionId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'LoginSession', // Reference to your LoginSession model

},


}, { timestamps: true });

const Consultation = mongoose.model('consultation', ConsultationSchema, 'consultation');
module.exports = Consultation;