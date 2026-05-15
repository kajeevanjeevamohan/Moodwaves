import express from "express";
import { registerUser, loginUser, getUsers } from "../controllers/users.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login",    loginUser);
router.get("/",          verifyToken, getUsers); // protected

export default router;
