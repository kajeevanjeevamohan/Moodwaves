import Favorite from "../models/Favorite.js";
import Song from "../models/Song.js";
import User from "../models/User.js";

// POST /api/favorites - Add a song to favorites
export const addFavorite = async (req, res) => {
  try {
    const { userId, songId } = req.body;

    if (!userId || !songId) {
      return res.status(400).json({ error: "userId and songId are required." });
    }

    // Check user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    // Check song exists
    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ error: "Song not found." });
    }

    // Save favorite
    const favorite = new Favorite({ userId, songId });
    await favorite.save();

    res.status(201).json({ message: `"${song.title}" added to favorites!`, favorite });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "This song is already in your favorites." });
    }
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid userId or songId format." });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// GET /api/favorites/:userId - Get all favorites for a user
export const getFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.find({ userId: req.params.userId }).populate("songId");

    if (favorites.length === 0) {
      return res.status(404).json({ message: "No favorites found for this user." });
    }

    res.status(200).json({ total: favorites.length, favorites });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid user ID format." });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// DELETE /api/favorites/:id - Remove a favorite
export const removeFavorite = async (req, res) => {
  try {
    const favorite = await Favorite.findByIdAndDelete(req.params.id);

    if (!favorite) {
      return res.status(404).json({ error: "Favorite not found." });
    }

    res.status(200).json({ message: "Removed from favorites." });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid favorite ID format." });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};
