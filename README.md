# Umar Portfolio Backend

This is a ready-to-run backend for Umar's portfolio website.
Stack: Node.js, Express, MongoDB (Mongoose), JWT auth, Multer file uploads.

## Features
- Admin user (email/password) with JWT auth
- CRUD for Projects & Skills
- Messages endpoint (contact form saves to DB)
- Image upload endpoint (local storage)

## Setup (local)
1. Install Node.js (18+ recommended) and MongoDB.
2. Clone files into a folder.
3. `npm install`
4. Copy `.env.example` to `.env` and set values.
5. Create upload folder (or set UPLOAD_DIR in .env).
6. Run: `npm run dev` (requires nodemon) or `npm start`.

## API (prefix: /api)
Auth:
- POST /api/auth/register  (admin bootstrap - optional)
- POST /api/auth/login     -> { token }

Projects (protected: requires Bearer token)
- GET /api/projects
- POST /api/projects       -> create project
- GET /api/projects/:id
- PUT /api/projects/:id
- DELETE /api/projects/:id

Skills (protected)
- GET /api/skills
- POST /api/skills
- PUT /api/skills/:id
- DELETE /api/skills/:id

Messages (public)
- POST /api/messages       -> save contact message
- GET /api/messages        -> (protected) list messages

Upload (protected)
- POST /api/upload         -> multipart form-data "file" field. Returns { url }

## Frontend integration (simple contact form example)
```js
await fetch("http://localhost:5000/api/messages", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name, email, message })
});
```

## Notes
- For production, use a cloud storage (S3) or serve uploads from a proper CDN.
- Use strong JWT secret and secure MongoDB connection string.
- You can create an admin user via /api/auth/register (one-time) or directly in DB.
