import User from "../models/userModels.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";

// SIGNUP
export const signup = async (req, res) => {
  try {
    const { username, fullname, email, password } = req.body;

    const emailRegex =
      /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    const existsEmail = await User.findOne({ email });
    const existsUsername = await User.findOne({ username });

    if (existsEmail || existsUsername) {
      return res.status(400).json({ error: "User already exists" });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password too short" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username,
      fullname,
      email,
      password: hashedPassword,
    });

    generateToken(newUser._id, res);

    return res.status(201).json({
      message: "Signup successful",
      user: {
        _id: newUser._id,
        username: newUser.username,
        fullname: newUser.fullname,
        email: newUser.email,
        profileimg: newUser.profileimg,
        coverimg: newUser.coverimg,
        bio: newUser.bio,
        link: newUser.link,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    generateToken(user._id, res);

    return res.status(200).json({
      message: "Login successful",
      user: {
        _id: user._id,
        username: user.username,
        fullname: user.fullname,
        email: user.email,
        profileimg: user.profileimg,
        coverimg: user.coverimg,
        bio: user.bio,
        link: user.link,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// LOGOUT
export const logout = async (req, res) => {
  try {
    res.cookie("jwt", "", {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 0,
    });

    return res.status(200).json({
      message: "Logout successful",
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

// GET ME
export const getme = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};