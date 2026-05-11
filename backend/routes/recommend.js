import express from "express";
import { getMoods, recommendByMood } from "../controllers/recommend.js";

const router = express.Router();

// GET  /api/recommend          - List all available moods
// GET  /api/recommend/:mood    - Get songs by mood

router.get("/", getMoods);
router.get("/:mood", recommendByMood);

export default router;
