import mongoose from "mongoose";
import ApiError from "./ApiError.js";
import generateQR from "./generateQR.js";
import Order from "../models/order.model.js";
import Ticket from "../models/ticket.model.js";
import TicketType from "../models/ticketType.model.js";
import { getRazorpay } from "../config/razorpay.js";
import { queueEmail } from "../queues/email.queue.js";

// How long an unpaid checkout may keep its seats.
export const HOLD_MINUTES = 15

// Checking the capacity and taking the seats happen in one atomic operation. With
// a separate read and write, two buyers could both see the last seat as free.
const takeSeats = (ticketTypeId, quantity, session) =>
    TicketType.findOneAndUpdate(
        { _id: ticketTypeId, $expr: { $lte: [{ $add: ["$sold", quantity] }, "$capacity"] } },
        { $inc: { sold: quantity } },
        { session }
    )

// Creates a pending order and holds its seats. Either both happen or neither does.
export const createPendingOrder = (details) =>
    mongoose.connection.transaction(async (session) => {
        if (!(await takeSeats(details.ticketType, details.quantity, session))) {
            throw new ApiError(409, "Not enough tickets left")
        }
        const [order] = await Order.create(
            [{ ...details, expiresAt: new Date(Date.now() + HOLD_MINUTES * 60 * 1000) }],
            { session }
        )
        return order
    })

// Ends a pending order and gives its seats back. The status check in the query
// makes this safe to call twice: seats are only ever returned once.
export const releaseOrder = (orderId) =>
    mongoose.connection.transaction(async (session) => {
        const order = await Order.findOneAndUpdate(
            { _id: orderId, status: "pending" },
            { status: "failed" },
            { session }
        )
        if (order) {
            await TicketType.updateOne({ _id: order.ticketType }, { $inc: { sold: -order.quantity } }, { session })
        }
        return order
    })

export const releaseExpiredOrders = async (filter = {}) => {
    const expired = await Order.find({ ...filter, status: "pending", expiresAt: { $lt: new Date() } }).select("_id").limit(200)
    for (const { _id } of expired) await releaseOrder(_id)
    return expired.length
}

const refundOrder = async (orderId, paymentId) => {
    // Claim the order first, so two parallel calls cannot refund it twice.
    const order = await Order.findOneAndUpdate(
        { _id: orderId, status: "failed" },
        { status: "refunded", razorpayPaymentId: paymentId }
    )
    if (!order) return

    try {
        await getRazorpay().payments.refund(paymentId, { notes: { reason: "Sold out before payment finished" } })
    } catch (error) {
        await Order.updateOne({ _id: orderId }, { status: "failed" })
        console.error(`Refund failed for order ${orderId}:`, error.error?.description || error.message)
        throw new ApiError(502, "Tickets sold out and the automatic refund failed. Please contact support")
    }
}

// Everything that should happen after a sale but must not be able to undo it.
const afterSale = async (order) => {
    await Promise.all([
        queueEmail("ticket-confirmation", { orderId: order._id }),
        queueEmail("organizer-new-registration", { orderId: order._id }),
    ])
}

// Turns a paid order into tickets. The browser and the Razorpay webhook both call
// this, often at the same moment, so it must produce the tickets exactly once.
export const fulfillOrder = async (orderId, paymentId) => {
    const pending = await Order.findById(orderId)
    if (!pending) throw new ApiError(404, "Order not found")

    // Images are generated up front to keep the transaction short.
    const codes = await Promise.all(Array.from({ length: pending.quantity }, generateQR))

    const result = await mongoose.connection.transaction(async (session) => {
        const paid = { status: "paid", razorpayPaymentId: paymentId, paidAt: new Date(), $unset: { expiresAt: 1 } }
        const options = { session, returnDocument: "after" }

        let order = await Order.findOneAndUpdate({ _id: orderId, status: "pending" }, paid, options)

        if (!order) {
            const current = await Order.findById(orderId).session(session)
            if (current.status === "paid") return { order: current, isNew: false }
            if (current.status === "refunded") return { order: current, isRefunded: true }

            // The hold expired while the customer was paying. Try to get the seats back.
            if (!(await takeSeats(current.ticketType, current.quantity, session))) return { needsRefund: true }
            order = await Order.findOneAndUpdate({ _id: orderId, status: "failed" }, paid, options)
        }

        const { user, event, ticketType } = order
        await Ticket.insertMany(codes.map((code) => ({ ...code, order: orderId, user, event, ticketType })), { session })
        return { order, isNew: true }
    })

    if (result.needsRefund) await refundOrder(orderId, paymentId)
    if (result.needsRefund || result.isRefunded) {
        throw new ApiError(409, "These tickets sold out before the payment finished. Your money is being refunded")
    }

    if (result.isNew) await afterSale(result.order)

    return { order: result.order, ticketCount: result.order.quantity }
}
