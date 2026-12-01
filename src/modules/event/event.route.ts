import { Router } from "express";
import authMiddleware, { authorizeRole } from "../../middleware/auth.middleware";
import { eventController } from "./event.controller";

const router = Router();

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);

router.post(
    "/",
    authMiddleware,
    authorizeRole("organizer"),
    eventController.createEvent
);

router.patch(
    "/:id",
    authMiddleware,
    authorizeRole("organizer"),
    eventController.updateEvent
);
router.delete(
    "/:id",
    authMiddleware,
    authorizeRole("organizer"),
    eventController.deleteEvent
);

export default router;