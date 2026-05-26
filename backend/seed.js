require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");
const User = require("./models/User");
const Event = require("./models/Event");
const Order = require("./models/Order");
const Refund = require("./models/Refund");
const Review = require("./models/Review");
const Notification = require("./models/Notification");

const run = async () => {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    Order.deleteMany({}),
    Refund.deleteMany({}),
    Review.deleteMany({}),
    Notification.deleteMany({})
  ]);

  const passwordHash = await bcrypt.hash("Password@123", 10);

  const [admin, organiser, attendee] = await User.create([
    {
      name: "Admin Demo",
      email: "admin@eventsphere.dev",
      passwordHash,
      role: "admin",
      interests: ["Technology", "Startup"]
    },
    {
      name: "Shaif Organiser",
      email: "organiser@eventsphere.dev",
      passwordHash,
      role: "organiser",
      interests: ["Technology", "Design"]
    },
    {
      name: "Ram Attendee",
      email: "attendee@eventsphere.dev",
      passwordHash,
      role: "attendee",
      interests: ["Technology", "AI", "Startup"]
    }
  ]);

  const tomorrow = new Date(Date.now() + 1000 * 60 * 60 * 24);
  const nextWeek = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);

  await Event.create([
    {
      organiserId: organiser._id,
      title: "DevFusion AI Builders Night",
      category: "Technology",
      city: "Lucknow",
      venue: "Innovation Hub Auditorium",
      dateTime: tomorrow,
      description:
        "A hands-on event for students building AI products, featuring demos, rapid workshops, and networking with developer teams.",
      banner:
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1400&q=80",
      speakers: ["Aditi Sharma", "Karan Mehta"],
      agenda: ["Opening keynote", "AI product workshop", "Student demo showcase", "Networking"],
      faqs: [
        { question: "Do I need a laptop?", answer: "Yes, bring a charged laptop for the workshop." },
        { question: "Is food included?", answer: "Snacks and tea are included." }
      ],
      ticketTypes: [
        { name: "General", price: 199, capacity: 120 },
        { name: "VIP", price: 499, capacity: 30 }
      ]
    },
    {
      organiserId: organiser._id,
      title: "Startup Pitch Saturday",
      category: "Startup",
      city: "Delhi",
      venue: "CoWork Central",
      dateTime: nextWeek,
      description:
        "Founders, designers, and engineers meet for a pitch practice day with mentor feedback and investor-style scoring.",
      banner:
        "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=80",
      speakers: ["Neha Verma", "Rohit Sinha"],
      agenda: ["Founder stories", "Pitch practice", "Mentor feedback", "Awards"],
      ticketTypes: [
        { name: "Free Pass", price: 0, capacity: 80 },
        { name: "Mentor Table", price: 299, capacity: 20 }
      ]
    }
  ]);

  console.log("Seed complete");
  console.log("Admin: admin@eventsphere.dev / Password@123");
  console.log("Organiser: organiser@eventsphere.dev / Password@123");
  console.log("Attendee: attendee@eventsphere.dev / Password@123");
  console.log(`Created users: ${admin.email}, ${organiser.email}, ${attendee.email}`);
  process.exit(0);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
