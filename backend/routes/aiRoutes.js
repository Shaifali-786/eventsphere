const express = require("express");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Event = require("../models/Event");
const Order = require("../models/Order");
const { protect } = require("../middleware/auth");

const router = express.Router();

const fallbackDescription = (bullets) => {
  const ideas = String(bullets || "")
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);

  const focus = ideas.length ? ideas.join(", ") : "learning, networking and hands-on sessions";
  return `Join EventSphere for an engaging experience focused on ${focus}. Expect practical sessions, meaningful conversations, and a well-organised agenda designed to help attendees learn, connect, and leave with clear next steps.`;
};

router.post("/generate-description", protect, async (req, res) => {
  const { bullets } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      provider: "fallback",
      description: fallbackDescription(bullets)
    });
  }

  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const result = await model.generateContent(
      `Write a polished 120-word event description from these organiser bullets:\n${bullets}`
    );

    res.json({
      provider: "gemini",
      description: result.response.text()
    });
  } catch (error) {
    res.json({
      provider: "fallback",
      description: fallbackDescription(bullets),
      warning: error.message
    });
  }
});

router.get("/recommendations", protect, async (req, res) => {
  const attended = await Order.find({ attendeeId: req.user._id }).populate("eventId");
  const historyCategories = attended.map((order) => order.eventId?.category).filter(Boolean);
  const preferenceSet = new Set([...(req.user.interests || []), ...historyCategories].map((item) => item.toLowerCase()));

  const events = await Event.find({ status: "published", dateTime: { $gte: new Date() } }).sort({ dateTime: 1 });
  const ranked = events
    .map((event) => {
      const categoryMatch = preferenceSet.has(event.category.toLowerCase());
      const score = categoryMatch ? 90 : Math.max(45, 70 - Math.abs(new Date(event.dateTime) - Date.now()) / 86400000);
      return {
        event,
        score: Math.round(score),
        reason: categoryMatch
          ? `Recommended because you showed interest in ${event.category}.`
          : `Recommended because it is an upcoming ${event.category} event in ${event.city}.`
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  res.json(ranked);
});

router.post("/schedule-builder", protect, async (req, res) => {
  const sessions = String(req.body.sessions || "")
    .split(/\n/)
    .map((session) => session.trim())
    .filter(Boolean);

  const schedule = sessions.map((session, index) => ({
    order: index + 1,
    session,
    reason:
      index === 0
        ? "Starts with broad context to orient the audience."
        : index === sessions.length - 1
          ? "Closes with the most memorable or action-focused segment."
          : "Keeps the event flow balanced between learning and engagement."
  }));

  res.json({ schedule });
});

module.exports = router;
