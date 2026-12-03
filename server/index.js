const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
const httpServer = http.createServer(app);
const PORT = process.env.PORT || 3001;

const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

app.use(cors({ origin: allowedOrigin }));

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigin,
    methods: ["GET", "POST"]
  }
});

app.get("/", (req, res) => {
  res.send("Chat server is running.");
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join_room", ({ room, username } = {}) => {
    if (!room) return;

    socket.join(room);
    socket.data.room = room;
    socket.data.username = username || "Guest";

    socket.to(room).emit("receive_message", {
      type: "system",
      message: `${socket.data.username} joined the chat.`,
      time: new Date().toISOString()
    });
  });

  socket.on("send_message", (messageData = {}) => {
    const room = messageData.room || socket.data.room;
    if (!room) return;

    io.to(room).emit("receive_message", {
      ...messageData,
      username: messageData.username || socket.data.username || "Guest",
      time: new Date().toISOString()
    });
  });

  socket.on("leave_room", () => {
    const room = socket.data.room;
    if (room) socket.leave(room);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`Chat server running at http://localhost:${PORT}`);
});