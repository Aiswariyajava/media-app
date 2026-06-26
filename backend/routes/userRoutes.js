import express from "express";
import multer from "multer";
import protectRoute from "../middleware/protectRoute.js";
import { getprofile, updateuser } from "../controller/userController.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// GET profile
router.get("/profile/:username", protectRoute, getprofile);

// PUT update user
router.put(
  "/update",
  protectRoute,
  upload.fields([
    { name: "profileimg", maxCount: 1 },
    { name: "coverimg", maxCount: 1 },
  ]),
  updateuser
);

export default router;