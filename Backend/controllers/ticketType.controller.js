import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import Event from "../models/event.model.js";
import TicketType from "../models/ticketType.model.js";
import { isOwner } from "../middleware/event.middleware.js";

// Total seats promised by all ticket types of an event, optionally skipping one.
export const getAllocatedSeats = async (eventId, exceptId) => {
    const types = await TicketType.find({ event: eventId, _id: { $ne: exceptId } }).select("capacity")
    return types.reduce((total, type) => total + type.capacity, 0)
}

const assertFits = async (event, capacity, exceptId) => {
    const free = event.capacity - (await getAllocatedSeats(event._id, exceptId))
    if (capacity > free) {
        throw new ApiError(400, `Only ${free} of the event's ${event.capacity} seats are left to assign`)
    }
}

const loadOwnTicketType = async (req) => {
    const ticketType = await TicketType.findById(req.params.id)
    if (!ticketType) throw new ApiError(404, "Ticket type not found")

    const event = await Event.findById(ticketType.event)
    if (!event || !isOwner(event, req.user)) throw new ApiError(403, "This event belongs to another organizer")

    return { ticketType, event }
}

const createTicketType = asyncHandler(async (req, res) => {
    await assertFits(req.event, req.body.capacity)

    const ticketType = await TicketType.create({ ...req.body, event: req.event._id })

    res.status(201).json(new ApiResponse(201, ticketType, "Ticket type created"))
})

const getTicketTypes = asyncHandler(async (req, res) => {
    const event = await Event.findById(req.params.eventId)
    if (!event || (!event.isPublished && !isOwner(event, req.user))) {
        throw new ApiError(404, "Event not found")
    }

    const ticketTypes = await TicketType.find({ event: event._id }).sort({ price: 1, _id: 1 })

    res.status(200).json(new ApiResponse(200, ticketTypes, "Ticket types fetched"))
})

const updateTicketType = asyncHandler(async (req, res) => {
    const { ticketType, event } = await loadOwnTicketType(req)
    const { capacity } = req.body

    await assertFits(event, capacity, ticketType._id)

    // The sold check is part of the query, so a sale that happens at the same
    // moment cannot slip through and leave more tickets sold than seats.
    const updated = await TicketType.findOneAndUpdate(
        { _id: ticketType._id, sold: { $lte: capacity } },
        { $set: req.body },
        { returnDocument: "after", runValidators: true }
    )
    if (!updated) throw new ApiError(400, "Capacity cannot be lower than the tickets already sold")

    res.status(200).json(new ApiResponse(200, updated, "Ticket type updated"))
})

const deleteTicketType = asyncHandler(async (req, res) => {
    const { ticketType } = await loadOwnTicketType(req)

    const deleted = await TicketType.findOneAndDelete({ _id: ticketType._id, sold: 0 })
    if (!deleted) throw new ApiError(400, "Tickets of this type have already been sold")

    res.status(200).json(new ApiResponse(200, {}, "Ticket type deleted"))
})

export { createTicketType, getTicketTypes, updateTicketType, deleteTicketType }
