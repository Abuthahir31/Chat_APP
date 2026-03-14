const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const socket = require("socket.io");

require("dotenv").config();

const authRoutes = require("./routes/auth");
const Message = require("./models/Message");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

mongoose.connect("mongodb://127.0.0.1:27017/chat");

// Fetch all saved messages
app.get("/api/messages", async (req, res) => {
  const messages = await Message.find().sort({ createdAt: 1 });
  res.json(messages);
});

const server = http.createServer(app);

const io = socket(server, {
  cors: {
    origin: "*",
  },
});

let usersInGroup = [];

io.on("connection", (socket) => {
  console.log("User connected");

  socket.on("joinGroup", (user) => {
    if (!usersInGroup.includes(user)) {
      usersInGroup.push(user);
    }

    io.emit("users", usersInGroup);
  });

  socket.on("sendMessage", async (data) => {
    // Only allow messages when 3+ users have joined
    if (usersInGroup.length < 3) return;

    const msg = await Message.create(data);

    io.emit("receiveMessage", msg);
  });
});

server.listen(5000, () => {
  console.log("Server running");
});