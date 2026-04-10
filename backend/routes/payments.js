const express = require('express');
const router = express.Router();
const { createPaymentIntent, confirmPayment, createRazorpayOrder } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/create-intent', protect, createPaymentIntent);
router.post('/create-razorpay-order', protect, createRazorpayOrder);
router.post('/confirm', protect, confirmPayment);

module.exports = router;
