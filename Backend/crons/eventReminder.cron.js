import cron from "node-cron";
import Event from "../models/event.model.js";
import Ticket from "../models/ticket.model.js";
import { queueEmail } from "../queues/email.queue.js";

const HOUR = 60 * 60 * 1000
export const TIMEZONE = "Asia/Kolkata"

const dayInIndia = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE }).format(date)

const remindAttendees = async ({ withinHours, sentField, job, describe }) => {
    const now = new Date()
    const events = await Event.find({
        isPublished: true,
        status: { $ne: "cancelled" },
        date: { $gt: now, $lte: new Date(now.getTime() + withinHours * HOUR) },
        [sentField]: { $exists: false },
    }).select("date")

    let emails = 0
    for (const event of events) {
        // Mark the event first: if two servers run this job at the same time, only
        // the one that sets the field sends the emails.
        const claimed = await Event.updateOne(
            { _id: event._id, [sentField]: { $exists: false } },
            { [sentField]: now }
        )
        if (claimed.modifiedCount === 0) continue

        // distinct: someone with three tickets still gets one email.
        const userIds = await Ticket.distinct("user", { event: event._id })
        await Promise.all(userIds.map((userId) =>
            queueEmail(job, { userId, eventId: event._id, when: describe(event.date, now) })
        ))
        emails += userIds.length
    }
    return emails
}

// Runs at 9 AM. Looking 39 hours ahead covers everything until the end of tomorrow.
export const sendDayBeforeReminders = () =>
    remindAttendees({
        withinHours: 39,
        sentField: "dayReminderSentAt",
        job: "event-reminder-24hr",
        describe: (date, now) => (dayInIndia(date) === dayInIndia(now) ? "today" : "tomorrow"),
    })

export const sendHourBeforeReminders = () =>
    remindAttendees({
        withinHours: 1,
        sentField: "hourReminderSentAt",
        job: "event-reminder-1hr",
        describe: () => "within the hour",
    })

const run = (name, task) => async () => {
    try {
        console.log(`${name}: ${await task()} emails`)
    } catch (error) {
        console.error(`${name} failed: ${error.message}`)
    }
}

// Cron fields: minute, hour, day of month, month, day of week.
export const startReminderCrons = () => {
    cron.schedule("0 9 * * *", run("Day-before reminders", sendDayBeforeReminders), { timezone: TIMEZONE })
    cron.schedule("0 * * * *", run("Hour-before reminders", sendHourBeforeReminders), { timezone: TIMEZONE })
}
