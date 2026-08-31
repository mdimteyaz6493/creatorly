import express from "express";

import {
  createPost,
  getAllPosts,
  getPostById,
  getMyPosts,
  getUserPosts,
  updatePost,
  deletePost,
} from "../controllers/postController.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router =
  express.Router();


// ========================================
// CREATE POST
// ========================================

router.post(
  "/",
  protect,
  upload.single("image"),
  createPost
);


// ========================================
// PERSONALIZED FEED
// ========================================

router.get(
  "/",
  protect,
  getAllPosts
);


// ========================================
// MY POSTS
// ========================================

router.get(
  "/my",
  protect,
  getMyPosts
);


// ========================================
// USER POSTS
// ========================================

router.get(
  "/user/:id",
  protect,
  getUserPosts
);


// ========================================
// SINGLE POST
// ========================================

router.get(
  "/:id",
  protect,
  getPostById
);


// ========================================
// UPDATE POST
// ========================================

router.put(
  "/:id",
  protect,
  upload.single("image"),
  updatePost
);


// ========================================
// DELETE POST
// ========================================

router.delete(
  "/:id",
  protect,
  deletePost
);


export default router;