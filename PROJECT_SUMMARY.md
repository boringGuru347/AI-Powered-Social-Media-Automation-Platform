# Project Summary: Social Media Automation Website

This document captures the current architecture of the server and client folders, the API surface, and the implementation status of the project as it exists now.

## 1. Overview

The application is a social media automation platform with two main parts:

- `server/`: Node.js + Express backend with MongoDB, Redis, BullMQ, Cloudinary, Discord OAuth, Telegram integration, JWT auth, and AI text generation.
- `client/`: React + Vite frontend with routed pages for authentication, dashboard navigation, posts, create post, and integrations.

The current codebase already supports:

- JWT-based authentication
- Local registration and login
- Google sign-in on the backend
- AI-assisted post text generation
- Media upload to Cloudinary
- Scheduling posts with BullMQ + Redis
- Publishing posts through provider-specific services
- Discord and Telegram integration storage
- Post listing and integration listing in the client

## 2. Root Structure

- `README.md`: high-level project description and setup notes
- `client/`: frontend application
- `server/`: backend application

## 3. Server Architecture

### 3.1 Entry Point and App Setup

- `server/server.js`
  - Loads environment variables with `dotenv`
  - Connects to MongoDB
  - Initializes Redis
  - Loads BullMQ queue and worker modules
  - Starts the Express app on `process.env.PORT`

- `server/app.js`
  - Creates the Express application
  - Enables CORS and JSON parsing
  - Mounts API route groups under `/api`
  - Defines a simple `/` health-style route that returns `Hello World!`

### 3.2 Backend Folder Layout

- `server/config/`
  - `db.js`: MongoDB connection helper
  - `redis.js`: Redis connection used by BullMQ
- `server/middleware/`
  - `authMiddleware.js`: JWT protection middleware
- `server/models/`
  - `User.js`: user account model
  - `Post.js`: post, scheduling, and publishing state model
  - `Integration.js`: connected platform integration model
- `server/routes/`
  - `authRoutes.js`: auth endpoints
  - `postRoutes.js`: post CRUD and scheduling endpoints
  - `uploadRoutes.js`: Cloudinary upload endpoint
  - `aiRoutes.js`: AI generation endpoint
  - `integrationRoutes.js`: Discord/Telegram integration endpoints
- `server/services/`
  - `aiServices.js`: OpenRouter-based text generation
  - `googleAuthService.js`: Google token verification
  - `publishService.js`: platform routing for publishing
  - `publisher/discordPublisher.js`: Discord publishing implementation
  - `publisher/telegramPublisher.js`: Telegram publishing implementation
- `server/queues/`
  - `publishQueue.js`: BullMQ queue definition
- `server/workers/`
  - `publishWorker.js`: scheduled post processing worker

### 3.3 Server Data Models

#### User

File: `server/models/User.js`

- `name`: required string
- `email`: required, unique, lowercase string
- `password`: required string
- `googleId`: optional sparse string
- `provider`: `local` or `google`, default `local`
- `avatar`: optional string
- timestamps enabled

#### Post

File: `server/models/Post.js`

- `integrationId`: required reference to `Integration`
- `userId`: required reference to `User`
- `jobId`: BullMQ job id
- `prompt`: AI prompt used to generate the post
- `title`: post title
- `textContent`: required post body
- `image`: array of image objects `{ url, publicId }`
- `video`: array of video objects `{ url, publicId }`
- `status`: `draft`, `scheduled`, `processing`, `published`, `failed`
- `scheduleTime`: required date
- `publishedAt`: date when the post was published
- `publishedPostUrl`: optional URL
- timestamps enabled

#### Integration

File: `server/models/Integration.js`

- `userId`: required reference to `User`
- `platform`: `discord` or `telegram`
- `name`: required display name
- `credentials`: mixed object storing platform-specific secrets and IDs
- timestamps enabled

### 3.4 Auth and Access Control

File: `server/middleware/authMiddleware.js`

- Expects `Authorization: Bearer <token>`
- Verifies the JWT using `process.env.JWT_SECRET`
- Loads the user from MongoDB and attaches it to `req.user`
- Rejects missing or invalid tokens

### 3.5 API Endpoints

#### Auth Routes

Base path: `/api/auth`

- `POST /register`
  - Body: `{ name, email, password }`
  - Creates a new local user
  - Returns a JWT token
- `POST /login`
  - Body: `{ email, password }`
  - Returns logged-in user data and a JWT token
- `POST /google`
  - Body: `{ credential }`
  - Verifies Google ID token, creates or updates a Google user, and returns a JWT token plus user object

#### Post Routes

Base path: `/api/posts`

- `POST /`
  - Protected route
  - Body includes `integrationId`, `platform`, `prompt`, `title`, `textContent`, `image`, `video`, `scheduleTime`
  - Creates a post in MongoDB
  - Schedules a BullMQ job for later publishing
  - Stores the BullMQ job id back on the post
- `GET /`
  - Protected route
  - Returns the authenticated user’s posts sorted newest first
- `PUT /`
  - Protected route
  - Body: `{ postId, fields, deleteImages, deleteVideos }`
  - Updates a post
  - Reschedules the BullMQ job if `scheduleTime` changes
  - Deletes removed media from Cloudinary
- `DELETE /`
  - Protected route
  - Body: `{ postId }`
  - Removes the scheduled job, deletes Cloudinary media, and deletes the post record

#### Upload Routes

Base path: `/api/upload`

- `POST /media`
  - Protected route
  - Multipart form upload with field name `file`
  - Accepts image or video based on MIME type
  - Uploads to Cloudinary under the `uploads` folder
  - Returns uploaded file URL and public id

#### AI Routes

Base path: `/api/generate`

- `POST /text`
  - Protected route
  - Body: `{ prompt, platform }`
  - Calls the AI service and returns generated JSON with `title` and `textContent`

#### Integration Routes

Base path: `/api/integrations`

- `GET /discord`
  - Protected route
  - Starts Discord OAuth flow and redirects to Discord authorization
- `GET /discord/callback`
  - Handles Discord OAuth callback
  - Exchanges the authorization code for a token and webhook data
  - Stores a Discord integration in MongoDB
- `POST /telegram`
  - Protected route
  - Body: `{ channelName, botToken, chatId }`
  - Validates the Telegram bot token with Telegram API
  - Stores a Telegram integration in MongoDB
- `GET /all`
  - Protected route
  - Returns all integrations for the authenticated user

### 3.6 AI, Publishing, and Background Processing

- `server/services/aiServices.js`
  - Uses OpenRouter
  - Generates platform-aware post copy
  - Forces the model output into JSON with `title` and `textContent`

- `server/services/publishService.js`
  - Chooses a publisher based on `integration.platform`
  - Supports `discord` and `telegram`
  - Throws an error for unsupported platforms

- `server/queues/publishQueue.js`
  - Creates the BullMQ queue named `publish-posts`

- `server/workers/publishWorker.js`
  - Watches the `publish-posts` queue
  - Loads the post and integration from MongoDB
  - Marks the post as `processing`
  - Publishes through the selected provider service
  - Marks the post as `published` and stores `publishedAt`
  - Marks failed jobs as `failed`

- `server/services/googleAuthService.js`
  - Verifies Google ID tokens using `google-auth-library`

### 3.7 Server Dependencies

File: `server/package.json`

- Express 5
- MongoDB + Mongoose
- JWT + bcryptjs
- BullMQ + ioredis
- Cloudinary
- Multer
- Axios
- Google auth library
- OpenRouter SDK

## 4. Client Architecture

### 4.1 Entry Point and App Setup

- `client/src/main.jsx`
  - Renders the React app inside `StrictMode`
  - Wraps the application in `AuthProvider`

- `client/src/App.jsx`
  - Sets up routing with `react-router-dom`
  - Public routes: `/` and `/register`
  - Protected dashboard routes: `/dashboard`, `/posts`, `/create-post`, `/integrations`
  - Uses `DashboardLayout` as the shell for dashboard pages

- `client/src/api/api.js`
  - Axios instance with base URL `http://localhost:5000/api`
  - Automatically attaches the JWT from `localStorage` as `Authorization: Bearer <token>`

### 4.2 Client Folder Layout

- `client/src/context/`
  - `AuthContext.jsx`: stores token state and localStorage sync
- `client/src/layouts/`
  - `DashboardLayout.jsx`: shared dashboard shell
- `client/src/components/`
  - `Navbar.jsx`: top navigation and logout
  - `Sidebar.jsx`: dashboard navigation links
  - `ProtectedRoute.jsx`: route guard based on token presence
  - `PostCard.jsx`: post display card
  - `IntegrationCard.jsx`: integration display card
  - `ui/`: reusable button, card, input, label, select, textarea primitives
- `client/src/pages/`
  - `Login.jsx`
  - `Register.jsx`
  - `Dashboard.jsx`
  - `Posts.jsx`
  - `CreatePost.jsx`
  - `Integrations.jsx`
- `client/src/services/`
  - `authService.js`
  - `postService.js`
  - `integrationService.js`
  - `aiService.js`
  - `uploadService.js`
- `client/src/lib/`
  - `utils.js`: shared utility helpers

### 4.3 Client Services and Their API Calls

- `client/src/services/authService.js`
  - `login(email, password)` -> `POST /auth/login`
- `client/src/services/postService.js`
  - `getPosts()` -> `GET /posts`
  - `createPost(post)` -> `POST /posts`
- `client/src/services/integrationService.js`
  - `getIntegrations()` -> `GET /integrations/all`
- `client/src/services/aiService.js`
  - `generatePost(prompt)` -> `POST /ai/generate`
  - Note: this service path does not currently match the backend route prefix, which is `/api/generate/text`.
- `client/src/services/uploadService.js`
  - `uploadMedia(file)` -> `POST /upload/media`

### 4.4 Client Pages

#### Login

File: `client/src/pages/Login.jsx`

- Renders a simple login form
- Calls the auth service on submit
- Saves the returned token into auth context/localStorage

#### Register

File: `client/src/pages/Register.jsx`

- Currently just a placeholder page with minimal content

#### Dashboard

File: `client/src/pages/Dashboard.jsx`

- Currently just a placeholder page

#### Posts

File: `client/src/pages/Posts.jsx`

- Fetches posts for the logged-in user
- Renders each post with `PostCard`

#### Create Post

File: `client/src/pages/CreatePost.jsx`

- Loads integrations for selection
- Collects title, prompt, content, schedule time, images, and videos
- Uploads images to Cloudinary through the backend upload endpoint
- Creates a post through the backend post endpoint
- Contains a `Generate with AI` button, but it is not wired to the AI service yet

#### Integrations

File: `client/src/pages/Integrations.jsx`

- Fetches integrations for the logged-in user
- Renders each integration with `IntegrationCard`

### 4.5 Client State and Navigation

- `client/src/context/AuthContext.jsx`
  - Stores the token in React state
  - Synchronizes token changes with `localStorage`
- `client/src/components/ProtectedRoute.jsx`
  - Redirects unauthenticated users to `/`
- `client/src/layouts/DashboardLayout.jsx`
  - Shared structure for dashboard pages
  - Includes `Navbar` and `Sidebar`
- `client/src/components/Navbar.jsx`
  - Shows the app title
  - Logs the user out by clearing token state
- `client/src/components/Sidebar.jsx`
  - Links to Dashboard, Posts, Create Post, and Integrations

### 4.6 Frontend Dependencies

File: `client/package.json`

- React 19
- Vite
- React Router DOM
- Axios
- Tailwind CSS 4
- Base UI
- Lucide icons
- Shadcn-compatible component setup

## 5. What Has Been Completed

### Backend

- MongoDB models for users, posts, and integrations are in place
- JWT login and registration are implemented
- Google login verification exists on the server
- Auth protection middleware is implemented
- Post creation, listing, updating, and deletion routes exist
- Scheduled publishing is implemented through BullMQ and Redis
- Cloudinary upload handling exists for media files
- Discord OAuth and Telegram integration storage are implemented
- AI content generation service exists on the server
- Publish worker and provider selection logic are implemented

### Frontend

- App routing is configured
- Login page is implemented
- Auth token persistence is implemented
- Dashboard shell with navbar and sidebar is implemented
- Posts page is implemented and reads from the backend
- Integrations page is implemented and reads from the backend
- Create Post page is partially implemented and can create posts
- Shared UI primitives are present for form and card rendering

## 6. What Is Still Incomplete Or Partial

- `client/src/pages/Register.jsx` is still a placeholder and does not yet call the backend registration route
- `client/src/pages/Dashboard.jsx` is still a placeholder
- The frontend AI generation button in `CreatePost.jsx` is not connected to the AI service yet
- The video file input exists in `CreatePost.jsx`, but uploaded videos are not yet sent to the backend
- The frontend does not yet have update/delete post actions wired into the UI
- The frontend does not yet have a form to add Telegram or Discord integrations directly
- The AI client service path currently points to `/ai/generate`, while the backend route is mounted at `/api/generate/text`
- The client’s `uploadService` and `postService` are wired for creation flows, but editing flows are not exposed in the UI yet
- The README mentions future integrations and analytics that are not yet built

## 7. Current Build Shape

The project is already structured as a full-stack social media automation system, but the client is still in a mid-stage build state. The backend is more complete than the UI: authentication, scheduling, uploads, integrations, AI generation, and publishing infrastructure are present, while the frontend mainly covers login, navigation, listing views, and a partially built post creation flow.

## 8. Useful API Map

### Server Base Paths

- `/api/auth`
- `/api/posts`
- `/api/upload`
- `/api/generate`
- `/api/integrations`

### Important Server Calls

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/google`
- `POST /api/posts`
- `GET /api/posts`
- `PUT /api/posts`
- `DELETE /api/posts`
- `POST /api/upload/media`
- `POST /api/generate/text`
- `GET /api/integrations/discord`
- `GET /api/integrations/discord/callback`
- `POST /api/integrations/telegram`
- `GET /api/integrations/all`

### Important Client Calls

- `login()` -> `/auth/login`
- `getPosts()` -> `/posts`
- `createPost()` -> `/posts`
- `getIntegrations()` -> `/integrations/all`
- `uploadMedia()` -> `/upload/media`

## 9. Notes For Future Development

- If the frontend AI generation button is wired next, it should call the backend route that returns `{ title, textContent }` and then populate the form fields.
- If post editing is added next, the frontend should support the `PUT /api/posts` payload shape already used by the backend.
- If integration creation is added next, the frontend can expose Discord connect and Telegram form flows without changing the backend contract.
