import express from "express";
import authRouter from "./modules/auth/auth.route";
import errorMiddleware from "./middleware/error.middleware";
import eventRouter from "./modules/event/event.route";
import bookingRouter from "./modules/booking/booking.route";
const app = express();

app.use(express.json());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);
app.get("/", (req, res) => {
    res.send("EventHive API is running");
});

app.use(errorMiddleware);

export default app;