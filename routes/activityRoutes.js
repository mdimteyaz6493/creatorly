import express from "express";

import {
  getRecentLikes,
  getRecentComments,
  getAllComments,
} from "../controllers/activityController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/likes",
  protect,
  getRecentLikes
);

router.get(
  "/comments",
  protect,
  getRecentComments
);

router.get(
  "/all-comments",
  protect,
  getAllComments
);

export default router;