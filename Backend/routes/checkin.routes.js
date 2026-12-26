import express from "express";
import { checkIn, getCheckinStats } from "../controllers/checkin.controller.js";
import { isOrganizer, verifyJWT } from "../middleware/auth.middleware.js";
import { loadOwnEvent } from "../middleware/event.middleware.js";
import validate from "../middleware/validate.middleware.js";
import { checkinSchema } from "../schemas/checkin.schema.js";

const router = express.Router();

router.post("/checkin", verifyJWT, isOrganizer, validate(checkinSchema), checkIn);

router.get("/events/:id/checkin-stats", verifyJWT, isOrganizer, loadOwnEvent, getCheckinStats);

export default router
