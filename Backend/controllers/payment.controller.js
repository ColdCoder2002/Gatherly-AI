import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import { fulfillOrder } from "../utils/orderService.js";
import { isValidSignature } from "../config/razorpay.js";
import Order from "../models/order.model.js";

// Called by the browser right after checkout. The browser is never trusted: only
// a valid signature proves that the payment really happened.
const verifyPayment = asyncHandler(async (req, res) => {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body

    const isGenuine = isValidSignature(
        `${razorpayOrderId}|${razorpayPaymentId}`,
        razorpaySignature,
        process.env.RAZORPAY_KEY_SECRET
    )
    if (!isGenuine) throw new ApiError(400, "Payment verification failed")

    const order = await Order.findOne({ razorpayOrderId, user: req.user._id })
    if (!order) throw new ApiError(404, "Order not found")

    const { tickets } = await fulfillOrder(order._id, razorpayPaymentId)

    res.status(200).json(new ApiResponse(200, { orderId: order._id, ticketCount: tickets.length }, "Payment verified"))
})

// Called by Razorpay's servers. Covers customers who close the tab right after paying.
const paymentWebhook = asyncHandler(async (req, res) => {
    // The signature covers the exact bytes that were sent, so the raw body is used.
    const isGenuine = isValidSignature(
        req.rawBody ?? "",
        req.headers["x-razorpay-signature"],
        process.env.RAZORPAY_WEBHOOK_SECRET
    )
    if (!isGenuine) throw new ApiError(400, "Invalid webhook signature")

    if (req.body.event === "payment.captured") {
        const payment = req.body.payload.payment.entity
        const order = await Order.findOne({ razorpayOrderId: payment.order_id })

        if (order) {
            try {
                await fulfillOrder(order._id, payment.id)
            } catch (error) {
                // A sold-out refund is a final outcome, so Razorpay should not retry it.
                if (error.statusCode !== 409) throw error
            }
        }
    }

    res.status(200).json(new ApiResponse(200, {}, "Webhook processed"))
})

export { verifyPayment, paymentWebhook }
