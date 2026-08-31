import User from "../models/User.js";
import Post from "../models/Post.js";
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
// LEVEL INFO
// ========================================

const getNextLevelInfo = (postCount) => {

  const levels = [
    {
      level: 2,
      posts: 50,
    },
    {
      level: 3,
      posts: 100,
    },
    {
      level: 4,
      posts: 200,
    },
    {
      level: 5,
      posts: 300,
    },
    {
      level: 6,
      posts: 400,
    },
    {
      level: 7,
      posts: 500,
    },
    {
      level: 8,
      posts: 600,
    },
    {
      level: 9,
      posts: 800,
    },
    {
      level: 10,
      posts: 1000,
    },
  ];

  const next =
    levels.find(
      (item) =>
        postCount < item.posts
    );

  if (!next) {
    return {
      maxLevel: true,
      nextLevel: 10,
      nextLevelPosts: 1000,
      remainingPosts: 0,
    };
  }

  return {
    maxLevel: false,
    nextLevel: next.level,
    nextLevelPosts: next.posts,
    remainingPosts:
      next.posts - postCount,
  };
};


// ========================================
// GET MY PROFILE
// ========================================

export const getMyProfile = async (
  req,
  res
) => {
  try {

    const user =
      await User.findById(
        req.user._id
      ).select("-password");


    const postCount =
      await Post.countDocuments({
        user: user._id,
      });


    const level =
      calculateLevel(postCount);


    // Keep DB level updated
    if (user.level !== level) {
      await User.findByIdAndUpdate(
        user._id,
        {
          level,
        }
      );
    }


    const levelInfo =
      getNextLevelInfo(postCount);


    res.json({
      id: user._id,
      username: user.username,
      name: user.name,
      email: user.email,
      bio: user.bio,
      profileImage: user.profileImage,
      category: user.category,

      level,

      postCount,

      followersCount:
        user.followers.length,

      followingCount:
        user.following.length,

      levelInfo,
    });

  } catch (error) {

    console.error(
      "Get My Profile Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to fetch profile",
    });
  }
};


// ========================================
// GET USER PROFILE
// ========================================

export const getUserProfile = async (
  req,
  res
) => {
  try {

    const user =
      await User.findById(
        req.params.id
      ).select("-password");


    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }


    const postCount =
      await Post.countDocuments({
        user: user._id,
      });


    const level =
      calculateLevel(postCount);


    const isFollowing =
      user.followers.some(
        (id) =>
          id.toString() ===
          req.user._id.toString()
      );


    res.json({
      id: user._id,
      username: user.username,
      name: user.name,
      bio: user.bio,
      profileImage:
        user.profileImage,
      category:
        user.category,

      level,

      postCount,

      followersCount:
        user.followers.length,

      followingCount:
        user.following.length,

      isFollowing,

      isOwnProfile:
        user._id.toString() ===
        req.user._id.toString(),
    });

  } catch (error) {

    console.error(
      "Get User Profile Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to fetch user",
    });
  }
};


// ========================================
// UPDATE PROFILE
// ========================================

export const updateProfile = async (
  req,
  res
) => {
  try {

    const {
      username,
      name,
      bio,
      category,
    } = req.body;


    const user =
      await User.findById(
        req.user._id
      );


    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }


    // Username
    if (
      username &&
      username.trim().toLowerCase() !==
        user.username
    ) {

      const existingUsername =
        await User.findOne({
          username:
            username.trim().toLowerCase(),

          _id: {
            $ne: user._id,
          },
        });


      if (existingUsername) {
        return res.status(400).json({
          error:
            "Username already taken",
        });
      }


      user.username =
        username.trim().toLowerCase();
    }


    // Name
    if (name !== undefined) {
      user.name = name.trim();
    }


    // Bio
    if (bio !== undefined) {
      user.bio = bio;
    }


    // Category
    if (category !== undefined) {
      user.category =
        category.trim();
    }


    // Profile Image
    if (req.file) {

      if (user.profileImagePublicId) {

        try {

          await cloudinary.uploader.destroy(
            user.profileImagePublicId
          );

        } catch (error) {

          console.log(
            "Old profile image deletion failed:",
            error.message
          );
        }
      }


      user.profileImage =
        req.file.path;

      user.profileImagePublicId =
        req.file.filename;
    }


    await user.save();


    res.json({
      message:
        "Profile updated successfully",

      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        bio: user.bio,
        profileImage:
          user.profileImage,
        category:
          user.category,
        level: user.level,
        followersCount:
          user.followers.length,
        followingCount:
          user.following.length,
      },
    });

  } catch (error) {

    console.error(
      "Update Profile Error:",
      error
    );

    res.status(500).json({
      error:
        "Profile update failed",
    });
  }
};


// ========================================
// GET LIKED POSTS
// ========================================

export const getLikedPosts = async (
  req,
  res
) => {
  try {

    const posts =
      await Post.find({
        likes: req.user._id,
      })
        .populate(
          "user",
          "username name profileImage category level"
        )
        .sort({
          createdAt: -1,
        });


    res.json(posts);

  } catch (error) {

    console.error(
      "Get Liked Posts Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to fetch liked posts",
    });
  }
};