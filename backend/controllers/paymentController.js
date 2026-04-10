const asyncHandler = require('express-async-handler');

// @desc    Create payment intent
// @route   POST /api/payments/create-intent
exports.createPaymentIntent = asyncHandler(async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    res.status(400);
    throw new Error('Invalid amount');
  }

  // If Stripe is configured, create real payment intent
  if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'sk_test_your_stripe_secret_key') {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // cents
      currency: 'usd',
      metadata: { userId: req.user._id.toString() }
    });

    return res.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  }

  // Demo mode: simulate payment
  const demoPaymentId = 'demo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  res.json({
    success: true,
    clientSecret: null,
    paymentIntentId: demoPaymentId,
    demo: true,
    message: 'Payment processed in demo mode'
  });
});

// @desc    Confirm payment
// @route   POST /api/payments/confirm
exports.confirmPayment = asyncHandler(async (req, res) => {
  const { paymentIntentId } = req.body;

  if (!paymentIntentId) {
    res.status(400);
    throw new Error('Payment ID is required');
  }

  // Demo mode check
  if (paymentIntentId.startsWith('demo_')) {
    return res.json({ success: true, status: 'succeeded', demo: true });
  }

  if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'sk_test_your_stripe_secret_key') {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    return res.json({ success: true, status: paymentIntent.status });
  }

  res.json({ success: true, status: 'succeeded' });
});

// @desc    Create Razorpay Order
// @route   POST /api/payments/create-razorpay-order
exports.createRazorpayOrder = asyncHandler(async (req, res) => {
  const { amount } = req.body;
  if (!amount || amount <= 0) {
    res.status(400);
    throw new Error('Invalid amount');
  }

  const Razorpay = require('razorpay');
  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  const options = {
    amount: Math.round(amount * 100), // amount in the smallest currency unit
    currency: "INR",
    receipt: "receipt_order_" + Date.now(),
  };

  try {
    const order = await razorpay.orders.create(options);
    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Razorpay Error:', error);
    res.status(500);
    throw new Error('Some error occured creating Razorpay order');
  }
});
