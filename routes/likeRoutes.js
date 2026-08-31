import express from "express";

import {
  toggleLike,
} from "../controllers/likeController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router =
  express.Router();


// Like / Unlike
router.post(
  "/:id",
  protect,
  toggleLike
);

export default router;