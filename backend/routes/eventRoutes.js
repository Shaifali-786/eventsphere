const express = require("express");
const Event = require("../models/Event");
const Order = require("../models/Order");
const Review = require("../models/Review");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", async (req, res) => {
  const { category, city, price, date, search } = req.query;
  const filter = { status: { $ne: "cancelled" } };

  if (category) filter.category = new RegExp(category, "i");
  if (city) filter.city = new RegExp(city, "i");
  if (date) filter.dateTime = { $gte: new Date(date) };
  if (search) {
    filter.$or = [
      { title: new RegExp(search, "i") },
      { description: new RegExp(search, "i") },
      { category: new RegExp(search, "i") }
    ];
  }

  let events = await Event.find(filter).populate("organiserId", "name email").sort({ dateTime: 1 });

  if (price === "free") {
    events = events.filter((event) => event.ticketTypes.some((ticket) => ticket.price === 0));
  }

  if (price === "paid") {
    events = events.filter((event) => event.ticketTypes.some((ticket) => ticket.price > 0));
  }

  res.json(events);
});

router.post("/", protect, authorize("organiser", "admin"), async (req, res) => {
  try {
    const event = await Event.create({
      ...req.body,
      organiserId: req.user._id
    });
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: "Could not create event", error: error.message });
  }
});

router.get("/mine", protect, authorize("organiser", "admin"), async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { organiserId: req.user._id };
  const events = await Event.find(filter).sort({ createdAt: -1 });
  res.json(events);
});

router.get("/:id", async (req, res) => {
  const event = await Event.findById(req.params.id).populate("organiserId", "name email");

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  const reviews = await Review.find({ eventId: event._id })
    .populate("attendeeId", "name")
    .sort({ createdAt: -1 });

  res.json({ event, reviews });
});

router.patch("/:id", protect, authorize("organiser", "admin"), async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  if (req.user.role !== "admin" && event.organiserId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Only the event organiser can edit this event" });
  }

  Object.assign(event, req.body);
  await event.save();
  res.json(event);
});

router.post("/:id/reviews", protect, authorize("attendee", "admin"), async (req, res) => {
  const paidOrder = await Order.findOne({
    attendeeId: req.user._id,
    eventId: req.params.id,
    paymentStatus: "paid"
  });

  if (!paidOrder && req.user.role !== "admin") {
    return res.status(403).json({ message: "Only attendees with tickets can review this event" });
  }

  try {
    const review = await Review.findOneAndUpdate(
      { attendeeId: req.user._id, eventId: req.params.id },
      { rating: req.body.rating, comment: req.body.comment },
      { upsert: true, new: true, runValidators: true }
    );
    res.status(201).json(review);
  } catch (error) {
    res.status(400).json({ message: "Review failed", error: error.message });
  }
});

module.exports = router;
