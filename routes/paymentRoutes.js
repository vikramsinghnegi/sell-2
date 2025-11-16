// backend/routes/paymentRoutes.js
// Simplified: delegates to paymentController for all logic
const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");

// Route: Create a Razorpay order
router.post("/create-order", paymentController.createOrder);

// Route: Verify payment and send download email
router.post("/verify", paymentController.verifyPayment);

module.exports = router;
