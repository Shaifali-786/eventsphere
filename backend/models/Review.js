const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    attendeeId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true }
  },
  { timestamps: true }
);

reviewSchema.index({ eventId: 1, attendeeId: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
