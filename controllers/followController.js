import User from "../models/User.js";


// ========================================
// FOLLOW / UNFOLLOW
// ========================================

export const toggleFollow = async (
  req,
  res
) => {

  try {

    const targetUser =
      await User.findById(
        req.params.id
      );


    if (!targetUser) {
      return res.status(404).json({
        error:
          "User not found",
      });
    }


    // Cannot follow yourself
    if (
      targetUser._id.toString() ===
      req.user._id.toString()
    ) {
      return res.status(400).json({
        error:
          "You cannot follow yourself",
      });
    }


    const currentUser =
      await User.findById(
        req.user._id
      );


    const targetId =
      targetUser._id.toString();


    const currentUserId =
      currentUser._id.toString();


    const isFollowing =
      targetUser.followers.some(
        (id) =>
          id.toString() ===
          currentUserId
      );


    if (isFollowing) {

      // =================================
      // UNFOLLOW
      // =================================

      targetUser.followers =
        targetUser.followers.filter(
          (id) =>
            id.toString() !==
            currentUserId
        );


      currentUser.following =
        currentUser.following.filter(
          (id) =>
            id.toString() !==
            targetId
        );

    } else {

      // =================================
      // FOLLOW
      // =================================

      targetUser.followers.push(
        currentUser._id
      );


      currentUser.following.push(
        targetUser._id
      );
    }


    await targetUser.save();

    await currentUser.save();


    res.json({

      message:
        isFollowing
          ? "Unfollowed successfully"
          : "Followed successfully",

      following:
        !isFollowing,

      followersCount:
        targetUser.followers.length,

      followingCount:
        currentUser.following.length,

    });

  } catch (error) {

    console.error(
      "Follow Error:",
      error
    );

    res.status(500).json({
      error:
        "Follow operation failed",
    });
  }
};


// ========================================
// GET FOLLOWERS
// ========================================

export const getFollowers = async (
  req,
  res
) => {

  try {

    const user =
      await User.findById(
        req.params.id
      ).populate(
        "followers",
        "username name profileImage category level"
      );


    if (!user) {
      return res.status(404).json({
        error:
          "User not found",
      });
    }


    res.json(
      user.followers
    );

  } catch (error) {

    console.error(
      "Get Followers Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to fetch followers",
    });
  }
};


// ========================================
// GET FOLLOWING
// ========================================

export const getFollowing = async (
  req,
  res
) => {

  try {

    const user =
      await User.findById(
        req.params.id
      ).populate(
        "following",
        "username name profileImage category level"
      );


    if (!user) {
      return res.status(404).json({
        error:
          "User not found",
      });
    }


    res.json(
      user.following
    );

  } catch (error) {

    console.error(
      "Get Following Error:",
      error
    );

    res.status(500).json({
      error:
        "Failed to fetch following",
    });
  }
};