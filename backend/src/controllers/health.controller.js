import mongoose from "mongoose";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const DB_STATES = ["disconnected", "connected", "connecting", "disconnecting"];

export const getHealth = asyncHandler(async (req, res) => {
  const data = {
    status: "ok",
    uptime: Math.round(process.uptime()),
    database: DB_STATES[mongoose.connection.readyState],
    timestamp: new Date().toISOString(),
  };
  res.status(200).json(new ApiResponse(200, "Eventify API is running", data));
});