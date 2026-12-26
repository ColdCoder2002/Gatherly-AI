import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/AsyncHandler.js";
import Event from "../models/event.model.js";
import { getPlan } from "../utils/plans.js";

// Status 402 (Payment Required) lets the frontend show an upgrade link.
const requirePro = asyncHandler(async (req, res, next) => {
    if (!(await getPlan(req.user)).hasAI) throw new ApiError(402, "AI features are part of the Pro plan")
    next()
})

const checkEventLimit = asyncHandler(async (req, res, next) => {
    const { eventsPerMonth } = await getPlan(req.user)

    if (eventsPerMonth !== null) {
        const now = new Date()
        const created = await Event.countDocuments({
            organizer: req.user._id,
            createdAt: { $gte: new Date(now.getFullYear(), now.getMonth(), 1) },
        })
        if (created >= eventsPerMonth) {
            throw new ApiError(402, `The Free plan includes ${eventsPerMonth} events per month`)
        }
    }
    next()
})

// Runs after validation, when the capacity is a real number.
const checkCapacityLimit = asyncHandler(async (req, res, next) => {
    const { attendeesPerEvent } = await getPlan(req.user)

    // An event created on Pro keeps its size after a downgrade; it just cannot grow.
    const allowed = Math.max(attendeesPerEvent ?? Infinity, req.event?.capacity ?? 0)
    if (req.body.capacity > allowed) {
        throw new ApiError(402, `The Free plan allows up to ${attendeesPerEvent} attendees per event`)
    }
    next()
})

export { requirePro, checkEventLimit, checkCapacityLimit }
