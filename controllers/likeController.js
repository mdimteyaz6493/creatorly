import Post from "../models/Post.js";


// ========================================
// LIKE / UNLIKE POST
// ========================================

export const toggleLike = async (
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


    const userId =
      req.user._id.toString();


    const alreadyLiked =
      post.likes.some(
        (id) =>
          id.toString() ===
          userId
      );


    if (alreadyLiked) {

      // UNLIKE
      post.likes =
        post.likes.filter(
          (id) =>
            id.toString() !==
            userId
        );

    } else {

      // LIKE
      post.likes.push(
        req.user._id
      );
    }


    await post.save();


    res.json({

      message:
        alreadyLiked
          ? "Post unliked"
          : "Post liked",

      liked:
        !alreadyLiked,

      likeCount:
        post.likes.length,

    });

  } catch (error) {

    console.error(
      "Like Error:",
      error
    );

    res.status(500).json({
      error:
        "Like operation failed",
    });
  }
};