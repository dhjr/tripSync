import { createServer } from "http";
import next from "next";
import { Server } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = 3000;
// when using middleware `hostname` and `port` must be provided below
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(handler);

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("join-session", (sessionId: string) => {
      socket.join(sessionId);
      const roomSize = io.sockets.adapter.rooms.get(sessionId)?.size || 0;
      console.log(`Socket ${socket.id} joined session "${sessionId}". Total in room: ${roomSize}`);
      socket.to(sessionId).emit("user-joined", { userId: socket.id });
    });

    socket.on("update-location", (data: { sessionId: string; userId: string; name: string; lat: number; lng: number }) => {
       // Broadcast to everyone else in the room
       socket.to(data.sessionId).emit("session-update", data);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
