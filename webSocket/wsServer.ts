import { WebSocketServer } from "ws";
import { Server } from "http";
import { redisClient, redisSubscriber } from "../redisClient";

let wss: WebSocketServer;

export function initWebSocket(server: Server) {
  wss = new WebSocketServer({ server });

  wss.on("connection", (ws) => {
    console.log("Client connected");

    ws.on("message", (msg) => {
      console.log("Received from client:", msg.toString());
      // Publish into Redis channel
      redisClient.publish("patient_updates", msg.toString());
    });
  });

  // Redis subscriber listens → broadcast to all connected WS clients
  redisSubscriber.subscribe("patient_updates", (message) => {
    console.log("From Redis:", message);
    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(`Update: ${message}`);
      }
    });
  });

  console.log("WebSocket Server running");
}

// For repo/controller use
export async function publishUpdate(payload: any) {
  await redisClient.publish("patient_updates", JSON.stringify(payload));
}
