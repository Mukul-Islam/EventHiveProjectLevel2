# EventHive

A backend event and ticket booking platform built with Node.js, TypeScript, Express, and PostgreSQL.

## Live Deployment

- **Live URL:** https://your-live-deployment-url.onrender.com
- **Interview Video:** https://your-interview-video-link

## Setup Instructions

1. Clone the repository:
   bash
   git clone <repository-url>
   cd <project-folder>
   

2. Install dependencies:
   bash
   npm install
   

3. Create a .env` file using .env.example and fill in your values.

4. Start the server:
   bash
   npm run dev
   

## API Endpoints

### Authentication
- `POST /api/v1/auth/signup` — Register a new user (`attendee` or `organizer`).
- `POST /api/v1/auth/login` — Log in and receive a JWT token.

### Events
- POST /api/v1/events — Create a new event (organizer only).
- GET /api/v1/events — Get all events (supports optional ?search= query).
- GET /api/v1/events/:id — Get a single event by ID with organizer details.
- PATCH /api/v1/events/:id — Update an event (organizer` owner only).
- DELETE /api/v1/events/:id` — Delete an event (`organizer` owner only).

### Bookings
- POST /api/v1/bookings` — Book tickets for an event.
- GET /api/v1/bookings` — Get authenticated user's bookings with event details.
- PATCH /api/v1/bookings/:id/cancel` — Cancel a booking.