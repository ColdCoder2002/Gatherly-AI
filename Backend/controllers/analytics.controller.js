import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import { getDailySales, getSalesByEvent, getSalesByType, getTotals } from "../utils/analytics.js";
import { streamText, toApiError } from "../config/anthropic.js";
import formatDate from "../utils/formatDate.js";
import Event from "../models/event.model.js";

const getOrganizerAnalytics = asyncHandler(async (req, res) => {
    const events = await Event.find({ organizer: req.user._id }).select("title date capacity")
    const ids = events.map((event) => event._id)

    const [totals, daily, salesByEvent] = await Promise.all([
        getTotals(ids),
        getDailySales(ids),
        getSalesByEvent(events),
    ])

    res.status(200).json(new ApiResponse(200, {
        totals: { ...totals, events: events.length },
        daily,
        events: salesByEvent,
    }, "Organizer analytics fetched"))
})

const getEventAnalytics = asyncHandler(async (req, res) => {
    const { event } = req

    const [totals, daily, ticketTypes] = await Promise.all([
        getTotals([event._id]),
        getDailySales([event._id]),
        getSalesByType(event._id),
    ])

    res.status(200).json(new ApiResponse(200, {
        event: {
            _id: event._id,
            title: event.title,
            date: event.date,
            capacity: event.capacity,
            hasEnded: event.endDate < new Date(),
            aiSummary: event.aiSummary,
        },
        totals,
        daily,
        ticketTypes,
    }, "Event analytics fetched"))
})

const DESCRIPTION_RULES = `You write event descriptions for Gatherly, an event platform in India.
Write 90 to 140 words in two or three short paragraphs of plain text, without markdown, headings or emojis.
Start with what makes the event worth attending. Address the reader as "you".
Use only the facts you are given. Never invent speakers, prices, food, timings or guests.
Reply with the description only.`

// Streams plain text, so the organizer sees the words appear while they are written.
const generateDescription = asyncHandler(async (req, res) => {
    const { title, category, venue, notes } = req.body

    const stream = streamText({
        system: DESCRIPTION_RULES,
        prompt: `Title: ${title}\nCategory: ${category}\nVenue: ${venue || "not decided yet"}\nOrganizer's notes: ${notes || "none"}`,
    })
    // Stop paying for text nobody will read when the browser goes away.
    res.on("close", () => stream.abort())

    try {
        for await (const event of stream) {
            if (event.type !== "content_block_delta" || event.delta.type !== "text_delta") continue

            // Headers are sent with the first word. Until then a failure can still be
            // reported with a proper status code.
            if (!res.headersSent) {
                res.status(200).set({ "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" })
            }
            res.write(event.delta.text)
        }
        if (!res.headersSent) throw new ApiError(422, "The AI could not write this one. Try a different title or notes")
        res.end()
    } catch (error) {
        if (res.destroyed) return
        // Cutting the connection tells the browser that the text is incomplete.
        if (res.headersSent) return res.destroy()
        throw toApiError(error)
    }
})

const SUMMARY_RULES = `You help event organizers learn from their finished events.
You receive the final numbers of one event. Reply in plain text without markdown, using at most 130 words:
first two sentences on how the event went, then three short suggestions for the next one, each on its own line starting with "- ".
Base everything on the numbers. Do not guess reasons that the data cannot show, and say so when the numbers are too small to draw a conclusion.`

const generateEventSummary = asyncHandler(async (req, res) => {
    const { event } = req
    if (event.endDate > new Date()) throw new ApiError(400, "The summary is available after the event ends")

    // The numbers no longer change after the event, so one summary is enough.
    if (!event.aiSummary) {
        const [totals, ticketTypes] = await Promise.all([getTotals([event._id]), getSalesByType(event._id)])

        const facts = {
            title: event.title,
            category: event.category,
            city: event.venue.city,
            date: formatDate(event.date),
            capacity: event.capacity,
            ...totals,
            ticketTypes: ticketTypes.map(({ name, price, capacity, sold, checkedIn }) => ({ name, price, capacity, sold, checkedIn })),
        }

        try {
            const text = await streamText({ system: SUMMARY_RULES, prompt: JSON.stringify(facts) }).finalText()
            await Event.updateOne({ _id: event._id }, { aiSummary: text })
            event.aiSummary = text
        } catch (error) {
            throw toApiError(error)
        }
    }

    res.status(200).json(new ApiResponse(200, { summary: event.aiSummary }, "Summary ready"))
})

export { getOrganizerAnalytics, getEventAnalytics, generateDescription, generateEventSummary }
