import express from "express";
import dotenv from "dotenv";


import patientRoutes from "./routes/patientRoutes";
import { connectRedis } from "./redisClient";
import connectDB from "./config/config";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/patients", patientRoutes);

app.listen(PORT, async () => {
  await connectDB();
  await connectRedis();
  console.log(`Server running at http://localhost:${PORT}`);
});
