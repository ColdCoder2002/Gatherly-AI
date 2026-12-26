import crypto from "crypto";
import express from "express";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import { sendDayBeforeReminders, sendHourBeforeReminders } from "../crons/eventReminder.cron.js";
import { updateEventStatuses } from "../crons/eventStatus.cron.js";
import { releaseExpiredOrders } from "../utils/orderService.js";

const router = express.Router();

// Serverless hosts have no process that stays alive, so their scheduler calls these
// URLs instead of node-cron. CRON_SECRET keeps everyone else out.
const verifyCronSecret = (req, res, next) => {
    const digest = (text) => crypto.createHash("sha256").update(text).digest()
    const secret = process.env.CRON_SECRET

    const isAllowed = secret && crypto.timingSafeEqual(
        digest(req.headers.authorization ?? ""),
        digest(`Bearer ${secret}`)
    )
    next(isAllowed ? undefined : new ApiError(401, "Unauthorized"))
}

const reply = (task) => asyncHandler(async (req, res) => {
    res.status(200).json(new ApiResponse(200, await task(), "Job finished"))
})

router.get("/reminders", verifyCronSecret, reply(async () => ({
    dayBefore: await sendDayBeforeReminders(),
    hourBefore: await sendHourBeforeReminders(),
})));

router.get("/maintenance", verifyCronSecret, reply(async () => ({
    statuses: await updateEventStatuses(),
    releasedOrders: await releaseExpiredOrders(),
})));

export default router
