import express from "express";
import rateLimit from "express-rate-limit";
import {
    getOrganizerAnalytics,
    getEventAnalytics,
    generateDescription,
    generateEventSummary,
} from "../controllers/analytics.controller.js";
import { isOrganizer, verifyJWT } from "../middleware/auth.middleware.js";
import { loadOwnEvent } from "../middleware/event.middleware.js";
import { requirePro } from "../middleware/planCheck.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { generateDescriptionSchema } from "../schemas/ai.schema.js";

const router = express.Router();

// Every AI call costs money, so the limit is per user instead of per IP address.
const aiLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    keyGenerator: (req) => String(req.user._id),
    message: { success: false, message: "You reached the hourly AI limit. Please try again later" },
})

router.get("/analytics/organizer", verifyJWT, isOrganizer, getOrganizerAnalytics);

router.get("/analytics/events/:eventId", verifyJWT, isOrganizer, loadOwnEvent, getEventAnalytics);

router.post("/ai/generate-description", verifyJWT, isOrganizer, requirePro, aiLimiter, validate(generateDescriptionSchema), generateDescription);

router.post("/ai/event-summary/:eventId", verifyJWT, isOrganizer, requirePro, aiLimiter, loadOwnEvent, generateEventSummary);

export default router
