# Eventify

A full-stack event booking platform where customers discover and book events, organizers manage them, and admins review and moderate the platform.

## Features

**Customers**
- Event discovery and search
- Booking with Stripe payments (test mode) and refunds
- Wishlist and reviews
- Messaging with organizers
- Live notifications and HTML emails
- Email notification preferences

**Organizers**
- Organizer dashboard to create and manage events

**Admins**
- Event review flow and moderation
- Category management, activity logs and data exports
- User suspension

**Platform**
- JWT access tokens with refresh cookie, password reset, role-based access
- Atomic ticket inventory to prevent overselling
- Stripe webhooks for payment status
- Real-time updates with Socket.IO
- Dark mode, page transitions, toast messages and lazy-loaded routes

## Tech Stack

| Layer | Tools |
|---|---|
| Frontend | React, Vite, Tailwind CSS v4, React Router, Framer Motion, Lucide, Axios, Recharts, Socket.IO client |
| Backend | Node.js 22, Express, Mongoose, Socket.IO (ES modules) |
| Database | MongoDB |
| Payments | Stripe (test mode) |

## Project Structure

```
eventbooking/
├── backend/    Express API, Socket.IO, MongoDB models
└── frontend/   React app
```

## Getting Started

### Requirements
- Node.js 22
- MongoDB running locally
- A Stripe account (test mode) and the Stripe CLI
- SMTP credentials for emails

### 1. Install

```bash
git clone <your-repo-url>
cd <repo-folder>

cd backend
npm install

cd ../frontend
npm install
```

### 2. Environment variables

Create `backend/.env`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/eventbooking
CLIENT_URL=http://localhost:5173

JWT_ACCESS_SECRET=your_long_random_string
JWT_REFRESH_SECRET=another_long_random_string
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_DAYS=7

ADMIN_NAME=Site Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=choose_a_strong_password

STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_CURRENCY=usd

SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
EMAIL_FROM=Eventify <no-reply@example.com>
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
```

Never commit `.env` files.

### 3. Seed data

```bash
cd backend
npm run seed:admin
npm run seed
```

### 4. Run

Use a separate terminal for each command.

```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev

# Terminal 3: Stripe webhooks
stripe listen --events payment_intent.succeeded,payment_intent.payment_failed,payment_intent.canceled --forward-to localhost:5000/api/webhooks/stripe
```

Copy the `whsec_...` value printed by the Stripe CLI into `STRIPE_WEBHOOK_SECRET`, then restart the backend.

The app runs at `http://localhost:5173` and the API at `http://localhost:5000/api`.

## Scripts

| Folder | Command | Purpose |
|---|---|---|
| backend | `npm run dev` | Start API with auto-reload |
| backend | `npm start` | Start API |
| backend | `npm run seed` | Add sample events |
| backend | `npm run seed:admin` | Create the admin account |
| frontend | `npm run dev` | Start dev server |
| frontend | `npm run build` | Production build |
| frontend | `npm run preview` | Preview the build |
| frontend | `npm run lint` | Lint the code |

## Known Limitations

- Uploaded images are stored in a local `uploads/` folder. Cloud storage (for example Cloudinary) is needed before deployment.