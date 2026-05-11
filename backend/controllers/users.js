import User from "../models/User.js";
import bcrypt from "bcryptjs";

// POST /api/users/register - Register a new user
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "name, email, and password are required fields." });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({ error: "A user with this email already exists." });
    }

    // Hash password before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({ name, email, password: hashedPassword });
    await user.save();

    // Return user without password
    const { password: _, ...userWithoutPassword } = user.toObject();
    res.status(201).json({ message: `Welcome to MoodTunes, ${user.name}!`, user: userWithoutPassword });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(", ") });
    }
    if (error.code === 11000) {
      return res.status(409).json({ error: "Email already in use." });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// POST /api/users/login - Login a user
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required fields." });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Compare password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const { password: _, ...userWithoutPassword } = user.toObject();
    res.status(200).json({ message: `Welcome back, ${user.name}!`, user: userWithoutPassword });
  } catch (error) {
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// GET /api/users - Get all users (admin)
export const getUsers = async (req, res) => {
  try {
    // Never return passwords
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    if (users.length === 0) {
      return res.status(404).json({ message: "No users found." });
    }

    res.status(200).json({ total: users.length, users });
  } catch (error) {
    res.status(500).json({ error: "Server error: " + error.message });
  }
};
