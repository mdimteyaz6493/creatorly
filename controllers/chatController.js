import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import {
  canChat,
  getOrCreateConversation,
} from "../utils/chatAccess.js";

// Get/create conversation with user
export const startConversation = async (req, res) => {
  try {
    const userId = req.user.id;
    const otherUserId = req.params.userId;

    if (userId === otherUserId) {
      return res.status(400).json({
        error: "You cannot chat with yourself",
      });
    }

    const allowed = await canChat(userId, otherUserId);

    if (!allowed) {
      return res.status(403).json({
        error: "Chat is not available. Follow each other or get the chat request accepted.",
        chatAllowed: false,
      });
    }

    const conversation = await getOrCreateConversation(
      userId,
      otherUserId
    );

    const populated = await Conversation.findById(conversation._id)
      .populate(
        "participants",
        "name username profileImage category level"
      )
      .populate("lastMessage");

    res.json({
      chatAllowed: true,
      conversation: populated,
    });
  } catch (error) {
    console.error("Start Conversation Error:", error);

    res.status(500).json({
      error: "Failed to start conversation",
    });
  }
};

// Get all conversations
export const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate(
        "participants",
        "name username profileImage category level"
      )
      .populate("lastMessage")
      .sort({
        lastMessageAt: -1,
        updatedAt: -1,
      });

    res.json(conversations);
  } catch (error) {
    console.error("Get Conversations Error:", error);

    res.status(500).json({
      error: "Failed to fetch conversations",
    });
  }
};

// Get messages
export const getMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const conversationId = req.params.conversationId;

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId,
    });

    if (!conversation) {
      return res.status(404).json({
        error: "Conversation not found",
      });
    }

    const messages = await Message.find({
      conversation: conversationId,
    })
      .populate(
        "sender",
        "name username profileImage category level"
      )
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.error("Get Messages Error:", error);

    res.status(500).json({
      error: "Failed to fetch messages",
    });
  }
};

// Send message through REST
export const sendMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    const conversationId = req.params.conversationId;

    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        error: "Message cannot be empty",
      });
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: userId,
    });

    if (!conversation) {
      return res.status(404).json({
        error: "Conversation not found",
      });
    }

    const otherUserId = conversation.participants.find(
      (id) => id.toString() !== userId.toString()
    );

    const allowed = await canChat(userId, otherUserId);

    if (!allowed) {
      return res.status(403).json({
        error: "You are not allowed to chat with this user",
      });
    }

    const message = await Message.create({
      conversation: conversationId,
      sender: userId,
      text: text.trim(),
      seenBy: [userId],
    });

    conversation.lastMessage = message._id;
    conversation.lastMessageAt = new Date();

    await conversation.save();

    const populatedMessage = await Message.findById(message._id)
      .populate(
        "sender",
        "name username profileImage category level"
      );

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error("Send Message Error:", error);

    res.status(500).json({
      error: "Failed to send message",
    });
  }
};