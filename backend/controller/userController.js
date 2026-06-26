import User from "../models/userModels.js";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";

const uploadToCloudinary = async (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });
};

export const getprofile = async (req, res) => {
    try {
        const { username } = req.params;

        const user = await User.findOne({ username });

        if (!user) {
            return res.status(400).json({ error: "user not found" });
        }

        res.status(200).json(user);
    } catch (error) {
        return res.status(400).json({
            error: "server error"
        });
    }
};


export const updateuser = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const userId = req.user._id;
    const profileFile = req.files?.profileimg?.[0];
    const coverFile = req.files?.coverimg?.[0];

    let {
      username,
      fullname,
      email,
      currentpassword,
      newpassword,
      bio,
      link,
      profileimg,
      coverimg
    } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(400).json({ error: "user not found" });
    }

    if ((!newpassword && currentpassword) || (!currentpassword && newpassword)) {
      return res.status(400).json({ error: "incorrect password" });
    }

    if (newpassword && newpassword.length < 6) {
      return res.status(400).json({ error: "password too short" });
    }

    if (newpassword) {
      user.password = await bcrypt.hash(newpassword, 10);
    }

    if (profileFile) {
      if (user.profileimg) {
        await cloudinary.uploader.destroy(
          user.profileimg.split("/").pop().split(".")[0]
        );
      }
      const uploaded = await uploadToCloudinary(profileFile);
      user.profileimg = uploaded.secure_url;
    } else if (profileimg && typeof profileimg === "string") {
      if (profileimg.startsWith("http")) {
        user.profileimg = profileimg;
      } else if (profileimg.trim()) {
        if (user.profileimg) {
          await cloudinary.uploader.destroy(
            user.profileimg.split("/").pop().split(".")[0]
          );
        }
        const uploaded = await cloudinary.uploader.upload(profileimg);
        user.profileimg = uploaded.secure_url;
      }
    }

    if (coverFile) {
      if (user.coverimg) {
        await cloudinary.uploader.destroy(
          user.coverimg.split("/").pop().split(".")[0]
        );
      }
      const uploaded = await uploadToCloudinary(coverFile);
      user.coverimg = uploaded.secure_url;
    } else if (coverimg && typeof coverimg === "string") {
      if (coverimg.startsWith("http")) {
        user.coverimg = coverimg;
      } else if (coverimg.trim()) {
        if (user.coverimg) {
          await cloudinary.uploader.destroy(
            user.coverimg.split("/").pop().split(".")[0]
          );
        }
        const uploaded = await cloudinary.uploader.upload(coverimg);
        user.coverimg = uploaded.secure_url;
      }
    }

    if (fullname) user.fullname = fullname;
    if (username) user.username = username;
    if (email) user.email = email;
    if (bio) user.bio = bio;
    if (link) user.link = link;

    await user.save();

    const userObj = user.toObject();
    delete userObj.password;

    return res.status(200).json({ user: userObj });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};