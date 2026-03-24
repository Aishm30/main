const express = require('express');
const router = express.Router();
const Subscription = require('../models/subscriptionModel');
const { verifyToken } = require('../middleware/utilities'); // Import the verifyToken middleware
 
// Route to create a new subscription
router.post('/subscriptionCreate', verifyToken, async (req, res) => {
  const { activeModules, startDate, endDate, subscriptionPackage, amount } = req.body;

  console.log('Received request body:', req.body);

  if (!activeModules || !startDate || !endDate || !subscriptionPackage || !amount) {
    return res.json({ code: 400, message: 'Please provide all required fields' });
  }

  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const sessionId = req.headers["x-session-id"]; // Just read it, do not check

  try {
    const subscription = new Subscription({
      activeModules,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      subscriptionPackage,
      amount,
      CreatedBy: req.user?._id || "Unknown User",
      IPaddress: clientIp,
      sessionId: sessionId || null  // ✅ Save it
    });

    await subscription.save();
    res.json({ code: 201, message: 'Subscription created successfully', subscription });
  } catch (error) {
    console.error('Error creating subscription:', error);
    res.json({ code: 500, message: 'Error creating subscription', error: error.message });
  }
});


// Route to get a single subscription
router.get('/getSubscription', verifyToken, async (req, res) => {
  
  try {
    const subscription = await Subscription.findOne(); // Assuming there is only one subscription for the hospital
    if (!subscription) {



      return res.json({  code:404,message: 'No subscription found' });
    }
    res.json({code:200 ,subscriptionDetails:subscription} );
  } catch (error) {
    console.error('Error fetching subscription:', error);
    res.json({  code:500, 
      message: 'Error fetching subscription', error: error.message });
  }
});
 
// Route to update a subscription
router.put('/updateSubscription', verifyToken, async (req, res) => {
  const { activeModules, startDate, endDate, subscriptionPackage, amount } = req.body;
  const sessionId = req.headers["x-session-id"]; // Just read it

  try {
    const updatedSubscription = await Subscription.findOneAndUpdate(
      {}, // Find first
      {
        activeModules,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        subscriptionPackage,
        amount,
        sessionId: sessionId  // ✅ Save it
      },
      { new: true }
    );

    if (!updatedSubscription) {
      return res.json({ code: 404, message: 'Subscription not found' });
    }

    res.json({ code: 200, message: 'Subscription updated successfully', updatedSubscription: {
    ...updatedSubscription.toObject(),
    startDate: updatedSubscription.startDate.toISOString().split('T')[0],
    endDate: updatedSubscription.endDate.toISOString().split('T')[0],
  }, });
  } catch (error) {
    console.error('Error updating subscription:', error);
    res.json({ code: 500, message: 'Error updating subscription', error: error.message });
  }
});

// Route to get all subscriptions
router.get('/list', verifyToken, async (req, res) => {
  const sessionId = req.headers["x-session-id"];
  
    if (!sessionId) {
      return res.status(401).json({ code: 401, error: "Missing session ID" });
    }
  
    // ✅ Check sessionId in Auth/User model
    const user = await Auth.findOne({ 
      _id: req.user._id, 
      sessionId: sessionId 
    });
  
    if (!user) {
      return res.status(401).json({ code: 401, error: "Invalid or expired session ID" });
    }
  
  try {
    const subscriptions = await Subscription.find();

    res.json({code:200 ,subscriptionDetails:subscriptions});
  } catch (error) {
    res.json({  code:500,message: 'Error fetching subscriptions', error });

  }
});
 
// Route to get a specific subscription by ID
router.get('/:id', verifyToken, async (req, res) => {
  const sessionId = req.headers["x-session-id"];
  
    if (!sessionId) {
      return res.status(401).json({ code: 401, error: "Missing session ID" });
    }
  
    // ✅ Check sessionId in Auth/User model
    const user = await Auth.findOne({ 
      _id: req.user._id, 
      sessionId: sessionId 
    });
  
    if (!user) {
      return res.status(401).json({ code: 401, error: "Invalid or expired session ID" });
    }
  
  try {
    const subscription = await Subscription.findById(req.params.id);
    if (!subscription) {
      return res.json({   code:404, message: 'Subscription not found' });
    }
    res.json({code:200 ,subscriptionDetails:subscription});
  } catch (error) {
    res.json({ code:500,  message: 'Error fetching subscription', error });
  }
});
 
// Route to update a subscription by ID
router.put('/:id', verifyToken, async (req, res) => {
  const sessionId = req.headers["x-session-id"];
  
    if (!sessionId) {
      return res.status(401).json({ code: 401, error: "Missing session ID" });
    }
  
    // ✅ Check sessionId in Auth/User model
    const user = await Auth.findOne({ 
      _id: req.user._id, 
      sessionId: sessionId 
    });
  
    if (!user) {
      return res.status(401).json({ code: 401, error: "Invalid or expired session ID" });
    }
  
  const { activeModules, startDate, endDate, subscriptionPackage, isActive } = req.body;
 
  try {
    const subscription = await Subscription.findById(req.params.id);
    if (!subscription) {
      return res.json({  code:404, message: 'Subscription not found' });
    }
 
    subscription.activeModules = activeModules || subscription.activeModules;
    subscription.startDate = startDate ? new Date(startDate) : subscription.startDate;
    subscription.endDate = endDate ? new Date(endDate) : subscription.endDate;
    subscription.subscriptionPackage = subscriptionPackage || subscription.subscriptionPackage;
    subscription.isActive = isActive !== undefined ? isActive : subscription.isActive;
 
    await subscription.save();
    res.json({  code:200,message: 'Subscription updated successfully', subscription });
  } catch (error) {
    res.json({  code:500, message: 'Error updating subscription', error });
  }

});
 
// Route to delete all subscriptions
router.delete('/deleteAll', verifyToken, async (req, res) => {
  const sessionId = req.headers["x-session-id"];
  
    if (!sessionId) {
      return res.status(401).json({ code: 401, error: "Missing session ID" });
    }
  
    // ✅ Check sessionId in Auth/User model
    const user = await Auth.findOne({ 
      _id: req.user._id, 
      sessionId: sessionId 
    });
  
    if (!user) {
      return res.status(401).json({ code: 401, error: "Invalid or expired session ID" });
    }
  
  try {
    const result = await Subscription.deleteMany(); // Deletes all documents in the Subscription collection
    res.json({  code:200, message: 'All subscriptions deleted successfully', deletedCount: result.deletedCount });
  } catch (error) {
    res.json({  code:500, message: 'Error deleting all subscriptions', error });
  }
});
 
// Route to delete a subscription by ID
router.delete('/:id', verifyToken, async (req, res) => {
  
  try {
    const subscription = await Subscription.findById(req.params.id);
    if (!subscription) {
      return res.json({  code:404, message: 'Subscription not found' });
    }
 
    await subscription.remove();
    res.json({  code:200,message: 'Subscription deleted successfully' });
  } catch (error) {
    res.json({ code:500, message: 'Error deleting subscription', error });
  }
});
 
module.exports = router;