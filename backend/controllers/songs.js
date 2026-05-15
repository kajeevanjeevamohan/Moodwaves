import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import Song from "../models/Song.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper: build the public audio URL from a stored filename
function buildAudioUrl(req, filename) {
  if (!filename) return null;
  return `/uploads/audio/${filename}`;
}

// Helper: delete a stored audio file
function deleteAudioFile(filename) {
  if (!filename) return;
  const filePath = path.join(__dirname, "../uploads/audio", filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

// POST /api/songs - Add a new song (with optional audio file)
export const createSong = async (req, res) => {
  try {
    const { title, artist, mood, language, genre, releaseYear, audioUrl, coverUrl } = req.body;

    if (!title || !artist || !mood) {
      // Clean up uploaded file if validation fails
      if (req.file) deleteAudioFile(req.file.filename);
      return res.status(400).json({ error: "title, artist, and mood are required fields." });
    }

    const songData = { title, artist, mood, language, genre, releaseYear, coverUrl };

    // If an audio file was uploaded, store its info
    if (req.file) {
      songData.audioFileName = req.file.filename;
      songData.audioMimeType = req.file.mimetype;
      songData.audioUrl = buildAudioUrl(req, req.file.filename);
    } else if (audioUrl) {
      // Allow providing an external audio URL instead
      songData.audioUrl = audioUrl;
    }

    const song = new Song(songData);
    await song.save();

    res.status(201).json({ message: `"${song.title}" has been added to MoodTunes.`, song });
  } catch (error) {
    if (req.file) deleteAudioFile(req.file.filename);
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
    const { mood, language, genre, hasAudio } = req.query;
    const filter = {};

    if (mood) filter.mood = mood.toLowerCase();
    if (language) filter.language = new RegExp(language, "i");
    if (genre) filter.genre = new RegExp(genre, "i");
    if (hasAudio === "true") filter.audioUrl = { $ne: null };

    const songs = await Song.find(filter).sort({ createdAt: -1 });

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

// PATCH /api/songs/:id - Update a song (partial update, with optional new audio)
export const updateSong = async (req, res) => {
  try {
    const existing = await Song.findById(req.params.id);
    if (!existing) {
      if (req.file) deleteAudioFile(req.file.filename);
      return res.status(404).json({ error: `Song with id ${req.params.id} not found.` });
    }

    const updates = { ...req.body };

    // Handle audio file replacement
    if (req.file) {
      // Delete old file if it was locally stored
      if (existing.audioFileName) deleteAudioFile(existing.audioFileName);
      updates.audioFileName = req.file.filename;
      updates.audioMimeType = req.file.mimetype;
      updates.audioUrl = buildAudioUrl(req, req.file.filename);
    }

    const song = await Song.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ message: "Song updated successfully.", song });
  } catch (error) {
    if (req.file) deleteAudioFile(req.file.filename);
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

// DELETE /api/songs/:id - Delete a song (and its audio file)
export const deleteSong = async (req, res) => {
  try {
    const song = await Song.findByIdAndDelete(req.params.id);

    if (!song) {
      return res.status(404).json({ error: `Song with id ${req.params.id} not found.` });
    }

    // Clean up locally stored audio file
    if (song.audioFileName) deleteAudioFile(song.audioFileName);

    res.status(200).json({ message: `"${song.title}" has been deleted from MoodTunes.` });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid song ID format." });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// POST /api/songs/:id/audio - Upload / replace audio for an existing song
export const uploadAudio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided." });
    }

    const song = await Song.findById(req.params.id);
    if (!song) {
      deleteAudioFile(req.file.filename);
      return res.status(404).json({ error: `Song with id ${req.params.id} not found.` });
    }

    // Remove old file
    if (song.audioFileName) deleteAudioFile(song.audioFileName);

    song.audioFileName = req.file.filename;
    song.audioMimeType = req.file.mimetype;
    song.audioUrl = buildAudioUrl(req, req.file.filename);
    await song.save();

    res.status(200).json({ message: "Audio uploaded successfully.", song });
  } catch (error) {
    if (req.file) deleteAudioFile(req.file.filename);
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid song ID format." });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// DELETE /api/songs/:id/audio - Remove audio from a song
export const deleteAudio = async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ error: `Song with id ${req.params.id} not found.` });
    }

    if (!song.audioUrl && !song.audioFileName) {
      return res.status(404).json({ error: "This song has no audio file attached." });
    }

    if (song.audioFileName) deleteAudioFile(song.audioFileName);

    song.audioUrl = null;
    song.audioFileName = null;
    song.audioMimeType = null;
    song.audioDuration = null;
    await song.save();

    res.status(200).json({ message: "Audio removed from song.", song });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ error: "Invalid song ID format." });
    }
    res.status(500).json({ error: "Server error: " + error.message });
  }
};
