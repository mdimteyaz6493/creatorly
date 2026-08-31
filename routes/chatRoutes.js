import express from "express";

import {
  startConversation,
  getConversations,
  getMessages,
  sendMessage,
} from "../controllers/chatController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/conversations",
  protect,
  getConversations
);

router.post(
  "/start/:userId",
  protect,
  startConversation
);

router.get(
  "/:conversationId/messages",
  protect,
  getMessages
);

router.post(
  "/:conversationId/messages",
  protect,
  sendMessage
);

export default router;