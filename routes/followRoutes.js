import express from "express";

import {
  toggleFollow,
  getFollowers,
  getFollowing,
} from "../controllers/followController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router =
  express.Router();


// Follow / Unfollow
router.post(
  "/:id",
  protect,
  toggleFollow
);


// Followers
router.get(
  "/:id/followers",
  protect,
  getFollowers
);


// Following
router.get(
  "/:id/following",
  protect,
  getFollowing
);

export default router;