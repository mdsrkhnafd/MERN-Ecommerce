import app from "./app.js";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { v2 as cloudinary } from "cloudinary";
import Stripe from "stripe"; // 1. Import Stripe

if (process.env.NODE_ENV !== "PRODUCTION") {
  dotenv.config({ path: "./backend/config/config.env" });
}

connectDB();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 2. Initialize Stripe
// Initialization
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY); // Use the 'sk' key here

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.log(`Error: ${error.message}`);
  process.exit(1);
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

process.on("unhandledRejection", (error) => {
  console.log(`Error: ${error.message}`);
  server.close(() => {
    process.exit(1);
  });
});
