# 🎵 MoodTunes

A full-stack mood-based song recommendation app with JWT authentication, audio file support, and user favorites.

## Project Structure

```
MoodTunesJWT/
├── backend/                   Express + MongoDB REST API
│   ├── config/db.js           MongoDB connection
│   ├── controllers/           Route handlers (songs, users, favorites, recommend)
│   ├── middleware/
│   │   ├── auth.js            JWT verification & admin guard
│   │   ├── upload.js          Multer audio upload handler
│   │   └── validate.js        Request logger
│   ├── models/                Mongoose schemas (Song, User, Favorite)
│   ├── routes/                Express routers
│   ├── uploads/audio/         Stored audio files (served statically)
│   └── index.js               App entry point
└── frontend/                  React (Vite) SPA
    ├── src/
    │   ├── App.jsx             Main app with pages and routing
    │   ├── components/
    │   │   ├── SongCard.jsx    Song card with inline audio player
    │   │   ├── SongForm.jsx    Create/edit form with drag-and-drop audio
    │   │   ├── AudioDropZone.jsx  Reusable audio upload component
    │   │   └── UI.jsx          Shared UI components
    │   └── services/api.js     Typed API client (regular + multipart)
    └── index.html
```

---

## Quick Start

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)

### Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
MONGO_URI=mongodb://localhost:27017/moodtunes
PORT=3000
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
```

```bash
npm start
```

The API will be available at `http://localhost:3000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Authentication

MoodTunes uses **JWT (JSON Web Tokens)** for authentication.

### Register

```http
POST /api/users/register
Content-Type: application/json

{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "secret123"
}
```

**Response:**
```json
{
  "message": "Welcome to MoodTunes, Alice!",
  "token": "<jwt>",
  "user": { "id": "...", "name": "Alice", "email": "alice@example.com", "role": "user" }
}
```

### Login

```http
POST /api/users/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "secret123"
}
```

**Response:**
```json
{
  "message": "Welcome back, Alice!",
  "token": "<jwt>",
  "user": { ... }
}
```

### Using the Token

Include the token as a Bearer token in the `Authorization` header for all protected routes:

```
Authorization: Bearer <your_jwt_token>
```

Tokens expire after **7 days** (configurable via `JWT_EXPIRES_IN`).

### Roles

| Role    | Permissions                                      |
|---------|--------------------------------------------------|
| `user`  | Browse songs, add/edit songs, manage favorites   |
| `admin` | Everything above + delete songs and audio files  |

---

## API Reference

### Users

| Method | Route                  | Auth     | Description              |
|--------|------------------------|----------|--------------------------|
| `POST` | `/api/users/register`  | Public   | Register a new user      |
| `POST` | `/api/users/login`     | Public   | Login and receive a token |
| `GET`  | `/api/users`           | 🔐 Token | List all users           |

---

### Songs

| Method   | Route                  | Auth          | Description                          |
|----------|------------------------|---------------|--------------------------------------|
| `GET`    | `/api/songs`           | Public        | List all songs (`?hasAudio=true` to filter) |
| `GET`    | `/api/songs/:id`       | Public        | Get a single song                    |
| `POST`   | `/api/songs`           | 🔐 Token      | Create a song (multipart, optional `audio` field) |
| `PATCH`  | `/api/songs/:id`       | 🔐 Token      | Update a song (multipart, optional `audio` field) |
| `POST`   | `/api/songs/:id/audio` | 🔐 Token      | Upload/replace audio for a song      |
| `DELETE` | `/api/songs/:id`       | 🔐 Admin only | Delete a song                        |
| `DELETE` | `/api/songs/:id/audio` | 🔐 Admin only | Remove audio from a song             |
| `GET`    | `/uploads/audio/<file>`| Public        | Stream an audio file                 |

---

### Favorites

| Method   | Route                   | Auth     | Description                  |
|----------|-------------------------|----------|------------------------------|
| `POST`   | `/api/favorites`        | 🔐 Token | Add a song to favorites      |
| `GET`    | `/api/favorites/:userId`| 🔐 Token | Get all favorites for a user |
| `DELETE` | `/api/favorites/:id`    | 🔐 Token | Remove a favorite            |

---

### Recommendations

| Method | Route                  | Auth   | Description                      |
|--------|------------------------|--------|----------------------------------|
| `GET`  | `/api/recommend/:mood` | Public | Get song recommendations by mood |

---

## Audio File Support

- Accepted formats: MP3, M4A, OGG, WAV, WEBM, FLAC, AAC
- Maximum file size: **50 MB**
- Files are stored in `backend/uploads/audio/` and served statically at `/uploads/audio/<filename>`
- Audio can be attached when creating or editing a song, or uploaded separately via `POST /api/songs/:id/audio`
- Audio can be replaced or removed at any time

---

## Environment Variables

| Variable        | Description                             | Default                  |
|-----------------|-----------------------------------------|--------------------------|
| `MONGO_URI`     | MongoDB connection string               | (required)               |
| `PORT`          | Port for the Express server             | `3000`                   |
| `JWT_SECRET`    | Secret key for signing JWTs            | (required — keep private)|
| `JWT_EXPIRES_IN`| Token expiry duration                  | `7d`                     |

