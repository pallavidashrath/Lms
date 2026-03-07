# LMS Application

A Learning Management System built with React frontend and Node.js backend.

## Features

- Course listing with thumbnails and details
- User authentication (register/login)
- Enrollment in courses
- Video learning with YouTube embed
- Progress tracking
- Lesson navigation

## Setup

### Backend

1. cd backend
2. npm install
3. npm start

### Frontend

1. cd frontend
2. npm install
3. npm run dev

## Database

## Deployment

### Vercel (Frontend)

1. Connect your GitHub repository to Vercel.
2. Set the **Root Directory** to `frontend`.
3. Vercel will automatically detect Vite and use `npm run build` with the `dist` output.
4. The `vercel.json` file in the frontend folder handles SPA routing (fixes 404 on refresh).

### Backend Note

The backend uses SQLite which is local and temporary on Vercel. For a production deployment with persistent data, it is recommended to transition to a hosted database like PostgreSQL or MongoDB.
