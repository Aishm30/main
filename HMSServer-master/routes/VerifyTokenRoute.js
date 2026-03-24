const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/utilities'); // Import the verifyToken middleware

// Route to verify the token
router.get('/verifyToken', verifyToken, (req, res) => {
  // If the token is valid, this function will be called.
  res.json({  code:200,message: 'Token is valid.' });
});

module.exports = router;
