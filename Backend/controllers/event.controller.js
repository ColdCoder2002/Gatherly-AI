import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import uploadToCloudinary, { deleteFromCloudinary } from "../utils/cloudinary.js";
import Event from "../models/event.model.js";
import TicketType from "../models/ticketType.model.js";
import Ticket from "../models/ticket.model.js";
import { queueEmail } from "../queues/email.queue.js";
import notify from "../utils/notify.js";
import { listEventsQuery, nearbyQuery } from "../schemas/event.schema.js";
import { isOwner } from "../middleware/event.middleware.js";
import { getAllocatedSeats } from "./ticketType.controller.js";

const parseQuery = (schema, query) => {
    const result = schema.safeParse(query)
    if (!result.success) throw new ApiError(400, result.error.issues[0].message)
    return result.data
}

// Search text goes into a regular expression, so special characters are escaped.
const contains = (text) => new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")

// What the public may see: published, not cancelled and not finished yet.
const publicFilter = () => ({
    isPublished: true,
    status: { $ne: "cancelled" },
    endDate: { $gte: new Date() },
})

const createEvent = asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, "Banner image is required")
    if (req.body.date < new Date()) throw new ApiError(400, "Start date must be in the future")

    const { url, publicId } = await uploadToCloudinary(req.file.buffer)

    const event = await Event.create({
        ...req.body,
        banner: url,
        bannerId: publicId,
        organizer: req.user._id,
    })

    res.status(201).json(new ApiResponse(201, event, "Event created successfully"))
})

const getAllEvents = asyncHandler(async (req, res) => {
    const { page, limit, city, category, search } = parseQuery(listEventsQuery, req.query)

    const filter = publicFilter()
    if (city) filter["venue.city"] = contains(city)
    if (category) filter.category = category
    if (search) filter.title = contains(search)

    const [events, total] = await Promise.all([
        Event.find(filter)
            .populate("organizer", "name")
            // _id breaks ties, so no event is repeated or skipped between pages.
            .sort({ date: 1, _id: 1 })
            .skip((page - 1) * limit)
            .limit(limit),
        Event.countDocuments(filter),
    ])

    res.status(200).json(new ApiResponse(200, {
        events,
        total,
        page,
        totalPages: Math.ceil(total / limit),
    }, "Events fetched successfully"))
})

const getNearbyEvents = asyncHandler(async (req, res) => {
    const { lng, lat, radius } = parseQuery(nearbyQuery, req.query)

    // $near uses the 2dsphere index and already returns the closest events first.
    const events = await Event.find({
        ...publicFilter(),
        "venue.location": {
            $near: {
                $geometry: { type: "Point", coordinates: [lng, lat] },
                $maxDistance: radius * 1000,
            },
        },
    })
        .populate("organizer", "name")
        .limit(20)

    res.status(200).json(new ApiResponse(200, events, "Nearby events fetched successfully"))
})

const getMyEvents = asyncHandler(async (req, res) => {
    const events = await Event.find({ organizer: req.user._id }).sort({ createdAt: -1 })
    res.status(200).json(new ApiResponse(200, events, "Your events fetched successfully"))
})

const getEventById = asyncHandler(async (req, res) => {
    const event = await Event.findById(req.params.id)

    // Drafts look like they do not exist to everyone except their owner.
    if (!event || (!event.isPublished && !isOwner(event, req.user))) {
        throw new ApiError(404, "Event not found")
    }
    await event.populate("organizer", "name")

    res.status(200).json(new ApiResponse(200, event, "Event fetched successfully"))
})

const updateEvent = asyncHandler(async (req, res) => {
    const { event } = req
    const oldBannerId = event.bannerId

    const allocated = await getAllocatedSeats(event._id)
    if (req.body.capacity < allocated) {
        throw new ApiError(400, `Your ticket types already use ${allocated} seats`)
    }

    event.set(req.body)
    if (event.isModified("date")) {
        // Attendees should be reminded again about the new date.
        event.set({ dayReminderSentAt: undefined, hourReminderSentAt: undefined })
    }
    if (event.isModified("date") || event.isModified("endDate")) {
        if (event.status !== "cancelled") event.status = "upcoming"
    }

    if (req.file) {
        const { url, publicId } = await uploadToCloudinary(req.file.buffer)
        event.banner = url
        event.bannerId = publicId
    }

    await event.save()
    if (req.file) await deleteFromCloudinary(oldBannerId)

    res.status(200).json(new ApiResponse(200, event, "Event updated successfully"))
})

const publishEvent = asyncHandler(async (req, res) => {
    const { event } = req

    if (req.body.isPublished && event.endDate < new Date()) {
        throw new ApiError(400, "This event has already ended")
    }

    event.isPublished = req.body.isPublished
    await event.save()

    res.status(200).json(new ApiResponse(200, event, event.isPublished ? "Event published" : "Event unpublished"))
})

// Tickets stay in the database as a record; sales stop and check-in is refused.
const cancelEvent = asyncHandler(async (req, res) => {
    const { event } = req
    if (event.status === "cancelled") throw new ApiError(400, "This event is already cancelled")

    event.status = "cancelled"
    await event.save()

    const attendeeIds = await Ticket.distinct("user", { event: event._id })
    await Promise.all([
        notify(attendeeIds, {
            title: "Event cancelled",
            message: `${event.title} will not take place`,
            type: "event",
            link: "/my-tickets",
        }),
        ...attendeeIds.map((userId) => queueEmail("event-cancelled", { userId, eventId: event._id })),
    ])

    res.status(200).json(new ApiResponse(200, event, "Event cancelled"))
})

const deleteEvent = asyncHandler(async (req, res) => {
    // Attendees keep a valid record of what they bought, so an event with sales
    // can only be cancelled.
    if (await TicketType.exists({ event: req.event._id, sold: { $gt: 0 } })) {
        throw new ApiError(400, "Tickets have been sold. Cancel the event instead of deleting it")
    }

    await TicketType.deleteMany({ event: req.event._id })
    await req.event.deleteOne()
    await deleteFromCloudinary(req.event.bannerId)

    res.status(200).json(new ApiResponse(200, {}, "Event deleted successfully"))
})

export {
    createEvent,
    getAllEvents,
    getNearbyEvents,
    getMyEvents,
    getEventById,
    updateEvent,
    publishEvent,
    cancelEvent,
    deleteEvent,
}
