import Comment from "../models/Comment.js";
import Post from "../models/Post.js";


// ========================================
// ADD COMMENT
// ========================================

export const addComment = async (
  req,
  res
) => {

  try {

    const {
      text,
    } = req.body;


    if (!text || !text.trim()) {
      return res.status(400).json({
        error:
          "Comment cannot be empty",
      });
    }


    const post =
      await Post.findById(
        req.params.postId
      );


    if (!post) {
      return res.status(404).json({
        error:
          "Post not found",
      });
    }


    const comment =
      new Comment({

        post:
          post._id,

        user:
          req.user._id,

        text:
          text.trim(),

      });


    await comment.save();


    const populatedComment =
      await Comment.findById(
        comment._id
      ).populate(
        "user",
        "username name profileImage"
      );


    res.status(201).json({

      message:
        "Comment added successfully",

      comment:
        populatedComment,

    });

  } catch (error) {

    console.error(
      "Add Comment Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to add comment",
    });
  }
};


// ========================================
// GET COMMENTS
// ========================================

export const getComments = async (
  req,
  res
) => {

  try {

    const comments =
      await Comment.find({
        post:
          req.params.postId,
      })
        .populate(
          "user",
          "username name profileImage"
        )
        .sort({
          createdAt: 1,
        });


    res.json(
      comments
    );

  } catch (error) {

    console.error(
      "Get Comments Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to fetch comments",
    });
  }
};


// ========================================
// DELETE COMMENT
// ========================================

export const deleteComment = async (
  req,
  res
) => {

  try {

    const comment =
      await Comment.findById(
        req.params.id
      );


    if (!comment) {
      return res.status(404).json({
        error:
          "Comment not found",
      });
    }


    // Only comment owner can delete
    if (
      comment.user.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        error:
          "You can only delete your own comment",
      });
    }


    await comment.deleteOne();


    res.json({
      message:
        "Comment deleted successfully",
    });

  } catch (error) {

    console.error(
      "Delete Comment Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to delete comment",
    });
  }
};