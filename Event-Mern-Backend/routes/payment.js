const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { protect, isStudent } = require('../middleware/auth');

const router = express.Router();

// Setup Razorpay client
const razorpayClient = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Protect all routes with student credentials
router.use(protect, isStudent);

// 1. POST /api/payment/create-order - Create Razorpay Order
router.post('/create-order', async (req, res) => {
  const { amount } = req.body;
  console.log(`🔵 Received create-order request, amount: ${amount}`);

  try {
    const options = {
      amount: amount * 100, // convert rupees to paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
      payment_capture: 1 // auto capture
    };

    const order = await razorpayClient.orders.create(options);
    console.log(`🟢 Razorpay Order Created:`, order);

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      status: 'CREATED'
    });
  } catch (error) {
    console.error(`🔴 Order creation failed:`, error.message);
    return res.status(500).json({ error: error.message });
  }
});

// 2. POST /api/payment/verify - Verify Payment Signature
router.post('/verify', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  console.log(`🟡 Payment verification request:`, req.body);

  try {
    const text = `${razorpay_order_id}|${razorpay_payment_id}`;
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    if (generatedSignature === razorpay_signature) {
      console.log(`✅ Payment verified successfully for order: ${razorpay_order_id}`);
      return res.status(200).json({ status: 'SUCCESS' });
    } else {
      console.error(`❌ Payment verification failed: Signature mismatch`);
      return res.status(400).json({ status: 'FAILED', error: 'Signature verification failed' });
    }
  } catch (error) {
    console.error(`❌ Payment verification error:`, error.message);
    return res.status(500).json({ status: 'FAILED', error: error.message });
  }
});

module.exports = router;
