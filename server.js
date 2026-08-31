import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import likeRoutes from "./routes/likeRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import followRoutes from "./routes/followRoutes.js";

import chatRoutes from "./routes/chatRoutes.js";
import chatRequestRoutes from "./routes/chatRequestRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";

import Conversation from "./models/Conversation.js";
import Message from "./models/Message.js";

dotenv.config();

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://creatorlify.netlify.app",
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://creatorlify.netlify.app",
  ],
  credentials: true,
}));


app.use(express.json());

connectDB();

// Existing routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/follows", followRoutes);

// New routes
app.use("/api/chat", chatRoutes);
app.use("/api/chat-requests", chatRequestRoutes);
app.use("/api/activity", activityRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Creatorly API is running",
  });
});

// Socket authentication
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    socket.userId = decoded.id || decoded.userId;

    next();
  } catch (error) {
    next(new Error("Invalid token"));
  }
});

// Socket connection
io.on("connection", (socket) => {
  console.log("User connected:", socket.userId);

  // Personal room
  socket.join(`user:${socket.userId}`);

  // Join conversation room
  socket.on("joinConversation", async (conversationId) => {
    try {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.userId,
      });

      if (!conversation) {
        return;
      }

      socket.join(`conversation:${conversationId}`);

      console.log(
        `User ${socket.userId} joined conversation ${conversationId}`
      );
    } catch (error) {
      console.error("Join Conversation Error:", error);
    }
  });

  // Send real-time message
  socket.on(
    "sendMessage",
    async ({ conversationId, text }) => {
      try {
        if (!text || !text.trim()) {
          return;
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.userId,
        });

        if (!conversation) {
          socket.emit("messageError", {
            error: "Conversation not found",
          });

          return;
        }

        const message = await Message.create({
          conversation: conversationId,
          sender: socket.userId,
          text: text.trim(),
          seenBy: [socket.userId],
        });

        conversation.lastMessage = message._id;
        conversation.lastMessageAt = new Date();

        await conversation.save();

        const populatedMessage = await Message.findById(
          message._id
        ).populate(
          "sender",
          "name username profileImage category level"
        );

        // Conversation ke sabhi users ko message
        io.to(`conversation:${conversationId}`).emit(
          "newMessage",
          populatedMessage
        );

        // Other participant ko personal notification
        const receiverId = conversation.participants.find(
          (id) =>
            id.toString() !== socket.userId.toString()
        );

        if (receiverId) {
          io.to(`user:${receiverId}`).emit(
            "messageNotification",
            populatedMessage
          );
        }
      } catch (error) {
        console.error("Socket Message Error:", error);

        socket.emit("messageError", {
          error: "Message could not be sent",
        });
      }
    }
  );

  // Mark messages as seen
  socket.on(
    "markMessagesSeen",
    async (conversationId) => {
      try {
        await Message.updateMany(
          {
            conversation: conversationId,
            sender: {
              $ne: socket.userId,
            },
            seenBy: {
              $ne: socket.userId,
            },
          },
          {
            $addToSet: {
              seenBy: socket.userId,
            },
          }
        );

        io.to(`conversation:${conversationId}`).emit(
          "messagesSeen",
          {
            conversationId,
            userId: socket.userId,
          }
        );
      } catch (error) {
        console.error(
          "Mark Seen Error:",
          error
        );
      }
    }
  );

  socket.on("disconnect", () => {
    console.log(
      "User disconnected:",
      socket.userId
    );
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(
    `Creatorly server running on port ${PORT}`
  );
});