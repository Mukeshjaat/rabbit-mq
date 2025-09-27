import mongoose from "mongoose";
import dotenv from "dotenv";

const connectDB = async () => {
  const mongoUrl = process.env.MongoDB_URL;
  if (!mongoUrl) {
    throw new Error("MongoDB_URL environment variable is not defined");
  }
  await mongoose.connect(mongoUrl, { dbName: "hospitalDB" });
  console.log("Connected to MongoDB");
};

export default connectDB;