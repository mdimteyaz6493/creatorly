import express from "express";

import {
  getMyProfile,
  getUserProfile,
  updateProfile,
  getLikedPosts,
} from "../controllers/userController.js";

import { protect } from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router =
  express.Router();


// My profile
router.get(
  "/me",
  protect,
  getMyProfile
);


// Liked posts
router.get(
  "/me/liked-posts",
  protect,
  getLikedPosts
);


// Update profile
router.put(
  "/profile",
  protect,
  upload.single("profileImage"),
  updateProfile
);


// Other user profile
router.get(
  "/:id",
  protect,
  getUserProfile
);

export default router;