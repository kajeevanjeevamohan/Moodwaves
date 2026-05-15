import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import connectDB from "./config/db.js";
import { requestLogger } from "./middleware/validate.js";

import songsRoute from "./routes/songs.js";
import usersRoute from "./routes/users.js";
import recommendRoute from "./routes/recommend.js";
import favoritesRoute from "./routes/favorites.js";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(requestLogger);

// ─── Static: serve uploaded audio files ──────────────────────────────────────
// Files are accessible at: GET /uploads/audio/<filename>
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "🎵 Welcome to MoodTunes – Mood Based Song Recommendation API",
    version: "2.0.0",
    endpoints: {
      songs:       "GET | POST                     /api/songs",
      song:        "GET | PATCH | DELETE           /api/songs/:id",
      songAudio:   "POST | DELETE                  /api/songs/:id/audio",
      register:    "POST                           /api/users/register",
      login:       "POST                           /api/users/login",
      users:       "GET                            /api/users",
      recommend:   "GET                            /api/recommend/:mood",
      favorites:   "GET | POST | DELETE            /api/favorites",
      staticAudio: "GET                            /uploads/audio/<filename>",
    },
  });
});

// API Routes
app.use("/api/songs",     songsRoute);
app.use("/api/users",     usersRoute);
app.use("/api/recommend", recommendRoute);
app.use("/api/favorites", favoritesRoute);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route "${req.method} ${req.url}" not found.` });
});

// Global error handler
app.use((err, req, res, _next) => {
  // Handle Multer errors specifically
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "File too large. Maximum size is 50 MB." });
  }
  if (err.message?.startsWith("Invalid file type")) {
    return res.status(415).json({ error: err.message });
  }
  console.error("❌ Server Error:", err.stack);
  res.status(500).json({ error: "Internal Server Error" });
});

app.listen(PORT, () => {
  console.log(`🎵 MoodTunes server is running on http://localhost:${PORT}`);
});
