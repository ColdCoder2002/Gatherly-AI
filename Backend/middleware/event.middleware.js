import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/AsyncHandler.js";
import Event from "../models/event.model.js";

const isOwner = (event, user) =>
    Boolean(user) && (user.role === "admin" || event.organizer.equals(user._id))

// Loads the event from the URL and makes sure the current user owns it.
// Works for both /:id and /:eventId routes.
const loadOwnEvent = asyncHandler(async (req, res, next) => {
    const event = await Event.findById(req.params.eventId ?? req.params.id).select("+bannerId +aiSummary")
    if (!event) throw new ApiError(404, "Event not found")
    if (!isOwner(event, req.user)) throw new ApiError(403, "This event belongs to another organizer")

    req.event = event
    next()
})

export { isOwner, loadOwnEvent }
