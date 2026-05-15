import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "../uploads/audio");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `audio-${uniqueSuffix}${ext}`);
  },
});

const ALLOWED_AUDIO_TYPES = [
  "audio/mpeg",       // .mp3
  "audio/mp4",        // .m4a
  "audio/ogg",        // .ogg
  "audio/wav",        // .wav
  "audio/webm",       // .webm
  "audio/flac",       // .flac
  "audio/x-flac",
  "audio/aac",
  "audio/x-m4a",
];

const ALLOWED_EXTENSIONS = [".mp3", ".mp4", ".m4a", ".ogg", ".wav", ".webm", ".flac", ".aac"];

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isValidType = ALLOWED_AUDIO_TYPES.includes(file.mimetype);
  const isValidExt = ALLOWED_EXTENSIONS.includes(ext);

  if (isValidType || isValidExt) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type. Allowed formats: ${ALLOWED_EXTENSIONS.join(", ")}`
      ),
      false
    );
  }
};

export const audioUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB max
  },
});

export { uploadsDir };
