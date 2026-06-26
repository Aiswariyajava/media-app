import express from "express";
import protectRoute from "../middleware/protectRoute.js";
import {
  createpost,deletepost,commentpost,likeUnlikepost,getallpost,getUserpost
} from "../controller/postController.js";

const router = express.Router();

// create post
router.post("/", protectRoute, createpost);
//getall post
router.post("/getall",protectRoute,getallpost);
//username post
router.post("/user/:username",protectRoute,getUserpost);


//like post
router.put("/like/:id", protectRoute, likeUnlikepost);

// comment post
router.post("/comment/:id", protectRoute, commentpost);

// delete post
router.delete("/:id", protectRoute, deletepost);

export default router;