import Post from "../models/Post.js";
import Comment from "../models/Comment.js";


// ==========================================
// GET RECENT 5 LIKES
// ==========================================

export const getRecentLikes = async (req, res) => {
  try {
    const userId = req.user.id;

    // Current user's posts
    const posts = await Post.find({
      user: userId,
    })
      .populate(
        "likes",
        "name username profileImage category level"
      )
      .select(
        "_id image caption likes createdAt"
      );

    const activities = [];

    for (const post of posts) {
      if (!post.likes || post.likes.length === 0) {
        continue;
      }

      for (const user of post.likes) {

        // Apne khud ke like ko activity mein mat dikhao
        if (
          user._id.toString() ===
          userId.toString()
        ) {
          continue;
        }

        activities.push({
          type: "like",

          user: {
            _id: user._id,
            name: user.name,
            username: user.username,
            profileImage: user.profileImage,
            category: user.category,
            level: user.level,
          },

          post: {
            _id: post._id,
            image: post.image,
            caption: post.caption,
          },

          createdAt: post.updatedAt || post.createdAt,
        });
      }
    }

    // Recent first
    activities.sort(
      (a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    );

    res.json(
      activities.slice(0, 5)
    );

  } catch (error) {
    console.error(
      "Recent Likes Error:",
      error
    );

    res.status(500).json({
      error: "Failed to fetch recent likes",
    });
  }
};


// ==========================================
// GET RECENT 5 COMMENTS
// ==========================================

export const getRecentComments = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    // Current user's posts
    const posts = await Post.find({
      user: userId,
    }).select(
      "_id image caption"
    );

    const postIds = posts.map(
      (post) => post._id
    );

    const comments = await Comment.find({
      post: {
        $in: postIds,
      },

      // Apne comments ko activity mein mat dikhao
      user: {
        $ne: userId,
      },
    })
      .populate(
        "user",
        "name username profileImage category level"
      )
      .populate(
        "post",
        "_id image caption"
      )
      .sort({
        createdAt: -1,
      })
      .limit(5);

    res.json(comments);

  } catch (error) {
    console.error(
      "Recent Comments Error:",
      error
    );

    res.status(500).json({
      error: "Failed to fetch recent comments",
    });
  }
};


// ==========================================
// GET ALL COMMENTS ON MY POSTS
// ==========================================

export const getAllComments = async (
  req,
  res
) => {
  try {
    const userId = req.user.id;

    // Current user's posts
    const posts = await Post.find({
      user: userId,
    }).select(
      "_id image caption"
    );

    const postIds = posts.map(
      (post) => post._id
    );

    const comments = await Comment.find({
      post: {
        $in: postIds,
      },
    })
      .populate(
        "user",
        "name username profileImage category level"
      )
      .populate(
        "post",
        "_id image caption"
      )
      .sort({
        createdAt: -1,
      });

    res.json(comments);

  } catch (error) {
    console.error(
      "All Comments Error:",
      error
    );

    res.status(500).json({
      error: "Failed to fetch comments",
    });
  }
};