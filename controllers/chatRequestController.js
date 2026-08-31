import ChatRequest from "../models/ChatRequest.js";
import User from "../models/User.js";
import {
  areMutualFollowers,
  getOrCreateConversation,
} from "../utils/chatAccess.js";

// Send chat request
export const sendChatRequest = async (req, res) => {
  try {
    const senderId = req.user.id;
    const receiverId = req.params.userId;

    if (senderId === receiverId) {
      return res.status(400).json({
        error: "You cannot send a chat request to yourself",
      });
    }

    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    // Mutual follow hai to direct conversation create karo
    const mutual = await areMutualFollowers(senderId, receiverId);

    if (mutual) {
      const conversation = await getOrCreateConversation(
        senderId,
        receiverId
      );

      return res.json({
        directChat: true,
        message: "You can chat with this user",
        conversation,
      });
    }

    // Existing request check
    const existingRequest = await ChatRequest.findOne({
      sender: senderId,
      receiver: receiverId,
    });

    if (existingRequest) {
      if (existingRequest.status === "pending") {
        return res.status(400).json({
          error: "Chat request already sent",
          request: existingRequest,
        });
      }

      if (existingRequest.status === "accepted") {
        const conversation = await getOrCreateConversation(
          senderId,
          receiverId
        );

        return res.json({
          directChat: true,
          conversation,
        });
      }

      if (existingRequest.status === "rejected") {
        existingRequest.status = "pending";
        await existingRequest.save();

        return res.json({
          message: "Chat request sent again",
          request: existingRequest,
        });
      }
    }

    // Reverse pending request check
    const reverseRequest = await ChatRequest.findOne({
      sender: receiverId,
      receiver: senderId,
      status: "pending",
    });

    if (reverseRequest) {
      return res.status(400).json({
        error: "This user already sent you a chat request",
        request: reverseRequest,
      });
    }

    const request = await ChatRequest.create({
      sender: senderId,
      receiver: receiverId,
      status: "pending",
    });

    const populatedRequest = await ChatRequest.findById(request._id)
      .populate("sender", "name username profileImage category level")
      .populate("receiver", "name username profileImage category level");

    res.status(201).json({
      message: "Chat request sent",
      request: populatedRequest,
    });
  } catch (error) {
    console.error("Send Chat Request Error:", error);

    res.status(500).json({
      error: "Failed to send chat request",
    });
  }
};

// Get incoming requests
export const getChatRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    const requests = await ChatRequest.find({
      receiver: userId,
      status: "pending",
    })
      .populate(
        "sender",
        "name username profileImage category level"
      )
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error("Get Chat Requests Error:", error);

    res.status(500).json({
      error: "Failed to fetch chat requests",
    });
  }
};

// Accept request
export const acceptChatRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const requestId = req.params.requestId;

    const request = await ChatRequest.findOne({
      _id: requestId,
      receiver: userId,
      status: "pending",
    });

    if (!request) {
      return res.status(404).json({
        error: "Chat request not found",
      });
    }

    request.status = "accepted";
    await request.save();

    const conversation = await getOrCreateConversation(
      request.sender,
      request.receiver
    );

    res.json({
      message: "Chat request accepted",
      conversation,
    });
  } catch (error) {
    console.error("Accept Chat Request Error:", error);

    res.status(500).json({
      error: "Failed to accept chat request",
    });
  }
};

// Reject request
export const rejectChatRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const requestId = req.params.requestId;

    const request = await ChatRequest.findOne({
      _id: requestId,
      receiver: userId,
      status: "pending",
    });

    if (!request) {
      return res.status(404).json({
        error: "Chat request not found",
      });
    }

    request.status = "rejected";
    await request.save();

    res.json({
      message: "Chat request rejected",
    });
  } catch (error) {
    console.error("Reject Chat Request Error:", error);

    res.status(500).json({
      error: "Failed to reject chat request",
    });
  }
};