import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { startExpiryJob } from "./jobs/expireBookings.js";
import { seedCategories } from "./services/category.service.js";

const startServer = async () => {
  await connectDB();
  await seedCategories();
  startExpiryJob();
  app.listen(env.port, () => {
    console.log(`Eventify API running on http://localhost:${env.port} [${env.nodeEnv}]`);
  });
};

startServer();

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  process.exit(1);
});