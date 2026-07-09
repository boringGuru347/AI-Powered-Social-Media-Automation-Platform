# 🚀 AI Social Media Publishing Platform

An AI-powered social media automation platform that enables users to generate content with AI, upload media, schedule posts, and publish them across multiple social media platforms from a single dashboard.

The platform combines AI-assisted content generation, media management, scheduling, and platform integrations into one streamlined workflow.

---

# Features

## Authentication

- JWT Authentication
- Secure Password Hashing (bcrypt)
- Google OAuth Login
- Protected Routes
- Persistent User Sessions

---

## AI Content Generation

- AI-generated post titles
- AI-generated captions/content
- Platform-aware content generation
- Prompt-based content creation

---

## Media Management

- Upload Images
- Upload Videos
- Cloudinary Storage
- Multiple Image Support
- Multiple Video Support
- Image Preview
- Video Preview
- Remove Uploaded Media

---

## Post Management

- Create Posts
- Edit Posts
- Delete Posts
- Draft Support
- Schedule Posts
- Immediate Publishing
- Search Posts
- Filter by Status

Supported statuses:

- Draft
- Scheduled
- Published
- Failed

---

## Social Media Integrations

### Discord

- Discord OAuth 2.0
- Server Authorization
- Channel Selection
- Automatic Publishing

### Telegram

- Telegram Bot API
- Bot Integration
- Channel Publishing

---

## Dashboard

- Total Posts
- Scheduled Posts
- Published Posts
- Failed Posts
- Draft Posts
- Connected Integrations

---

## User Interface

- Modern Dashboard
- Responsive Design
- shadcn/ui Components
- Tailwind CSS
- Toast Notifications
- Confirmation Dialogs
- Search & Filters

---

# Tech Stack

## Frontend

- React
- Vite
- Tailwind CSS
- shadcn/ui
- Axios
- React Router
- Google OAuth
- Lucide Icons

---

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Multer
- BullMQ
- Redis

---

## AI & Cloud Services

- OpenRouter AI
- Cloudinary
- Google OAuth
- Discord OAuth 2.0
- Discord Webhooks
- Telegram Bot API

---

# Project Structure

```
AI-Social-Publisher/
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   │
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── workers/
│   ├── utils/
│   ├── app.js
│   └── server.js
│
└── README.md
```

---

# Architecture

```
React Frontend
       │
       │ Axios + JWT
       ▼
Express API
       │
       ├──────── MongoDB
       │
       ├──────── Cloudinary
       │
       ├──────── OpenRouter AI
       │
       ├──────── Discord API
       │
       ├──────── Telegram Bot API
       │
       └──────── BullMQ + Redis Scheduler
```

---

# Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/ai-social-publisher.git

cd ai-social-publisher
```

---

# Backend Setup

```bash
cd server

npm install

npm run dev
```

---

# Frontend Setup

```bash
cd client

npm install

npm run dev
```

---

# Environment Variables

## Server (.env)

```env
PORT=

MONGODB_URI=

JWT_SECRET=

OPENROUTER_API_KEY=

GOOGLE_CLIENT_ID=

CLOUDINARY_CLOUD_NAME=

CLOUDINARY_API_KEY=

CLOUDINARY_API_SECRET=

DISCORD_CLIENT_ID=

DISCORD_CLIENT_SECRET=

DISCORD_REDIRECT_URI=

TELEGRAM_BOT_TOKEN=
```

---

## Client (.env)

```env
VITE_API_URL=

VITE_GOOGLE_CLIENT_ID=
```

---

# Workflow

### 1. Register/Login

↓

### 2. Connect Social Platform

↓

### 3. Generate AI Content

↓

### 4. Upload Images/Videos

↓

### 5. Schedule Post

↓

### 6. Publish Automatically

---

# Screenshots

```
screenshots/
├── login.png
├── register.png
├── dashboard.png
├── create-post.png
├── posts.png
└── integrations.png
```

---

# API Overview

## Authentication

```
POST /api/auth/register

POST /api/auth/login

POST /api/auth/google
```

---

## Posts

```
GET    /api/posts

POST   /api/posts

PUT    /api/posts/:id

DELETE /api/posts/:id
```

---

## Upload

```
POST /api/upload
```

---

## AI

```
POST /api/ai/generate
```

---

## Integrations

```
GET  /api/integrations

GET  /api/integrations/discord/connect

GET  /api/integrations/discord/callback

POST /api/integrations/telegram
```

---

# Current Status

| Feature | Status |
|----------|--------|
| JWT Authentication | ✅ |
| Google OAuth | ✅ |
| AI Content Generation | ✅ |
| Cloudinary Uploads | ✅ |
| Dashboard | ✅ |
| CRUD Posts | ✅ |
| Scheduling | ✅ |
| Discord Integration | ✅ |
| Telegram Integration | 🚧 |
| BullMQ Scheduler | 🚧 |
| Analytics | ⏳ |

---

# Future Improvements

- LinkedIn Integration
- Facebook Integration
- Instagram Integration
- X (Twitter) Integration
- Bluesky Integration
- Threads Integration
- YouTube Community Posts
- AI Image Generation
- Analytics Dashboard
- Team Workspaces
- Role-Based Access Control
- Content Calendar
- Bulk Scheduling
- Recurring Posts
- Hashtag Suggestions
- AI Tone Selection
- Post Templates
- Draft Collaboration
- Email Notifications
- Web Push Notifications
- Dark Mode
- Mobile Application

---

# License

This project is licensed under the MIT License.

---

# Author

**Saarth Yawale**

B.Tech Electronics & Communication Engineering  
National Institute of Technology Warangal

---
```