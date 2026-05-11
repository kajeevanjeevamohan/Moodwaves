import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    songId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Song",
      required: [true, "Song ID is required"],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate favorites (same user + same song)
favoriteSchema.index({ userId: 1, songId: 1 }, { unique: true });

export default mongoose.model("Favorite", favoriteSchema);
