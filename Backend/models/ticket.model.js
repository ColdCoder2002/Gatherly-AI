import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
    {
        order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
        ticketType: { type: mongoose.Schema.Types.ObjectId, ref: "TicketType", required: true },
        // The secret code inside the QR image; whoever holds it can check in.
        qrData: { type: String, required: true, unique: true },
        // Base64 PNG, ready for an <img> tag
        qrCode: { type: String, required: true },
        isUsed: { type: Boolean, default: false },
        usedAt: Date,
    },
    { timestamps: true }
)

const Ticket = mongoose.model("Ticket", ticketSchema);

export default Ticket;
