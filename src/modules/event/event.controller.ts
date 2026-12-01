
import { Request, Response } from "express";
import pool from "../../config/db";
import AppError from "../../utils/appError";

const createEvent = async (req: Request, res: Response) => {
    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = req.body;

    if (
        !title ||
        !description ||
        !category ||
        !date ||
        !location ||
        !Number.isInteger(total_seats) ||
        total_seats <= 0 ||
        typeof price !== "number" ||
        price < 0 ||
        isNaN(Date.parse(date))
    ) {
        throw new AppError("Invalid event data", 400);
    }

    const organizerId = req.user!.id;

    const result = await pool.query(
        `INSERT INTO events
        (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *`,
        [
            title,
            description,
            category,
            date,
            location,
            total_seats,
            price,
            organizerId
        ]
    );

    res.status(201).json({
        success: true,
        message: "Event created successfully",
        data: result.rows[0]
    });
};

const getAllEvents = async (req: Request, res: Response) => {
    const search = req.query.search as string;

    const result = await pool.query(
        `SELECT * FROM events
         WHERE title ILIKE $1 OR description ILIKE $1
         ORDER BY created_at DESC`,
        [`%${search || ""}%`]
    );

    res.status(200).json({
        success: true,
        message: "Events retrieved successfully",
        data: result.rows
    });
};

const getSingleEvent = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid event ID", 400);
    }

    const result = await pool.query(
        `SELECT
            events.*,
            json_build_object(
                'id', users.id,
                'name', users.name,
                'email', users.email
            ) AS organizer
         FROM events
         JOIN users ON events.organizer_id = users.id
         WHERE events.id = $1`,
        [id]
    );

    if (result.rows.length === 0) {
        throw new AppError("Event not found", 404);
    }

    res.status(200).json({
        success: true,
        message: "Event retrieved successfully",
        data: result.rows[0]
    });
};


const updateEvent = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid event ID", 400);
    }

    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    } = req.body;

    const fields = {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        price
    };

    const updateFields = Object.entries(fields).filter(
        ([key, value]) => value !== undefined
    );

    if (updateFields.length === 0) {
        throw new AppError("At least one field is required", 400);
    }

    const eventResult = await pool.query(
        "SELECT * FROM events WHERE id = $1",
        [id]
    );

    if (eventResult.rows.length === 0) {
        throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    if (event.organizer_id !== req.user!.id) {
        throw new AppError("You can only update your own events", 403);
    }

    const soldResult = await pool.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id]
    );

    const soldSeats = Number(soldResult.rows[0].sold);

    if (total_seats !== undefined) {
        if (!Number.isInteger(total_seats) || total_seats <= 0) {
            throw new AppError("Invalid total_seats", 400);
        }

        if (total_seats < soldSeats) {
            throw new AppError("Total seats cannot be less than sold seats", 400);
        }
    }

    if (price !== undefined && (typeof price !== "number" || price < 0)) {
        throw new AppError("Invalid price", 400);
    }

    if (date !== undefined && (typeof date !== "string" || isNaN(Date.parse(date)))) {
        throw new AppError("Invalid date", 400);
    }

    const values: any[] = [];
    const setFields: string[] = [];

    updateFields.forEach(([key, value]) => {
        values.push(value);
        setFields.push(`${key} = $${values.length}`);
    });

    if (total_seats !== undefined) {
        values.push(total_seats - soldSeats);
        setFields.push(`available_seats = $${values.length}`);
    }

    setFields.push("updated_at = CURRENT_TIMESTAMP");

    values.push(id);

    const result = await pool.query(
        `UPDATE events
         SET ${setFields.join(", ")}
         WHERE id = $${values.length}
         RETURNING *`,
        values
    );

    res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: result.rows[0]
    });
};
const deleteEvent = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid event ID", 400);
    }

    const eventResult = await pool.query(
        "SELECT * FROM events WHERE id = $1",
        [id]
    );

    if (eventResult.rows.length === 0) {
        throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];

    if (event.organizer_id !== req.user!.id) {
        throw new AppError("You can only delete your own events", 403);
    }

    const bookingResult = await pool.query(
        `SELECT COUNT(*) AS total
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id]
    );

    if (Number(bookingResult.rows[0].total) > 0) {
        throw new AppError(
            "Cannot delete event with confirmed bookings",
            400
        );
    }

    await pool.query(
        "DELETE FROM events WHERE id = $1",
        [id]
    );

    res.status(200).json({
        success: true,
        message: "Event deleted successfully",
        data: null
    });
};


export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent
};