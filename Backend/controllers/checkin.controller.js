import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import { emitToRoom } from "../config/socket.js";
import { rooms } from "../socket/events.socket.js";
import { isOwner } from "../middleware/event.middleware.js";
import Ticket from "../models/ticket.model.js";

const countCheckins = async (eventId) => {
    const [checkedIn, total] = await Promise.all([
        Ticket.countDocuments({ event: eventId, isUsed: true }),
        Ticket.countDocuments({ event: eventId }),
    ])
    return { checkedIn, total }
}

const checkIn = asyncHandler(async (req, res) => {
    const { qrData, eventId } = req.body

    const ticket = await Ticket.findOne({ qrData })
        .select("-qrCode")
        .populate("user", "name")
        .populate("ticketType", "name")
        .populate("event", "title organizer status")

    // Another organizer's ticket gets the same answer as a made-up code.
    if (!ticket || !isOwner(ticket.event, req.user)) throw new ApiError(404, "Ticket not found")
    if (!ticket.event._id.equals(eventId)) {
        throw new ApiError(400, `This ticket is for another event: ${ticket.event.title}`)
    }
    if (ticket.event.status === "cancelled") throw new ApiError(400, "This event was cancelled")

    // The isUsed check is part of the update. When two gates scan the same code at
    // the same moment, only one of them can succeed.
    const updated = await Ticket.findOneAndUpdate(
        { _id: ticket._id, isUsed: false },
        { isUsed: true, usedAt: new Date() },
        { returnDocument: "after" }
    )

    const attendee = { name: ticket.user?.name ?? "Deleted user", ticketType: ticket.ticketType?.name }

    if (!updated) {
        const { usedAt } = await Ticket.findById(ticket._id).select("usedAt")
        return res.status(409).json({
            ...new ApiResponse(409, { ...attendee, usedAt }, "Already checked in"),
        })
    }

    emitToRoom(rooms.checkin(eventId), "checkin-updated", await countCheckins(eventId))

    res.status(200).json(new ApiResponse(200, { ...attendee, usedAt: updated.usedAt }, "Valid ticket"))
})

const getCheckinStats = asyncHandler(async (req, res) => {
    const eventId = req.event._id

    const [counts, recent] = await Promise.all([
        countCheckins(eventId),
        Ticket.find({ event: eventId, isUsed: true })
            .sort({ usedAt: -1 })
            .limit(8)
            .select("usedAt")
            .populate("user", "name")
            .populate("ticketType", "name"),
    ])

    res.status(200).json(new ApiResponse(200, { ...counts, recent }, "Check-in stats fetched"))
})

export { checkIn, getCheckinStats }
