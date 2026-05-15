import express from "express";
import { addFavorite, getFavorites, removeFavorite } from "../controllers/favorites.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

// All favorites routes require login
router.post("/",          verifyToken, addFavorite);
router.get("/:userId",    verifyToken, getFavorites);
router.delete("/:id",     verifyToken, removeFavorite);

export default router;
