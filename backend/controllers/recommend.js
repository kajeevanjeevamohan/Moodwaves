import Song from "../models/Song.js";

const VALID_MOODS = ["happy", "sad", "energetic", "chill", "romantic", "angry", "motivated"];

// GET /api/recommend - List all available moods
export const getMoods = (req, res) => {
  res.status(200).json({
    message: "Available moods for song recommendations",
    moods: VALID_MOODS,
    usage: "GET /api/recommend/:mood  (e.g. /api/recommend/happy)",
  });
};

// GET /api/recommend/:mood - Get songs by mood from DB
export const recommendByMood = async (req, res) => {
  try {
    const mood = req.params.mood.toLowerCase();

    if (!VALID_MOODS.includes(mood)) {
      return res.status(400).json({
        error: `Invalid mood: "${mood}". Valid moods are: ${VALID_MOODS.join(", ")}`,
      });
    }

    const songs = await Song.find({ mood }).sort({ createdAt: -1 });

    if (songs.length === 0) {
      return res.status(404).json({
        message: `No songs found for mood: "${mood}". Try adding some songs with this mood first.`,
      });
    }

    res.status(200).json({
      mood,
      total: songs.length,
      recommendations: songs,
    });
  } catch (error) {
    res.status(500).json({ error: "Server error: " + error.message });
  }
};
