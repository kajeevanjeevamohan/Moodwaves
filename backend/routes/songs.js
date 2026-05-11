import express from "express";
import {
  createSong,
  getSongs,
  getSong,
  updateSong,
  deleteSong,
} from "../controllers/songs.js";

const router = express.Router();

// GET    /api/songs        - Get all songs
// POST   /api/songs        - Add a new song
// GET    /api/songs/:id    - Get a single song
// PATCH  /api/songs/:id    - Update a song (partial)
// DELETE /api/songs/:id    - Delete a song

router.get("/", getSongs);
router.post("/", createSong);
router.get("/:id", getSong);
router.patch("/:id", updateSong);
router.delete("/:id", deleteSong);

export default router;
