import cron from "node-cron";
import Event from "../models/event.model.js";
import { releaseExpiredOrders } from "../utils/orderService.js";

// Moves events along: upcoming -> ongoing -> completed. Cancelled events never change.
export const updateEventStatuses = async () => {
    const now = new Date()

    const completed = await Event.updateMany(
        { status: { $in: ["upcoming", "ongoing"] }, endDate: { $lt: now } },
        { status: "completed" }
    )
    const ongoing = await Event.updateMany(
        { status: "upcoming", date: { $lte: now }, endDate: { $gte: now } },
        { status: "ongoing" }
    )
    return { completed: completed.modifiedCount, ongoing: ongoing.modifiedCount }
}

const run = (name, task) => async () => {
    try {
        await task()
    } catch (error) {
        console.error(`${name} failed: ${error.message}`)
    }
}

export const startStatusCrons = () => {
    cron.schedule("*/10 * * * *", run("Event status update", updateEventStatuses))
    // Returns the seats of abandoned checkouts.
    cron.schedule("*/5 * * * *", run("Expired order cleanup", releaseExpiredOrders))
}
