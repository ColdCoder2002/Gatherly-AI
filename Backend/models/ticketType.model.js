import mongoose from "mongoose";

const ticketTypeSchema = new mongoose.Schema(
    {
        event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
        name: { type: String, required: true, trim: true },
        // Whole rupees; 0 means the ticket is free.
        price: { type: Number, required: true, min: 0 },
        capacity: { type: Number, required: true, min: 1 },
        // Includes seats held by checkouts that are still in progress.
        sold: { type: Number, default: 0, min: 0 },
        description: { type: String, default: "" },
        perks: { type: [String], default: [] },
        saleEnds: Date,
    },
    { timestamps: true, toJSON: { virtuals: true }, id: false }
)

ticketTypeSchema.virtual("available").get(function () {
    return Math.max(0, this.capacity - this.sold)
})

const TicketType = mongoose.model("TicketType", ticketTypeSchema);

export default TicketType;
