import express from "express";

import {
  sendChatRequest,
  getChatRequests,
  acceptChatRequest,
  rejectChatRequest,
} from "../controllers/chatRequestController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/:userId",
  protect,
  sendChatRequest
);

router.get(
  "/",
  protect,
  getChatRequests
);

router.post(
  "/:requestId/accept",
  protect,
  acceptChatRequest
);

router.post(
  "/:requestId/reject",
  protect,
  rejectChatRequest
);

export default router;