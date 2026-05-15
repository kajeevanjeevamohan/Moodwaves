import mongoose from "mongoose";

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Song title is required"],
      trim: true,
    },
    artist: {
      type: String,
      required: [true, "Artist name is required"],
      trim: true,
    },
    mood: {
      type: String,
      required: [true, "Mood is required"],
      enum: {
        values: ["happy", "sad", "energetic", "chill", "romantic", "angry", "motivated"],
        message: "Mood must be one of: happy, sad, energetic, chill, romantic, angry, motivated",
      },
      lowercase: true,
    },
    language: {
      type: String,
      default: "English",
      trim: true,
    },
    genre: {
      type: String,
      default: "Unknown",
      trim: true,
    },
    releaseYear: {
      type: Number,
      min: [1900, "Release year must be after 1900"],
      max: [new Date().getFullYear(), "Release year cannot be in the future"],
    },
    // Audio file support
    audioUrl: {
      type: String,
      default: null,
      trim: true,
    },
    audioFileName: {
      type: String,
      default: null,
    },
    audioMimeType: {
      type: String,
      default: null,
    },
    audioDuration: {
      type: Number, // duration in seconds
      default: null,
    },
    coverUrl: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Song", songSchema);
