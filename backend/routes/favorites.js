import express from "express";
import { addFavorite, getFavorites, removeFavorite } from "../controllers/favorites.js";

const router = express.Router();

// POST   /api/favorites            - Add a song to favorites
// GET    /api/favorites/:userId    - Get all favorites for a user
// DELETE /api/favorites/:id        - Remove a favorite

router.post("/", addFavorite);
router.get("/:userId", getFavorites);
router.delete("/:id", removeFavorite);

export default router;
