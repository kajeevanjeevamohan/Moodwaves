import Song from "../models/Song.js";

// POST /api/songs - Add a new song
export const createSong = async (req, res) => {
  try {
    const { title, artist, mood, language, genre, releaseYear } = req.body;

    if (!title || !artist || !mood) {
      return res.status(400).json({ error: "title, artist, and mood are required fields." });
    }

    const song = new Song({ title, artist, mood, language, genre, releaseYear });
    await song.save();

    res.status(201).json({ message: `"${song.title}" has been added to MoodTunes.`, song });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(", ") });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// GET /api/songs - Get all songs
export const getSongs = async (req, res) => {
  try {
    const songs = await Song.find().sort({ createdAt: -1 });

    if (songs.length === 0) {
      return res.status(404).json({ message: "No songs found in the database." });
    }

    res.status(200).json({ total: songs.length, songs });
  } catch (error) {
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// GET /api/songs/:id - Get a single song by ID
export const getSong = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({ error: `Song with id ${req.params.id} not found.` });
    }

    res.status(200).json(song);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid song ID format." });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// PATCH /api/songs/:id - Update a song (partial update)
export const updateSong = async (req, res) => {
  try {
    const song = await Song.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!song) {
      return res.status(404).json({ error: `Song with id ${req.params.id} not found.` });
    }

    res.status(200).json({ message: "Song updated successfully.", song });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ error: messages.join(", ") });
    }
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid song ID format." });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// DELETE /api/songs/:id - Delete a song
export const deleteSong = async (req, res) => {
  try {
    const song = await Song.findByIdAndDelete(req.params.id);

    if (!song) {
      return res.status(404).json({ error: `Song with id ${req.params.id} not found.` });
    }

    res.status(200).json({ message: `"${song.title}" has been deleted from MoodTunes.` });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid song ID format." });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};
