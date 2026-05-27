# EventSphere

EventSphere is an end-to-end event management and ticketing platform built for **DevFusion 2.0 | The Developers Hackathon**. Organisers can publish events, manage registrations, generate QR tickets, check attendees in, and view revenue metrics. Attendees can discover events, book tickets, view QR passes, request refunds, and post reviews. Admins can monitor platform activity and approve or reject refund requests.

## Architecture / Workflow

```mermaid
flowchart LR
  A[React + Vite Frontend] --> B[Express API]
  B --> C[(MongoDB Atlas)]
  B --> D[QR Code Generator]
  B --> E[Razorpay Test Mode or Simulated Checkout]
  B --> F[Gemini API or Fallback AI]
  G[Attendee] --> A
  H[Organiser] --> A
  I[Admin] --> A
```

Main demo flow:

1. Organiser logs in and creates an event with ticket tiers.
2. Attendee browses events, books tickets, and receives a QR ticket.
3. Organiser enters the ticket code in the check-in panel.
4. Dashboard updates registrations, revenue, and check-ins.
5. Attendee can review the event or request a refund.
6. Admin can approve or reject refunds.

## Tech Stack

- Frontend: React, Vite, CSS, lucide-react
- Backend: Node.js, Express.js
- Database: MongoDB Atlas with Mongoose
- Auth: JWT and bcrypt
- QR: `qrcode`
- Payments: Razorpay Test Mode with simulated fallback
- AI: Google Gemini API with deterministic fallback
- Deployment: Vercel for frontend, Render for backend

## Setup Instructions

### Backend

```bash
cd backend
npm install
copy .env.example .env
npm run seed
npm run dev
```

Update `.env` with your MongoDB Atlas connection string:

```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/eventsphere
JWT_SECRET=your_long_secret
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

If Gemini or Razorpay keys are empty, the app still works using fallback AI text and simulated checkout.

### Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend runs on `http://localhost:5173`.
Backend runs on `http://localhost:5000`.

## Demo Credentials

All demo users use this password:

```text
Password@123
```

| Role | Email |
| --- | --- |
| Attendee | attendee@eventsphere.dev |
| Organiser | organiser@eventsphere.dev |
| Admin | admin@eventsphere.dev |

## Core Features

- Role-based auth for attendee, organiser, and admin
- Improved profile menu with logout redirect to the home page
- Shared navigation and footer components for cleaner judging/demo flow
- Event creation with category, city, venue, banner, speakers, agenda, and ticket tiers
- Browse events with search, category, city, and free/paid filters
- Multi-ticket booking with payment-order endpoint
- QR ticket generation and attendee ticket dashboard
- Manual check-in panel using ticket code
- Organiser dashboard with registrations, revenue, check-ins, and CSV export
- AI description generator, recommendations, and schedule builder
- Event reviews and ratings
- Refund request and approval/rejection flow
- Admin dashboard for users, events, orders, refunds, and platform stats

## API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/events`
- `POST /api/events`
- `GET /api/events/:id`
- `POST /api/orders`
- `GET /api/orders/mine`
- `POST /api/orders/checkin`
- `POST /api/payments/create-order`
- `GET /api/dashboard/organizer`
- `GET /api/dashboard/admin`
- `POST /api/ai/generate-description`
- `GET /api/ai/recommendations`
- `POST /api/refunds`

## Known Limitations

- Checkout is simulated unless Razorpay keys are configured.
- Banner images use external URLs instead of file uploads.
- QR scanning is simulated through manual ticket-code entry.
- Map integration is intentionally left as a deployment-safe optional enhancement.

## Team Division

- Ramkrishna: Frontend, UI/UX, responsive pages, dashboard polish, integration.
- Shaif Ali: Backend, database, auth, APIs, QR, payments, AI, deployment setup.
