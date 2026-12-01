import { Router } from "express";
import authMiddleware from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const router = Router();

router.post(
    "/",
    authMiddleware,
    bookingController.createBooking
);

router.get(
    "/",
    authMiddleware,
    bookingController.getMyBookings
);

router.patch(
    "/:id/cancel",
    authMiddleware,
    bookingController.cancelBooking
);

export default router;