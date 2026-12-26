import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import generateTicketPDF from "../utils/generateTicketPDF.js";
import { createPendingOrder, fulfillOrder, releaseExpiredOrders, releaseOrder } from "../utils/orderService.js";
import { getRazorpay } from "../config/razorpay.js";
import Order from "../models/order.model.js";
import Ticket from "../models/ticket.model.js";
import TicketType from "../models/ticketType.model.js";

const EVENT_FIELDS = "title date endDate venue banner status"

const assertOnSale = (ticketType) => {
    const now = new Date()
    const { event } = ticketType

    if (!event?.isPublished) throw new ApiError(404, "Event not found")
    if (event.status === "cancelled") throw new ApiError(400, "This event was cancelled")
    if (event.endDate < now) throw new ApiError(400, "This event has ended")
    if (ticketType.saleEnds && ticketType.saleEnds < now) throw new ApiError(400, "Sales for this ticket have closed")
}

const createOrder = asyncHandler(async (req, res) => {
    const { ticketTypeId, quantity } = req.body

    const ticketType = await TicketType.findById(ticketTypeId).populate("event")
    if (!ticketType) throw new ApiError(404, "Ticket type not found")
    assertOnSale(ticketType)

    const totalAmount = ticketType.price * quantity
    // Fail before any seats are held if online payments are switched off.
    const razorpay = totalAmount > 0 ? getRazorpay() : null

    // Free the seats of abandoned checkouts, including this user's previous attempt.
    await releaseExpiredOrders({ ticketType: ticketType._id })
    const previous = await Order.find({ user: req.user._id, ticketType: ticketType._id, status: "pending" })
    for (const { _id } of previous) await releaseOrder(_id)

    const order = await createPendingOrder({
        user: req.user._id,
        event: ticketType.event._id,
        ticketType: ticketType._id,
        quantity,
        totalAmount,
    })

    if (!razorpay) {
        const { tickets } = await fulfillOrder(order._id)
        return res.status(201).json(new ApiResponse(201, { isPaid: true, orderId: order._id, ticketCount: tickets.length }, "Tickets booked"))
    }

    try {
        const razorpayOrder = await razorpay.orders.create({
            // Razorpay works in paise, the smallest currency unit.
            amount: totalAmount * 100,
            currency: "INR",
            receipt: String(order._id),
        })
        order.razorpayOrderId = razorpayOrder.id
        await order.save()
    } catch (error) {
        await releaseOrder(order._id)
        console.error("Razorpay order failed:", error.error?.description || error.message)
        throw new ApiError(502, "Could not start the payment. Please try again")
    }

    res.status(201).json(new ApiResponse(201, {
        isPaid: false,
        orderId: order._id,
        razorpayOrderId: order.razorpayOrderId,
        amount: totalAmount * 100,
        currency: "INR",
        keyId: process.env.RAZORPAY_KEY_ID,
        expiresAt: order.expiresAt,
    }, "Order created"))
})

const getMyTickets = asyncHandler(async (req, res) => {
    const tickets = await Ticket.find({ user: req.user._id })
        .select("-qrCode -qrData")
        .populate("event", EVENT_FIELDS)
        .populate("ticketType", "name price")
        .sort({ createdAt: -1 })

    res.status(200).json(new ApiResponse(200, tickets, "Tickets fetched"))
})

const findOwnTicket = async (req) => {
    const ticket = await Ticket.findOne({ _id: req.params.id, user: req.user._id })
        .populate("event", EVENT_FIELDS)
        .populate("ticketType", "name price perks")
        .populate("user", "name email")
    if (!ticket) throw new ApiError(404, "Ticket not found")
    return ticket
}

const getTicketById = asyncHandler(async (req, res) => {
    res.status(200).json(new ApiResponse(200, await findOwnTicket(req), "Ticket fetched"))
})

const downloadTicket = asyncHandler(async (req, res) => {
    const ticket = await findOwnTicket(req)
    const pdf = await generateTicketPDF(ticket)

    res
        .type("application/pdf")
        .attachment(`gatherly-ticket-${String(ticket._id).slice(-6)}.pdf`)
        .send(pdf)
})

export { createOrder, getMyTickets, getTicketById, downloadTicket }
