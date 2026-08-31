import Follow from "../models/Follow.js";
import ChatRequest from "../models/ChatRequest.js";
import Conversation from "../models/Conversation.js";

export const isFollowing = async (followerId, followingId) => {
  const follow = await Follow.findOne({
    follower: followerId,
    following: followingId,
  });

  return !!follow;
};

export const areMutualFollowers = async (userA, userB) => {
  const aFollowsB = await isFollowing(userA, userB);
  const bFollowsA = await isFollowing(userB, userA);

  return aFollowsB && bFollowsA;
};

export const hasAcceptedChatRequest = async (userA, userB) => {
  const request = await ChatRequest.findOne({
    $or: [
      {
        sender: userA,
        receiver: userB,
        status: "accepted",
      },
      {
        sender: userB,
        receiver: userA,
        status: "accepted",
      },
    ],
  });

  return !!request;
};

export const canChat = async (userA, userB) => {
  if (userA.toString() === userB.toString()) {
    return false;
  }

  const mutual = await areMutualFollowers(userA, userB);

  if (mutual) {
    return true;
  }

  return await hasAcceptedChatRequest(userA, userB);
};

export const getOrCreateConversation = async (userA, userB) => {
  let conversation = await Conversation.findOne({
    participants: {
      $all: [userA, userB],
    },
  });

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [userA, userB],
    });
  }

  return conversation;
};