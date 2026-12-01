
import { Request, Response } from "express";
import pool from "../../config/db";
import AppError from "../../utils/appError";

const createBooking = async (req: Request, res: Response) => {
    const { event_id, tickets_booked } = req.body;

    if (
        !Number.isInteger(event_id) ||
        event_id <= 0 ||
        !Number.isInteger(tickets_booked) ||
        tickets_booked <= 0
    ) {
        throw new AppError("Invalid booking data", 400);
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const eventResult = await client.query(
            "SELECT * FROM events WHERE id = $1 FOR UPDATE",
            [event_id]
        );

        if (eventResult.rows.length === 0) {
            throw new AppError("Event not found", 404);
        }

        const event = eventResult.rows[0];

        if (event.organizer_id === req.user!.id) {
            throw new AppError("You cannot book your own event", 403);
        }

        if (new Date(event.date) < new Date()) {
            throw new AppError("Cannot book a past event", 400);
        }

        if (event.available_seats < tickets_booked) {
            throw new AppError("Not enough available seats", 400);
        }

        const totalPrice = Number(event.price) * tickets_booked;

        const bookingResult = await client.query(
            `INSERT INTO bookings
            (event_id, attendee_id, tickets_booked, total_price, status)
            VALUES ($1, $2, $3, $4, 'confirmed')
            RETURNING *`,
            [
                event_id,
                req.user!.id,
                tickets_booked,
                totalPrice
            ]
        );

        await client.query(
            `UPDATE events
             SET available_seats = available_seats - $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [tickets_booked, event_id]
        );

        await client.query("COMMIT");

        res.status(201).json({
            success: true,
            message: "Booking created successfully",
            data: bookingResult.rows[0]
        });
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};
const getMyBookings = async (req: Request, res: Response) => {
    const result = await pool.query(
        `SELECT
            bookings.*,
            json_build_object(
                'id', events.id,
                'title', events.title,
                'date', events.date,
                'location', events.location
            ) AS event
         FROM bookings
         JOIN events ON bookings.event_id = events.id
         WHERE bookings.attendee_id = $1
         ORDER BY bookings.created_at DESC`,
        [req.user!.id]
    );

    res.status(200).json({
        success: true,
        message: "Bookings retrieved successfully",
        data: result.rows
    });
};
const cancelBooking = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid booking ID", 400);
    }

    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const bookingResult = await client.query(
            "SELECT * FROM bookings WHERE id = $1 FOR UPDATE",
            [id]
        );

        if (bookingResult.rows.length === 0) {
            throw new AppError("Booking not found", 404);
        }

        const booking = bookingResult.rows[0];

        if (booking.attendee_id !== req.user!.id) {
            throw new AppError("You can only cancel your own booking", 403);
        }

        if (booking.status === "cancelled") {
            throw new AppError("Booking already cancelled", 409);
        }

        const eventResult = await client.query(
            "SELECT * FROM events WHERE id = $1 FOR UPDATE",
            [booking.event_id]
        );

        const event = eventResult.rows[0];

        if (new Date(event.date) < new Date()) {
            throw new AppError("Cannot cancel booking for a past event", 400);
        }

        await client.query(
            `UPDATE bookings
             SET status = 'cancelled',
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $1`,
            [id]
        );

        await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [booking.tickets_booked, booking.event_id]
        );

        await client.query("COMMIT");

        res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: null
        });
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};


export const bookingController = {
    createBooking,
    getMyBookings,
    cancelBooking
};
