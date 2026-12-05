# Eventify: Event Booking Platform

Full-stack event booking app built with React, Node.js, Express, MongoDB and Stripe.

## Tech Stack
- **Frontend:** React + Vite, Tailwind CSS, React Router, Framer Motion, Lucide React
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Payments:** Stripe (Test Mode)

## Prerequisites
- Node.js 20.19+
- MongoDB (local) or a MongoDB Atlas connection string

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev
```
API runs at http://localhost:5000, health check: http://localhost:5000/api/health

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev
```
App runs at http://localhost:5173

## Environment Variables

**backend/.env**
| Variable | Description |
|---|---|
| NODE_ENV | development / production |
| PORT | API port (default 5000) |
| MONGODB_URI | MongoDB connection string |
| CLIENT_URL | Frontend URL (for CORS) |
| STRIPE_SECRET_KEY | Stripe test secret key |
| STRIPE_WEBHOOK_SECRET | Stripe webhook secret |

**frontend/.env**
| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base URL |

## API Response Format
```json
{ "success": true, "statusCode": 200, "message": "...", "data": {} }
```
Errors:
```json
{ "success": false, "statusCode": 404, "message": "...", "errors": [] }
```

## Project Structure
See `backend/src` (config, controllers, middleware, models, routes, utils) and `frontend/src` (components, layouts, pages, routes, services, hooks, context, utils).