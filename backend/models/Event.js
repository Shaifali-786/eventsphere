const mongoose = require("mongoose");

const ticketTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 1 },
    sold: { type: Number, default: 0, min: 0 }
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    organiserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    isOnline: { type: Boolean, default: false },
    dateTime: { type: Date, required: true },
    description: { type: String, required: true },
    banner: { type: String, default: "" },
    speakers: [{ type: String, trim: true }],
    agenda: [{ type: String, trim: true }],
    faqs: [
      {
        question: String,
        answer: String
      }
    ],
    ticketTypes: [ticketTypeSchema],
    status: {
      type: String,
      enum: ["draft", "published", "completed", "cancelled"],
      default: "published"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
