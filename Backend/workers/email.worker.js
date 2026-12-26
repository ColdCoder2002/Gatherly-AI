import { emailQueue } from "../config/bull.js";
import sendEmail from "../utils/sendEmail.js";
import generateTicketPDF from "../utils/generateTicketPDF.js";
import * as templates from "../utils/emailTemplates.js";
import Event from "../models/event.model.js";
import Order from "../models/order.model.js";
import Ticket from "../models/ticket.model.js";
import User from "../models/user.model.js";

// Jobs carry ids instead of whole documents: they stay small and the worker always
// reads the latest data.
const loadOrder = async (orderId) => {
    const order = await Order.findById(orderId).populate("user event ticketType")
    return { order, user: order.user, event: order.event, ticketType: order.ticketType }
}

const sendToAttendee = async ({ userId, eventId }, createTemplate) => {
    const [user, event] = await Promise.all([User.findById(userId), Event.findById(eventId)])
    if (user && event) await sendEmail({ to: user.email, ...createTemplate({ user, event }) })
}

const jobs = {
    "welcome-email": ({ to, name, token }) => sendEmail({ to, ...templates.welcomeEmail({ name, token }) }),

    "password-reset": ({ to, token }) => sendEmail({ to, ...templates.passwordResetEmail({ token }) }),

    "ticket-confirmation": async ({ orderId }) => {
        const details = await loadOrder(orderId)
        const tickets = await Ticket.find({ order: orderId }).populate("user event ticketType")

        const attachments = await Promise.all(tickets.map(async (ticket, index) => ({
            filename: `ticket-${index + 1}.pdf`,
            content: await generateTicketPDF(ticket),
        })))

        await sendEmail({ to: details.user.email, ...templates.ticketConfirmationEmail(details), attachments })
    },

    "organizer-new-registration": async ({ orderId }) => {
        const details = await loadOrder(orderId)
        const organizer = await User.findById(details.event.organizer)
        if (organizer) await sendEmail({ to: organizer.email, ...templates.newRegistrationEmail(details) })
    },

    "event-reminder-24hr": (data) =>
        sendToAttendee(data, (details) => templates.eventReminderEmail({ ...details, when: "tomorrow" })),

    "event-reminder-1hr": (data) =>
        sendToAttendee(data, (details) => templates.eventReminderEmail({ ...details, when: "in about an hour" })),

    "event-cancelled": (data) => sendToAttendee(data, templates.eventCancelledEmail),
}

export const processEmailJob = (name, data) => {
    if (!jobs[name]) throw new Error(`Unknown email job: ${name}`)
    return jobs[name](data)
}

export const startEmailWorker = () => {
    if (!emailQueue) return

    // "*" handles every job name; five emails are sent in parallel.
    emailQueue.process("*", 5, (job) => processEmailJob(job.name, job.data))
    emailQueue.on("failed", (job, error) =>
        console.error(`Email job "${job.name}" failed (attempt ${job.attemptsMade}): ${error.message}`)
    )
    console.log("Email worker is running")
}
