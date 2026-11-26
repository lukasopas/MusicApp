# MusicGoUp

MusicGoUp is a full-stack music sharing application built with MERN. Users can upload songs, browse the music feed, like songs and comments and add text comments.

## Features

- User registration and login
- Music uploads and audio streaming
- Song and comment likes
- Song comments
- User profiles, profile images, and bio updates

## Tech stack

- Frontend: React, Vite
- Backend: Node.js, Express
- Database: MongoDB with GridFS
- Authentication: JSON Web Tokens stored in HTTP-only cookies
- Audio and image uploads: Multer

## Project structure

```text
BackEnd/       Express API, models, routes, controllers, and database configuration
FrontEnd/      React and Vite application
uploads/       Uploaded files on the local filesystem
package.json   Backend and development scripts
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB connection

## Environment variables

Create a `.env` file in the project root for the backend:

```env
MONGO_URI=mongodb://127.0.0.1:27017/musicgoup
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Create `FrontEnd/.env` if the frontend should use an API address other than `http://localhost:5000`:

```env
VITE_API_URL=http://localhost:5000
```

## Installation

From the project root:

```powershell
npm install
cd FrontEnd
npm install
cd ..
```

## Running locally

Backend:

```powershell
npm run dev-backend
```

Frontend in a second terminal:

```powershell
npm run dev-frontend
```

Open `http://localhost:5173`. The API runs at `http://localhost:5000` by default.

## Production build

```powershell
npm run build --prefix FrontEnd
npm run start-backend
```

## API groups

- `/api/auth` - registration, login, logout, and current user
- `/api/songs` - song upload, listing, deletion, and streaming
- `/api/comments` - comments and comment likes
- `/api/likes` - song reactions
- `/api/voice` - voice notes
- `/api/users` - profiles, follows, profile images, and bios
