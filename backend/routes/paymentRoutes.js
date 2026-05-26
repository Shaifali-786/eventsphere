const express = require("express");
const Razorpay = require("razorpay");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/create-order", protect, async (req, res) => {
  const amount = Number(req.body.amount || 0);

  if (amount < 0) {
    return res.status(400).json({ message: "Invalid amount" });
  }

  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return res.json({
      provider: "simulated",
      orderId: `sim_${Date.now()}`,
      amount,
      currency: "INR",
      message: "Razorpay keys not configured, using simulated checkout."
    });
  }

  try {
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `eventsphere_${Date.now()}`
    });

    res.json({
      provider: "razorpay",
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: order.id,
      amount,
      currency: order.currency
    });
  } catch (error) {
    res.status(500).json({ message: "Payment order failed", error: error.message });
  }
});

module.exports = router;
