const express = require("express");
const QRCode = require("qrcode");
const Event = require("../models/Event");
const Order = require("../models/Order");
const Notification = require("../models/Notification");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

const makeTicketCode = () => `EVT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

router.post("/", protect, authorize("attendee", "admin"), async (req, res) => {
  try {
    const { eventId, tickets = [], paymentStatus = "paid" } = req.body;
    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const selectedTickets = [];
    let amount = 0;

    tickets.forEach((selection) => {
      const ticket = event.ticketTypes.id(selection.ticketTypeId);
      const quantity = Number(selection.quantity || 0);

      if (!ticket || quantity <= 0) return;
      if (ticket.sold + quantity > ticket.capacity) {
        throw new Error(`${ticket.name} does not have enough seats available`);
      }

      ticket.sold += quantity;
      amount += ticket.price * quantity;
      selectedTickets.push({
        ticketTypeId: ticket._id,
        name: ticket.name,
        quantity,
        price: ticket.price
      });
    });

    if (!selectedTickets.length) {
      return res.status(400).json({ message: "Select at least one valid ticket" });
    }

    const ticketCode = makeTicketCode();
    const qrCode = await QRCode.toDataURL(ticketCode);
    await event.save();

    const order = await Order.create({
      attendeeId: req.user._id,
      eventId,
      tickets: selectedTickets,
      amount,
      paymentStatus,
      paymentProvider: "simulated",
      ticketCode,
      qrCode
    });

    await Notification.create({
      userId: req.user._id,
      message: `Your ticket for ${event.title} is confirmed.`
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ message: "Booking failed", error: error.message });
  }
});

router.get("/mine", protect, async (req, res) => {
  const orders = await Order.find({ attendeeId: req.user._id })
    .populate("eventId")
    .sort({ createdAt: -1 });
  res.json(orders);
});

router.post("/checkin", protect, authorize("organiser", "admin"), async (req, res) => {
  const { ticketCode } = req.body;
  const order = await Order.findOne({ ticketCode }).populate("eventId attendeeId", "title organiserId name email");

  if (!order) {
    return res.status(404).json({ message: "Ticket not found" });
  }

  const event = order.eventId;
  if (req.user.role !== "admin" && event.organiserId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "This ticket belongs to another organiser's event" });
  }

  if (order.checkInStatus === "checked_in") {
    return res.status(409).json({ message: "Ticket is already checked in", order });
  }

  order.checkInStatus = "checked_in";
  order.checkedInAt = new Date();
  await order.save();

  res.json({ message: "Attendee checked in", order });
});

module.exports = router;
