import { v2 as cloudinary } from "cloudinary";
import User from "../models/userModels.js";
import Post from "../models/postModels.js";

// CREATE POST
export const createpost = async (req, res) => {
  try {
    const { text } = req.body;
    let { img } = req.body;

    const userId = req.user._id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    let imageUrl = "";

    if (img) {
      const uploadResponse = await cloudinary.uploader.upload(img);
      imageUrl = uploadResponse.secure_url;
    }

    const newPost = new Post({
      user: userId,
      text,
      img: imageUrl,
    });

    await newPost.save();

    return res.status(201).json(newPost);
  } catch (error) {
    return res.status(500).json({
      error: error.message,
    });
  }
};

// DELETE POST
export const deletepost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        error: "Post not found",
      });
    }

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        error: "You are not authorized to delete this post",
      });
    }

    if (post.img) {
      const publicId = post.img.split("/").pop().split(".")[0];

      await cloudinary.uploader.destroy(publicId);
    }

    await Post.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Post deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message,
    });
  }
};


//comment on post
export const commentpost = async (req, res) => {
  try {
    const { text } = req.body;
    const postId = req.params.id;
    const userId = req.user._id;

    if (!text) {
      return res.status(400).json({ error: "Enter comment" });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(400).json({ error: "No post found" });
    }

    const comment = {
      user: userId,
      text,
    };

    post.comments.push(comment);

    await post.save();

    res.status(200).json(post);
  } catch (error) {
    console.log("Error in createcomment:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
//likeUnlike post
export const likeUnlikepost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user._id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(400).json({ error: "Post not found" });
    }

    const userLikedPost = post.likes.includes(userId);

    if (userLikedPost) {
      await Post.updateOne(
        { _id: postId },
        { $pull: { likes: userId } }
      );

      return res.status(200).json({
        message: "Post unliked",
      });
    } else {
      post.likes.push(userId);
      await post.save();

      return res.status(200).json({
        message: "Post liked",
      });
    }
  } catch (error) {
    return res.status(500).json({
      error: error.message,
    });
  }
};
//getall post
export const getallpost = async (req, res) => {
  try {
    const post = await Post.find()
      .sort({ createdAt: -1 })
      .populate({
        path: "user",
        select: "-password",
      });

    if (post.length === 0) {
      return res.status(200).json([]);
    }

    return res.status(200).json(post);
  } catch (error) {
    return res.status(500).json({
      error: error.message,
    });
  }
};
//get with username post
export const getUserpost = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username });

    if (!user) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    const post = await Post.find({
      user: user._id,
    })
      .sort({ createdAt: -1 })
      .populate({
        path: "user",
        select: "-password",
      })
      .populate({
        path: "comments.user",
        select: "-password",
      });

    res.status(200).json(post);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};