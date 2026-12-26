import express from "express";

import {
    createEvent,
    getAllEvents,
    getNearbyEvents,
    getMyEvents,
    getEventById,
    updateEvent,
    publishEvent,
    deleteEvent,
} from "../controllers/event.controller.js";
import { isOrganizer, optionalAuth, verifyJWT } from "../middleware/auth.middleware.js";
import { loadOwnEvent } from "../middleware/event.middleware.js";
import upload from "../middleware/upload.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { eventSchema, publishSchema, updateEventSchema } from "../schemas/event.schema.js";

const router = express.Router();

router.get("/", getAllEvents);

router.post("/", verifyJWT, isOrganizer, upload.single("banner"), validate(eventSchema), createEvent);

// Fixed paths must come before "/:id", otherwise Express would read them as an id.
router.get("/nearby", getNearbyEvents);

router.get("/my-events", verifyJWT, isOrganizer, getMyEvents);

router.get("/:id", optionalAuth, getEventById);

router.put("/:id", verifyJWT, isOrganizer, loadOwnEvent, upload.single("banner"), validate(updateEventSchema), updateEvent);

router.patch("/:id/publish", verifyJWT, isOrganizer, loadOwnEvent, validate(publishSchema), publishEvent);

router.delete("/:id", verifyJWT, isOrganizer, loadOwnEvent, deleteEvent);

export default router
