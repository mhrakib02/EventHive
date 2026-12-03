# EventHive – Event & Ticket Booking Platform

## Project Overview

EventHive is a backend API for managing community events and ticket bookings. It provides JWT authentication, role-based authorization, event management, ticket booking, seat management, and booking cancellation.

## Live Deployment URL

https://eventhive-u5s5.onrender.com

## GitHub Repository

https://github.com/mhrakib02/EventHive

## Technologies Used

- Node.js
- TypeScript
- Express.js 5
- PostgreSQL
- pg (Pool)
- JWT (jsonwebtoken)
- bcrypt
- Zod

## Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/mhrakib02/EventHive.git
cd EventHive
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Create a `.env` file using `.env.example`.

```env
PORT=3000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

### 4. Run Development Server

```bash
npm run dev
```

### 5. Build and Start

```bash
npm run build
npm start
```

## User Roles

**Attendee**
- Register and login.
- Browse and search events.
- Book tickets.
- View own booking history.
- Cancel own bookings.

**Organizer**
- All attendee permissions except booking own events.
- Create, update and delete own events.

## API Documentation

**Production Base URL**

```text
https://eventhive-u5s5.onrender.com/api/v1
```

**Local Base URL**

```text
http://localhost:3000/api/v1
```

### Authentication

Protected endpoints require the following header:

```text
Authorization: Bearer <JWT_TOKEN>
```

The API must also accept:

```text
Authorization: <JWT_TOKEN>
```

JWT Payload:

```json
{
  "id": 1,
  "role": "organizer"
}
```

---

## 1. Authentication Module

### 1.1 User Registration

- **Method:** POST
- **Endpoint:** `/auth/signup`
- **Access:** Public

**Request Body**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

Role is optional and defaults to `attendee`. Accepted roles: `attendee`, `organizer`.

**Success Response: 201**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Error Status:** 400, 409

### 1.2 User Login

- **Method:** POST
- **Endpoint:** `/auth/login`
- **Access:** Public

**Request Body**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Success Response: 200**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Error Status:** 400, 401

---

## 2. Events Module

### 2.1 Create Event

- **Method:** POST
- **Endpoint:** `/events`
- **Access:** Organizer only
- **Header:** Authorization required

**Request Body**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

`organizer_id` comes from the authenticated user's JWT. `available_seats` is initialized equal to `total_seats`.

**Success Response: 201**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error Status:** 400, 401, 403

### 2.2 Get All Events

- **Method:** GET
- **Endpoint:** `/events`
- **Access:** Public

**Optional Search Query**

```text
GET /events?search=TypeScript
```

Search is case-insensitive and matches title or description using ILIKE. Events are ordered by `created_at` descending.

**Success Response: 200**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

Empty results return `data: []`.

### 2.3 Get Single Event

- **Method:** GET
- **Endpoint:** `/events/:id`
- **Access:** Public

**Success Response: 200**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error Status:** 400, 404

### 2.4 Update Event

- **Method:** PATCH
- **Endpoint:** `/events/:id`
- **Access:** Organizer who created the event
- **Header:** Authorization required

**Updatable Fields**

`title`, `description`, `category`, `date`, `location`, `total_seats`, `price`.

At least one field is required.

**Request Body**

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Business Rules**

- Only provided fields are updated.
- When `total_seats` changes, `available_seats = new_total_seats - confirmed tickets sold`.
- If the new total is lower than tickets already sold, return 400.
- Changing price affects future bookings only.

**Success Response: 200**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Error Status:** 400, 401, 403, 404

### 2.5 Delete Event

- **Method:** DELETE
- **Endpoint:** `/events/:id`
- **Access:** Organizer who created the event
- **Header:** Authorization required

**Business Rules**

- Events with confirmed bookings cannot be deleted.
- Return 400 if confirmed bookings exist.
- Cancelled bookings are removed with the event using cascade delete.

**Success Response: 200**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Error Status:** 400, 401, 403, 404

---

## 3. Bookings Module

### 3.1 Book Event Tickets

- **Method:** POST
- **Endpoint:** `/bookings`
- **Access:** Attendee or Organizer
- **Header:** Authorization required

**Request Body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Business Rules**

- Event must exist.
- Organizers cannot book their own events.
- Booking is rejected if the event has already passed.
- Available seats must be sufficient.
- `total_price = tickets_booked * event.price`.
- Available seats are decremented after booking.

**Success Response: 201**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Error Status:** 400, 401, 403, 404

### 3.2 Get User Bookings

- **Method:** GET
- **Endpoint:** `/bookings`
- **Access:** Any authenticated user
- **Header:** Authorization required

Returns only the authenticated user's bookings, newest first.

**Success Response: 200**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

Empty results return `data: []`.

**Error Status:** 401

### 3.3 Cancel Booking

- **Method:** PATCH
- **Endpoint:** `/bookings/:id/cancel`
- **Access:** Authenticated user who owns the booking
- **Header:** Authorization required

**Business Rules**

- Booking must exist.
- Only the booking owner can cancel it.
- Already cancelled bookings return 409.
- Bookings cannot be cancelled after the event has passed.
- Available seats are restored after cancellation.

**Success Response: 200**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Error Status:** 400, 401, 403, 404, 409

---

## Standard Response Structure

**Success Response**

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error Response**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

## HTTP Status Codes

| Status | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Validation or business rule failure |
| 401 | Missing, expired or invalid JWT |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Duplicate email or conflicting state |
| 500 | Internal server error |

## Database Tables

- `users`
- `events`
- `bookings`

PostgreSQL is used with the native `pg.Pool` driver, parameterized SQL queries, foreign keys and database constraints.

## Technical Interview Video

[Watch EventHive Technical Interview Video](https://drive.google.com/file/d/1RjSh8zKfD5MwWPFYEPaoTn40HkcewKun/view?usp=sharing)

## Author

Mehedi Hasan