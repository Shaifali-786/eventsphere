const mongoose = require("mongoose");

const orderTicketSchema = new mongoose.Schema(
  {
    ticketTypeId: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    attendeeId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    tickets: [orderTicketSchema],
    amount: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending"
    },
    paymentProvider: { type: String, default: "simulated" },
    ticketCode: { type: String, required: true, unique: true },
    qrCode: { type: String, required: true },
    checkInStatus: {
      type: String,
      enum: ["not_checked_in", "checked_in"],
      default: "not_checked_in"
    },
    checkedInAt: Date
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
