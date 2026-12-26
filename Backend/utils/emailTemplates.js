import formatDate from "./formatDate.js";

// Names and titles are typed by users, so they are escaped before entering HTML.
const escapeHtml = (text) =>
    String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

const layout = ({ heading, body, button }) => `
<div style="background:#f1f5f3;padding:24px;font-family:Arial,sans-serif;color:#10201c">
  <div style="max-width:520px;margin:auto;background:#fff;border:1px solid #d3ddd9;border-radius:12px;padding:28px">
    <p style="margin:0 0 20px;font-size:18px;font-weight:bold;color:#0b6b53">Gatherly</p>
    <h2 style="margin:0 0 12px">${heading}</h2>
    ${body}
    ${button ? `<p style="margin:24px 0 0"><a href="${process.env.FRONTEND_URL}${button.path}" style="background:#0b6b53;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">${button.label}</a></p>` : ""}
  </div>
</div>`

const eventSummary = (event) => `
<p style="line-height:1.6"><strong>${escapeHtml(event.title)}</strong><br>
${formatDate(event.date)}<br>
${escapeHtml(event.venue.name)}, ${escapeHtml(event.venue.address)}, ${escapeHtml(event.venue.city)}</p>`

export const welcomeEmail = ({ name, token }) => ({
    subject: "Verify your Gatherly account",
    html: layout({
        heading: `Welcome, ${escapeHtml(name)}`,
        body: "<p>Confirm your email address to finish setting up your account. The link works for 24 hours.</p>",
        button: { path: `/verify-email/${token}`, label: "Verify email" },
    }),
})

export const passwordResetEmail = ({ token }) => ({
    subject: "Reset your Gatherly password",
    html: layout({
        heading: "Reset your password",
        body: "<p>The link works for 10 minutes. If you did not ask for this, you can ignore this email.</p>",
        button: { path: `/reset-password/${token}`, label: "Choose a new password" },
    }),
})

export const ticketConfirmationEmail = ({ order, user, event, ticketType }) => ({
    subject: `Your tickets for ${event.title}`,
    html: layout({
        heading: `You're going, ${escapeHtml(user.name)}!`,
        body: `${eventSummary(event)}
<p style="line-height:1.6">Ticket: ${escapeHtml(ticketType.name)} x ${order.quantity}<br>
Total paid: ${order.totalAmount ? `₹${order.totalAmount.toLocaleString("en-IN")}` : "Free"}
${order.razorpayPaymentId ? `<br>Payment ID: ${escapeHtml(order.razorpayPaymentId)}` : ""}</p>
<p>Your tickets are attached. Show the QR code at the entrance.</p>`,
        button: { path: "/my-tickets", label: "View my tickets" },
    }),
})

export const newRegistrationEmail = ({ order, user, event, ticketType }) => ({
    subject: `New booking for ${event.title}`,
    html: layout({
        heading: "You have a new attendee",
        body: `<p>${escapeHtml(user.name)} booked ${order.quantity} x ${escapeHtml(ticketType.name)} for <strong>${escapeHtml(event.title)}</strong>.</p>`,
        button: { path: "/my-events", label: "Open my events" },
    }),
})

export const eventReminderEmail = ({ event, user, when }) => ({
    subject: `${event.title} starts ${when}`,
    html: layout({
        heading: `See you ${when}, ${escapeHtml(user.name)}`,
        body: `${eventSummary(event)}<p>Keep your QR code ready to get in faster.</p>`,
        button: { path: "/my-tickets", label: "Open my tickets" },
    }),
})

export const eventCancelledEmail = ({ event, user }) => ({
    subject: `Cancelled: ${event.title}`,
    html: layout({
        heading: "This event was cancelled",
        body: `<p>Hi ${escapeHtml(user.name)}, the organizer cancelled the event below. If you paid for your ticket, the organizer will contact you about the refund.</p>${eventSummary(event)}`,
    }),
})
