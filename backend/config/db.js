import mongoose from "mongoose";
import dns from "node:dns";

// Force the app to use Google's public DNS servers for resolution
dns.setServers(["8.8.8.8", "8.8.4.4"]);

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database Name: ${conn.connection.name}`);
  } catch (error) {
    console.log(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};
