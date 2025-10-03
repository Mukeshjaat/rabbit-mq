import express from "express";
import dotenv from "dotenv";
import http from "http";


import patientRoutes from "./routes/patientRoutes";
import { connectRedis } from "./redisClient";
import connectDB from "./config/config";

import { initWebSocket } from "./webSocket/wsServer";

dotenv.config();

const app = express();
const server = http.createServer(app); // use http server for websocket
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/patients", patientRoutes);

server.listen(PORT, async () => {
  await connectDB();
  await connectRedis();
  await initWebSocket(server); // start ws with server
  console.log(`Server running at http://localhost:${PORT}`);
});
