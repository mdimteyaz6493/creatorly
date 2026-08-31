import Post from "../models/Post.js";
import User from "../models/User.js";
import { cloudinary } from "../config/cloudinary.js";


// ========================================
// LEVEL CALCULATOR
// ========================================

const calculateLevel = (postCount) => {

  if (postCount >= 1000) return 10;
  if (postCount >= 800) return 9;
  if (postCount >= 600) return 8;
  if (postCount >= 500) return 7;
  if (postCount >= 400) return 6;
  if (postCount >= 300) return 5;
  if (postCount >= 200) return 4;
  if (postCount >= 100) return 3;
  if (postCount >= 50) return 2;

  return 0;
};


// ========================================
// CREATE POST
// ========================================

export const createPost = async (
  req,
  res
) => {

  try {

    const {
      caption,
    } = req.body;


    if (!req.file) {
      return res.status(400).json({
        error:
          "Post image is required",
      });
    }


    const post =
      new Post({
        user:
          req.user._id,

        image:
          req.file.path,

        publicId:
          req.file.filename,

        caption:
          caption || "",

        likes: [],
      });


    await post.save();


    // Calculate user's new level
    const postCount =
      await Post.countDocuments({
        user: req.user._id,
      });


    const level =
      calculateLevel(postCount);


    await User.findByIdAndUpdate(
      req.user._id,
      {
        level,
      }
    );


    const populatedPost =
      await Post.findById(
        post._id
      ).populate(
        "user",
        "username name profileImage category level"
      );


    res.status(201).json({

      message:
        "Post created successfully",

      post:
        populatedPost,

      creatorStats: {
        postCount,
        level,
      },

    });

  } catch (error) {

    console.error(
      "Create Post Error:",
      error
    );

    res.status(500).json({
      error:
        "Post creation failed",
    });
  }
};


// ========================================
// GET PERSONALIZED FEED
// ========================================

export const getAllPosts = async (
  req,
  res
) => {

  try {

    const currentUser =
      await User.findById(
        req.user._id
      );


    if (!currentUser) {
      return res.status(404).json({
        error:
          "User not found",
      });
    }


    // Show posts from same category
    const posts =
      await Post.find()
        .populate(
          "user",
          "username name profileImage category level"
        )
        .sort({
          createdAt: -1,
        });


    // Same category posts first
    const personalizedPosts =
      posts.sort((a, b) => {

        const aSameCategory =
          a.user.category ===
          currentUser.category;

        const bSameCategory =
          b.user.category ===
          currentUser.category;


        if (
          aSameCategory &&
          !bSameCategory
        ) {
          return -1;
        }


        if (
          !aSameCategory &&
          bSameCategory
        ) {
          return 1;
        }


        return (
          new Date(b.createdAt) -
          new Date(a.createdAt)
        );
      });


    const formattedPosts =
      personalizedPosts.map(
        (post) => ({
          ...post.toObject(),

          likeCount:
            post.likes.length,

          isLiked:
            post.likes.some(
              (id) =>
                id.toString() ===
                req.user._id.toString()
            ),
        })
      );


    res.json(
      formattedPosts
    );

  } catch (error) {

    console.error(
      "Get Feed Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to fetch posts",
    });
  }
};


// ========================================
// GET SINGLE POST
// ========================================

export const getPostById = async (
  req,
  res
) => {

  try {

    const post =
      await Post.findById(
        req.params.id
      )
        .populate(
          "user",
          "username name profileImage category level"
        );


    if (!post) {
      return res.status(404).json({
        error:
          "Post not found",
      });
    }


    res.json({
      ...post.toObject(),

      likeCount:
        post.likes.length,

      isLiked:
        post.likes.some(
          (id) =>
            id.toString() ===
            req.user._id.toString()
        ),
    });

  } catch (error) {

    console.error(
      "Get Post Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to fetch post",
    });
  }
};


// ========================================
// GET MY POSTS
// ========================================

export const getMyPosts = async (
  req,
  res
) => {

  try {

    const posts =
      await Post.find({
        user:
          req.user._id,
      })
        .populate(
          "user",
          "username name profileImage category level"
        )
        .sort({
          createdAt: -1,
        });


    const formattedPosts =
      posts.map(
        (post) => ({
          ...post.toObject(),

          likeCount:
            post.likes.length,

          isLiked:
            post.likes.some(
              (id) =>
                id.toString() ===
                req.user._id.toString()
            ),
        })
      );


    res.json(
      formattedPosts
    );

  } catch (error) {

    console.error(
      "Get My Posts Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to fetch your posts",
    });
  }
};


// ========================================
// GET USER POSTS
// ========================================

export const getUserPosts = async (
  req,
  res
) => {

  try {

    const posts =
      await Post.find({
        user:
          req.params.id,
      })
        .populate(
          "user",
          "username name profileImage category level"
        )
        .sort({
          createdAt: -1,
        });


    const formattedPosts =
      posts.map(
        (post) => ({
          ...post.toObject(),

          likeCount:
            post.likes.length,

          isLiked:
            post.likes.some(
              (id) =>
                id.toString() ===
                req.user._id.toString()
            ),
        })
      );


    res.json(
      formattedPosts
    );

  } catch (error) {

    console.error(
      "Get User Posts Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to fetch user posts",
    });
  }
};


// ========================================
// UPDATE POST
// ========================================

export const updatePost = async (
  req,
  res
) => {

  try {

    const {
      caption,
    } = req.body;


    const post =
      await Post.findById(
        req.params.id
      );


    if (!post) {
      return res.status(404).json({
        error:
          "Post not found",
      });
    }


    // Ownership check
    if (
      post.user.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        error:
          "You can only update your own post",
      });
    }


    // Replace image
    if (req.file) {

      if (post.publicId) {

        try {

          await cloudinary.uploader.destroy(
            post.publicId
          );

        } catch (error) {

          console.log(
            "Old image delete failed:",
            error.message
          );
        }
      }


      post.image =
        req.file.path;

      post.publicId =
        req.file.filename;
    }


    if (
      caption !== undefined
    ) {
      post.caption =
        caption;
    }


    await post.save();


    const updatedPost =
      await Post.findById(
        post._id
      ).populate(
        "user",
        "username name profileImage category level"
      );


    res.json({
      message:
        "Post updated successfully",

      post:
        updatedPost,
    });

  } catch (error) {

    console.error(
      "Update Post Error:",
      error
    );

    res.status(500).json({
      error:
        "Post update failed",
    });
  }
};


// ========================================
// DELETE POST
// ========================================

export const deletePost = async (
  req,
  res
) => {

  try {

    const post =
      await Post.findById(
        req.params.id
      );


    if (!post) {
      return res.status(404).json({
        error:
          "Post not found",
      });
    }


    // Ownership
    if (
      post.user.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        error:
          "You can only delete your own post",
      });
    }


    // Delete Cloudinary image
    if (post.publicId) {

      try {

        await cloudinary.uploader.destroy(
          post.publicId
        );

      } catch (error) {

        console.log(
          "Cloudinary delete failed:",
          error.message
        );
      }
    }


    await post.deleteOne();


    // Recalculate level
    const postCount =
      await Post.countDocuments({
        user:
          req.user._id,
      });


    const level =
      calculateLevel(
        postCount
      );


    await User.findByIdAndUpdate(
      req.user._id,
      {
        level,
      }
    );


    res.json({

      message:
        "Post deleted successfully",

      creatorStats: {
        postCount,
        level,
      },

    });

  } catch (error) {

    console.error(
      "Delete Post Error:",
      error
    );

    res.status(500).json({
      error:
        "Delete failed",
    });
  }
};