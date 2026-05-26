const express = require("express");
const Refund = require("../models/Refund");
const Order = require("../models/Order");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, async (req, res) => {
  const { orderId, reason } = req.body;
  const order = await Order.findById(orderId);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  if (req.user.role !== "admin" && order.attendeeId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "You can request refunds only for your own orders" });
  }

  const refund = await Refund.create({
    orderId,
    attendeeId: order.attendeeId,
    reason
  });

  res.status(201).json(refund);
});

router.get("/", protect, authorize("admin", "organiser"), async (req, res) => {
  const refunds = await Refund.find().populate({
    path: "orderId",
    populate: { path: "eventId" }
  }).populate("attendeeId", "name email").sort({ createdAt: -1 });

  const visibleRefunds =
    req.user.role === "admin"
      ? refunds
      : refunds.filter((refund) => refund.orderId?.eventId?.organiserId?.toString() === req.user._id.toString());

  res.json(visibleRefunds);
});

router.patch("/:id", protect, authorize("admin", "organiser"), async (req, res) => {
  const refund = await Refund.findById(req.params.id).populate({
    path: "orderId",
    populate: { path: "eventId" }
  });

  if (!refund) {
    return res.status(404).json({ message: "Refund not found" });
  }

  if (
    req.user.role !== "admin" &&
    refund.orderId?.eventId?.organiserId?.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({ message: "This refund belongs to another organiser" });
  }

  refund.status = req.body.status;
  refund.decisionNote = req.body.decisionNote || "";
  await refund.save();

  if (refund.status === "approved") {
    refund.orderId.paymentStatus = "refunded";
    await refund.orderId.save();
  }

  res.json(refund);
});

module.exports = router;
