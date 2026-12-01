# EventHive - Event & Ticket Booking Platform

EventHive is a backend API for managing events and ticket bookings.

## Technologies Used

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- JWT Authentication
- bcrypt
- Zod

## Installation

1. Clone the repository.
2. Install dependencies:

   npm install

3. Create a .env file using .env.example.
4. Configure your database credentials and JWT secret.
5. Run the development server:

   npm run dev

## Environment Variables

- PORT
- DATABASE_URL
- JWT_SECRET
- JWT_EXPIRES_IN

## API Base URL

/api/v1

## API Endpoints

### Authentication
- POST /api/v1/auth/signup
- POST /api/v1/auth/login

### Events
- POST /api/v1/events
- GET /api/v1/events
- GET /api/v1/events/:id
- PATCH /api/v1/events/:id
- DELETE /api/v1/events/:id

### Bookings
- POST /api/v1/bookings
- GET /api/v1/bookings
- PATCH /api/v1/bookings/:id/cancel

## Author

Mehedi Hasan
