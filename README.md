# 🚀 CrossPost

CrossPost is an AI-powered social media automation platform that allows users to generate text content using AI, upload images and videos, schedule posts, and automatically publish them across multiple social media platforms from a single dashboard. The application combines AI-assisted content creation, media management, scheduling, and platform integrations into a unified workflow while handling authentication, cloud storage, and background job processing.

## Live Demo

🔗 https://ai-powered-social-media-automation.vercel.app/

---

## Features

- JWT Authentication & Google OAuth
- AI-powered post generation
- Image & video uploads using Cloudinary
- Create, edit, delete, and schedule posts
- Automatic publishing using BullMQ & Redis
- Discord OAuth integration
- Telegram Bot integration
- Responsive dashboard built with React and shadcn/ui

---

## Project Architecture

```
React + Vite
      │
      │ Axios + JWT
      ▼
Node.js + Express
      │
      ├── MongoDB (Data Storage)
      ├── Cloudinary (Media Storage)
      ├── Gemini LLM API (Content Generation)
      ├── BullMQ + Redis (Background Scheduling)
      ├── Discord API
      └── Telegram Bot API
```

---

## Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- shadcn/ui

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- BullMQ
- Redis

### Services

- Google Gemini API
- Cloudinary
- Google OAuth
- Discord OAuth 2.0
- Telegram Bot API

---

## Installation

### Clone the repository

```bash
git clone https://github.com/boringGuru347/AI-Powered-Social-Media-Automation-Platform

cd AI-Powered-Social-Media-Automation-Platform
```

### Backend

```bash
cd server

npm install

npm run dev
```

### Frontend

```bash
cd client

npm install

npm run dev
```

---

## Environment Variables

### Server

```env
PORT=

MONGODB_URI=

JWT_SECRET=

CLOUDINARY_CLOUD_NAME=

CLOUDINARY_API_KEY=

CLOUDINARY_API_SECRET=

GEMINI_API_KEY=

GOOGLE_CLIENT_ID=

GOOGLE_CLIENT_SECRET=

DISCORD_CLIENT_ID=

DISCORD_CLIENT_SECRET=

DISCORD_REDIRECT_URI=

REDIS_URL=

```

### Client

```env
VITE_API_URL=

VITE_GOOGLE_CLIENT_ID=
```

---

## Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Media Storage:** Cloudinary
- **Job Queue:** BullMQ + Upstash Redis

---

## Future Improvements

- LinkedIn Integration
- Instagram Integration
- Facebook Integration
- X (Twitter) Integration
- AI Image Generation
- Analytics Dashboard
- Content Calendar
- Bulk Scheduling
- Team Workspaces

---

## Author

**Saarth Yawale**  
B.Tech, Electronics & Communication Engineering  
National Institute of Technology Warangal