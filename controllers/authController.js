import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const generateToken = (userId) => {
  return jwt.sign(
    {
      userId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};


// ========================================
// REGISTER
// ========================================

export const register = async (req, res) => {
  try {
    const {
      username,
      name,
      email,
      password,
      category,
    } = req.body;

    if (
      !username ||
      !name ||
      !email ||
      !password ||
      !category
    ) {
      return res.status(400).json({
        error:
          "Username, name, email, password and category are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error:
          "Password must be at least 6 characters",
      });
    }

    const normalizedUsername =
      username.trim().toLowerCase();

    const normalizedEmail =
      email.trim().toLowerCase();


    // Check email
    const existingEmail =
      await User.findOne({
        email: normalizedEmail,
      });

    if (existingEmail) {
      return res.status(400).json({
        error: "Email already registered",
      });
    }


    // Check username
    const existingUsername =
      await User.findOne({
        username: normalizedUsername,
      });

    if (existingUsername) {
      return res.status(400).json({
        error: "Username already taken",
      });
    }


    // Hash password
    const hashedPassword =
      await bcrypt.hash(password, 10);


    const user = new User({
      username: normalizedUsername,
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      category: category.trim(),
      level: 0,
    });


    await user.save();


    const token =
      generateToken(user._id);


    res.status(201).json({
      message: "Registration successful",

      token,

      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        bio: user.bio,
        profileImage: user.profileImage,
        category: user.category,
        level: user.level,
        followersCount: 0,
        followingCount: 0,
      },
    });

  } catch (error) {
    console.error(
      "Register Error:",
      error
    );

    res.status(500).json({
      error: "Registration failed",
    });
  }
};


// ========================================
// LOGIN
// ========================================

export const login = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error:
          "Email and password are required",
      });
    }

    const user =
      await User.findOne({
        email: email.trim().toLowerCase(),
      });

    if (!user) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }


    const passwordMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!passwordMatch) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }


    const token =
      generateToken(user._id);


    res.json({
      message: "Login successful",

      token,

      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        bio: user.bio,
        profileImage: user.profileImage,
        category: user.category,
        level: user.level,
        followersCount:
          user.followers.length,
        followingCount:
          user.following.length,
      },
    });

  } catch (error) {
    console.error(
      "Login Error:",
      error
    );

    res.status(500).json({
      error: "Login failed",
    });
  }
};