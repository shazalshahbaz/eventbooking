import mongoose from "mongoose";
import "../config/env.js"; // .env load karta hai
import { connectDB } from "../config/db.js";
import User from "../models/User.js";

const seedAdmin = async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in backend/.env");
    process.exit(1);
  }

  await connectDB();

  const email = ADMIN_EMAIL.toLowerCase().trim();
  const existing = await User.findOne({ email });

  if (existing) {
    existing.role = "admin"; // password nahi chhedte
    await existing.save();
    console.log(`Existing user ${email} is now an admin`);
  } else {
    await User.create({ name: ADMIN_NAME || "Admin", email, password: ADMIN_PASSWORD, role: "admin" });
    console.log(`Admin created: ${email}`);
  }

  await mongoose.connection.close();
};

seedAdmin();