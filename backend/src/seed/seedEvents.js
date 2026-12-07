import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Event from "../models/Event.js";
import User from "../models/User.js";
import crypto from "crypto";

const organizers = [
  { name: "Lahore Arts Collective", bio: "A community of artists and curators bringing culture to the city since 2014.", verified: true, eventsHosted: 48, email: "hello@lahorearts.example" },
  { name: "TechNation Pakistan", bio: "Pakistan's largest community of developers, founders and tech leaders.", verified: true, eventsHosted: 76, email: "team@technation.example" },
  { name: "Sound & Soul Productions", bio: "Live music producers behind some of the country's best concerts.", verified: true, eventsHosted: 63, email: "book@soundsoul.example" },
  { name: "Foodies United", bio: "Food festivals and masterclasses celebrating local flavours.", verified: true, eventsHosted: 29, email: "eat@foodies.example" },
  { name: "Active Pakistan", bio: "Running, football and outdoor sports events for everyone.", verified: false, eventsHosted: 21, email: "play@activepk.example" },
  { name: "Zen Spaces", bio: "Wellness retreats and mindful community gatherings.", verified: true, eventsHosted: 17, email: "peace@zenspaces.example" },
  { name: "Founders Circle", bio: "Networking and pitch events connecting founders with investors.", verified: true, eventsHosted: 34, email: "join@founders.example" },
  { name: "LearnHub Academy", bio: "Hands-on workshops and bootcamps taught by industry experts.", verified: true, eventsHosted: 52, email: "learn@learnhub.example" },
];

const highlightsByCategory = {
  music: ["Professional sound and lighting", "Food stalls on site", "Meet the artists"],
  tech: ["Expert speakers and panels", "Networking sessions", "Live demos and workshops"],
  business: ["Keynotes from industry leaders", "Structured networking", "Investor Q&A"],
  art: ["Curated exhibits", "Meet the creators", "Family friendly"],
  food: ["Dozens of food stalls", "Live cooking shows", "Tasting passes included"],
  sports: ["Timed and certified route", "Medals for finishers", "Refreshments provided"],
  wellness: ["Guided by certified instructors", "Mats and materials provided", "Calm outdoor setting"],
  education: ["Hands-on practice", "Certificate of completion", "Small, focused groups"],
};

const gallery = ["Main hall", "Previous edition", "Venue view", "Highlights"];

// days = aaj se kitne din baad, hour = kis ghante par
const at = (days, hour) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const makeTickets = (price, capacity, soldPct) => {
  const sold = (cap) => (soldPct >= 1 ? cap : Math.floor(cap * soldPct));
  if (price === 0) {
    return [{ name: "Free Entry", description: "Registration required", price: 0, capacity, sold: sold(capacity) }];
  }
  const std = Math.max(Math.floor(capacity * 0.8), 1);
  const vip = Math.max(capacity - std, 1);
  return [
    { name: "Standard", description: "General admission", price, capacity: std, sold: sold(std) },
    { name: "VIP", description: "Priority access and best seats", price: Math.round((price * 2.2) / 100) * 100, capacity: vip, sold: sold(vip) },
  ];
};

// Har row: [title, category, city, venue, days, hour, price, capacity, soldPct, attendees, rating, featured, organizerIndex, description]
const rows = [
  ["Lahore Tech Summit 2027", "tech", "Lahore", "Expo Centre", 18, 10, 2500, 1500, 0.8, 1840, 4.8, true, 1, "Two days of talks, demos and networking with the best minds in Pakistan's tech scene."],
  ["Sufi Nights Live", "music", "Lahore", "Alhamra Arts Council", 25, 19, 3500, 800, 1, 2650, 4.9, true, 2, "An unforgettable evening of soulful Sufi music under the lights."],
  ["Startup Founders Meetup", "business", "Islamabad", "Jinnah Convention Centre", 12, 17, 0, 600, 0.6, 920, 4.6, true, 6, "Meet fellow founders, share lessons and find your next co-founder or investor."],
  ["Karachi Food Festival", "food", "Karachi", "Frere Hall Gardens", 30, 12, 800, 4000, 0.7, 3400, 4.7, true, 3, "The city's biggest food celebration with 80+ stalls and live cooking shows."],
  ["Contemporary Art Expo", "art", "Lahore", "Gulberg Art Gallery", 35, 11, 1000, 500, 0.5, 610, 4.5, true, 0, "A showcase of bold contemporary work from emerging and established artists."],
  ["Islamabad City Marathon 10K", "sports", "Islamabad", "F-9 Park", 45, 6, 1200, 2500, 0.75, 2100, 4.7, true, 4, "Run through the green heart of the capital in this friendly 10K."],
  ["Mindfulness & Yoga Retreat", "wellness", "Murree", "Pine Hills Resort", 50, 9, 6000, 120, 0.6, 340, 4.9, false, 5, "A restful day in the hills with yoga, meditation and healthy meals."],
  ["AI & Data Science Workshop", "education", "Rawalpindi", "Innovation Hub", 40, 10, 4500, 200, 0.9, 1250, 4.8, false, 7, "Build real machine learning models in a practical one-day workshop."],
  ["Jazz Under the Stars", "music", "Karachi", "Clifton Open Grounds", 55, 20, 2800, 1500, 0.65, 2980, 4.8, false, 2, "Smooth live jazz by the sea with top local and international players."],
  ["Women in Business Conference", "business", "Lahore", "Pearl Continental Ballroom", 60, 9, 3000, 400, 0.55, 780, 4.6, false, 6, "Inspiring talks and mentoring from women leading Pakistan's companies."],
  ["Poetry & Chai Night", "art", "Lahore", "Alhamra Arts Council", 8, 18, 500, 250, 0.4, 310, 4.4, false, 0, "An intimate evening of Urdu and Punjabi poetry over endless cups of chai."],
  ["MERN Stack Bootcamp", "education", "Islamabad", "Knowledge Park", 22, 10, 5000, 80, 0.7, 420, 4.7, false, 7, "Go from basics to a deployed full-stack app with expert mentors."],
  ["Street Food Carnival", "food", "Lahore", "Fortress Stadium Grounds", 15, 16, 600, 3000, 0.8, 3100, 4.6, false, 3, "Taste the best street food Lahore has to offer, all in one place."],
  ["Five-a-Side Football Cup", "sports", "Karachi", "DHA Sports Complex", 20, 15, 1500, 300, 0.9, 860, 4.5, false, 4, "Bring your team and compete in a fast and friendly knockout tournament."],
  ["Qawwali Evening", "music", "Islamabad", "Pak-China Friendship Centre", 28, 19, 3000, 900, 0.7, 1980, 4.8, false, 2, "Traditional qawwali performed by celebrated ensembles."],
  ["Cybersecurity Conference", "tech", "Karachi", "Expo Karachi", 70, 9, 3500, 900, 0.5, 1320, 4.7, false, 1, "Learn how experts defend modern systems, with live hacking demos."],
  ["Sunrise Yoga in the Park", "wellness", "Lahore", "Jilani Park", 5, 6, 0, 150, 0.5, 190, 4.6, false, 5, "Start your weekend with a free open-air yoga session at sunrise."],
  ["Handicrafts & Heritage Fair", "art", "Rawalpindi", "Liaquat Bagh", 33, 11, 300, 2000, 0.4, 1450, 4.5, false, 0, "Traditional crafts, textiles and pottery made by artisans from across the country."],
  ["Investor Pitch Night", "business", "Karachi", "The Second Floor", 17, 18, 1000, 200, 0.85, 540, 4.5, false, 6, "Ten startups, five minutes each, and a panel of active investors."],
  ["Murree Trail Run", "sports", "Murree", "Mall Road Trailhead", 65, 7, 1800, 400, 0.5, 520, 4.8, false, 4, "A scenic trail run through pine forests with stunning mountain views."],
  ["Pastry & Coffee Masterclass", "food", "Islamabad", "Kohsar Culinary Studio", 10, 14, 3500, 40, 0.9, 120, 4.9, false, 3, "Learn to bake café-style pastries and pull the perfect espresso."],
  ["Public Speaking Masterclass", "education", "Karachi", "Beach Luxury Hotel Hall", 27, 16, 2000, 100, 0.6, 260, 4.6, false, 7, "Overcome stage fright and deliver talks people remember."],
  ["Indie Rock Open Air", "music", "Rawalpindi", "Ayub Park Amphitheatre", 42, 19, 2200, 1800, 0.6, 2300, 4.7, false, 2, "The best indie bands of the country on one open-air stage."],
  ["Mental Health Awareness Walk", "wellness", "Islamabad", "Margalla Hills Trailhead", 14, 8, 0, 500, 0.5, 640, 4.7, false, 5, "A friendly community walk to start honest conversations about mental health."],
];

const buildEvents = (ownerId) =>
  rows.map(
    ([title, category, city, venue, days, hour, price, capacity, soldPct, attendees, rating, featured, org, description]) => ({
      owner: ownerId,
      status: "published",
      title,
      description,
      category,
      city,
      venue,
      startDate: at(days, hour),
      endDate: at(days, hour + 3),
      tickets: makeTickets(price, capacity, soldPct),
      organizer: organizers[org],
      highlights: highlightsByCategory[category],
      gallery,
      attendees,
      rating,
      featured,
    })
  );

const seed = async () => {
  await connectDB();

  // Demo organizer: purane events isi ke naam
  let demo = await User.findOne({ email: "demo.organizer@eventify.test" });
  if (!demo) {
    demo = await User.create({
      name: "Demo Organizer",
      email: "demo.organizer@eventify.test",
      password: crypto.randomBytes(24).toString("hex"), // koi login nahi kar sakta
      role: "organizer",
    });
  }

  await Event.deleteMany({ owner: demo._id }); // sirf demo ke events saaf; doosre organizers ke nahi
  await Event.create(buildEvents(demo._id));
  console.log(`Seeded ${rows.length} events for ${demo.email}`);
  await mongoose.connection.close();
};

seed();