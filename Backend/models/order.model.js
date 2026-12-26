import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
        ticketType: { type: mongoose.Schema.Types.ObjectId, ref: "TicketType", required: true },
        quantity: { type: Number, required: true, min: 1 },
        // Rupees
        totalAmount: { type: Number, required: true, min: 0 },
        // Sparse: free orders never get a Razorpay id.
        razorpayOrderId: { type: String, unique: true, sparse: true },
        razorpayPaymentId: String,
        status: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
        // A pending order holds its seats only until this time.
        expiresAt: Date,
        paidAt: Date,
    },
    { timestamps: true }
)

orderSchema.index({ status: 1, expiresAt: 1 })
orderSchema.index({ event: 1, status: 1, paidAt: 1 })

const Order = mongoose.model("Order", orderSchema);

export default Order;
