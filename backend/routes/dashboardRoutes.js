const express = require("express");
const Event = require("../models/Event");
const Order = require("../models/Order");
const Refund = require("../models/Refund");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/organizer", protect, authorize("organiser", "admin"), async (req, res) => {
  const eventFilter = req.user.role === "admin" ? {} : { organiserId: req.user._id };
  const events = await Event.find(eventFilter).sort({ dateTime: 1 });
  const eventIds = events.map((event) => event._id);
  const orders = await Order.find({ eventId: { $in: eventIds } }).populate("eventId attendeeId");
  const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
  const revenue = paidOrders.reduce((sum, order) => sum + order.amount, 0);
  const checkedIn = orders.filter((order) => order.checkInStatus === "checked_in").length;
  const attendees = orders.map((order) => ({
    name: order.attendeeId?.name,
    email: order.attendeeId?.email,
    event: order.eventId?.title,
    ticketCode: order.ticketCode,
    amount: order.amount,
    checkInStatus: order.checkInStatus
  }));

  res.json({
    stats: {
      events: events.length,
      registrations: orders.length,
      revenue,
      checkedIn
    },
    events,
    attendees
  });
});

router.get("/admin", protect, authorize("admin"), async (_req, res) => {
  const [users, events, orders, refunds] = await Promise.all([
    User.find().select("-passwordHash").sort({ createdAt: -1 }),
    Event.find().populate("organiserId", "name email").sort({ createdAt: -1 }),
    Order.find().populate("eventId attendeeId").sort({ createdAt: -1 }),
    Refund.find().populate("orderId attendeeId").sort({ createdAt: -1 })
  ]);

  res.json({
    users,
    events,
    orders,
    refunds,
    stats: {
      users: users.length,
      events: events.length,
      orders: orders.length,
      revenue: orders.reduce((sum, order) => sum + (order.paymentStatus === "paid" ? order.amount : 0), 0)
    }
  });
});

module.exports = router;
