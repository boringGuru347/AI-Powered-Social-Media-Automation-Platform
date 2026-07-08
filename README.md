# AI Social Media Publishing Platform

An AI-powered social media automation platform that enables users to generate content, upload media, schedule posts, and publish them across multiple platforms through a unified publishing system.

## Features

- JWT Authentication & Authorization
- AI-assisted content generation
- Cloudinary image & video uploads
- Create, update, delete, and schedule posts
- Discord OAuth 2.0 integration
- Discord webhook publishing
- Telegram Bot API integration *(In Progress)*
- BullMQ & Redis-based scheduling *(In Progress)*

## Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- BullMQ
- Redis

### Services
- Cloudinary
- Discord OAuth 2.0
- Telegram Bot API
- OpenAI API

## Installation

### Clone the repository

```bash
git clone <repository-url>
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

## Environment Variables

Create a `.env` file inside the `server` directory with the required API keys and configuration.

## Future Improvements

- LinkedIn Integration
- Instagram Integration
- Facebook Integration
- X (Twitter) Integration
- Analytics Dashboard
- Team Workspaces