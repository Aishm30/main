const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
 
// Define the schema
const adminSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    
  },
  email: {
    type: String,
    required: true
  },
  mobileNo: {
    type: Number,
    required: true
  },
  role: {
    type: String,
    // default: 'Super Admin'
  },
  password: {
    type: String,
    required: true
  },
  staffCode: {
    type: String ,
   
  }, 
  patientID: {
    type: String ,
  
  },
  active: {
    type: Boolean,
    default: true
  },
  
  IPaddress: {
    type: String
  },
  CreatedBy: {
    type: String,
    required: true,
    default: null
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  token: {
    type: String
  },
  sessionId:{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LoginSession' // Reference to the LoginSession model
  }
}, { timestamps: true });
 
// Pre-save hook to hash the password before saving
adminSchema.pre('save', async function (next) {
  const user = this;
  // console.log('Pre-save middleware triggered for user:', user.email);

  if (!user.isModified('password')) {
    // console.log('Password not modified. Skipping hashing.');
    return next();
  }
 
  try {
    // console.log('Hashing password...');
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
    // console.log('Password hashed successfully.', user.password);
    next();
  } catch (error) {
    // console.error('Error hashing password:', error);
    return next(error);
  }
});
 
// Generate JWT token
adminSchema.methods.generateAuthToken = function () {
  const token = jwt.sign({ _id: this._id }, process.env.KEYFORTOKEN, { expiresIn: '1d' });
  return token;
};
 
// Method to find a user by email and update their token
adminSchema.statics.findOneAndUpdateToken = async function (email, newToken) {
  return await this.findOneAndUpdate({ email }, { token: newToken }, { new: true });
};

const Auth = mongoose.model("authentication", adminSchema, "authentication");
module.exports = Auth;

