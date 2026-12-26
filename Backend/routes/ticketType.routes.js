import express from "express";
import {
    createTicketType,
    getTicketTypes,
    updateTicketType,
    deleteTicketType,
} from "../controllers/ticketType.controller.js";
import { isOrganizer, optionalAuth, verifyJWT } from "../middleware/auth.middleware.js";
import { loadOwnEvent } from "../middleware/event.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { ticketTypeSchema } from "../schemas/ticketType.schema.js";

const router = express.Router();

router.post("/events/:eventId/ticket-types", verifyJWT, isOrganizer, loadOwnEvent, validate(ticketTypeSchema), createTicketType);

router.get("/events/:eventId/ticket-types", optionalAuth, getTicketTypes);

router.put("/ticket-types/:id", verifyJWT, isOrganizer, validate(ticketTypeSchema), updateTicketType);

router.delete("/ticket-types/:id", verifyJWT, isOrganizer, deleteTicketType);

export default router
