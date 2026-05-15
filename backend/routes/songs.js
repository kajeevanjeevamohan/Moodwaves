import express from "express";
import {
  createSong, getSongs, getSong, updateSong, deleteSong, uploadAudio, deleteAudio,
} from "../controllers/songs.js";
import { audioUpload } from "../middleware/upload.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.js";

const router = express.Router();

// Public
router.get("/",    getSongs);
router.get("/:id", getSong);

// Any logged-in user - add and edit
router.post("/",          verifyToken, audioUpload.single("audio"), createSong);
router.patch("/:id",      verifyToken, audioUpload.single("audio"), updateSong);
router.post("/:id/audio", verifyToken, audioUpload.single("audio"), uploadAudio);

// Admin only - delete
router.delete("/:id",       verifyToken, verifyAdmin, deleteSong);
router.delete("/:id/audio", verifyToken, verifyAdmin, deleteAudio);

export default router;
