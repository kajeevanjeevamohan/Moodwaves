import express from "express";
import { registerUser, loginUser, getUsers } from "../controllers/users.js";

const router = express.Router();

// POST  /api/users/register  - Register a new user
// POST  /api/users/login     - Login a user
// GET   /api/users           - Get all users

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/", getUsers);

export default router;
