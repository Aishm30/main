const express = require('express');
const router = express.Router();
const Auth = require('../models/authModel');
const Subscription=require("../models/subscriptionModel")
const bcrypt = require('bcryptjs'); // For password hashing
const jwt = require('jsonwebtoken'); // For generating JWT
const { verifyToken } =require('../middleware/utilities')
const LoginSession = require('../models/loginSession');

router.get("/verify-session", verifyToken, async (req, res) => {
  try {
    const { _id, sessionId } = req.user;

    // Check if the LoginSession exists, is linked to this user, and is active
    const session = await LoginSession.findOne({
      _id: sessionId,
      userId: _id,
      sessionStatus: 'active'
    });

    if (!session) {
      return res.status(401).json({ valid: false, message: "Session invalid or expired" });
    }

    res.json({ valid: true });
  } catch (err) {
    res.status(401).json({ valid: false, message: "Invalid token or session" });
  }
});


// Registration Route
router.post("/register", async (req, res) => {
    const { firstName, lastName, email, mobileNo, password, role, CreatedBy } = req.body;

    if (!firstName || !lastName || !email || !mobileNo || !password) {
        return res.json({ code:400, message: 'All fields are required' });
    }

    try {
        const existingUser = await Auth.findOne({ email });
        if (existingUser) {
            return res.json({  code:400, message: 'Email already in use' });
        }

        // Get client IP address
        const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
        const CreatedBy = "Null";
        // Create a new user instance with the IP address
        const newUser = new Auth({
            firstName,
            lastName,
            email,
            mobileNo,
            password,
            role,
            IPaddress: clientIp,
            CreatedBy
        });

        await newUser.save();
        res.json({ code:201, message: "User registered successfully" });
    } catch (error) {
        // console.error('Registration error:', error);
        res.json({  code:500, message: 'Internal Server Error' });
    }
});



// Login Route
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.json({ code: 400, message: "Email and password are required" });
  }

  try {
    const existingUser = await Auth.findOne({ email });
    if (!existingUser) {
      return res.json({ code: 404, message: "User not found" });
    }

    let remainingDays = null;

    if (existingUser.role !== "Super Admin") {
      const subscription = await Subscription.findOne();
      if (subscription) {
        const currentDate = new Date();
        const endDate = new Date(subscription.endDate);
        const timeDiff = endDate - currentDate;
        remainingDays = Math.ceil(timeDiff / (1000 * 3600 * 24));
        if (remainingDays < 0) {
          return res.json({
            code: 406,
            message: "Subscription expired",
            subscriptionExpired: true,
            remainingDays: 0,
          });
        }
      } else {
        return res.json({
          code: 405,
          message: "Subscription not set",
          subscriptionExpired: true,
        });
      }
    }

    const isPasswordValid = await bcrypt.compare(password, existingUser.password);
    if (!isPasswordValid) {
      await LoginSession.create({
        userId: existingUser._id,
        ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
        userAgent: req.headers['user-agent'],
        isSuccess: false,
        sessionStatus: 'terminated'
      });
      return res.json({ code: 401, message: "Invalid Password" });
    }

    // ✅ Create login session FIRST
    const session = await LoginSession.create({
      userId: existingUser._id,
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
      isSuccess: true,
      sessionStatus: 'active'
    });

    // ✅ Save sessionId in user document
    //existingUser.sessionId = session._id;
    //await existingUser.save();

    // ✅ Generate token with sessionId
    const token = jwt.sign(
      {
        _id: existingUser._id,
        email: existingUser.email,
        role: existingUser.role,
        sessionId: session._id,
      },
      process.env.KEYFORTOKEN,
      { expiresIn: "1d" }
    );

    res.json({
      code: 200,
      message: "Login successful",
      token,
      sessionId: session._id, // ✅ Send sessionId too!
      user: existingUser,
      remainingDays: remainingDays !== null ? remainingDays : null,
    });
  } catch (error) {
    res.json({ code: 500, message: "Internal Server Error" });
  }
});




//Get User details
router.get("/allUsers", verifyToken, async (req, res) => { // Apply the verifyToken middleware to protect this route
    try {
        const users = await Auth.find();
        // console.log('All users:', users);
        res.json(users);
    } catch (error) {
        // console.error('Error fetching users:', error);
        res.json({  code:500, message: 'Internal Server Error' });
    }
});
// Delete User by ID Route
router.delete('/delete/:id', verifyToken, async (req, res) => {
    try {
        const { id } = req.params; // Get the user ID from the request params

        // Find and delete the user by ID
        const deletedUser = await Auth.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.json({  code:404, message: "User not found" });
        }
        res.json({ code:200, message: "User deleted successfully" });
    } catch (error) {
        // console.error('Error deleting user:', error);
        res.json({  code:500, message: "Internal Server Error" });
    }
});
// Logout Route
router.post('/logout', async (req, res) => {
  const { sessionId, status } = req.body;

  if (!sessionId) {
    return res.status(400).json({ message: "Session ID is required" });
  }

  const sessionStatus = status || "logged_out"; // Default to 'logged_out' if status is not provided

  try {
    const session = await LoginSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    session.sessionStatus = sessionStatus;;
    session.logoutTime = new Date();
    await session.save();

    res.json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});




module.exports = router;
