import mongoose from "mongoose";

// GeoJSON point. Kept as its own schema so the whole field stays absent when no
// coordinates are given: a half-filled point would break the 2dsphere index.
const pointSchema = new mongoose.Schema(
    {
        type: { type: String, enum: ["Point"], default: "Point" },
        // GeoJSON order is [longitude, latitude].
        coordinates: { type: [Number], required: true },
    },
    { _id: false }
)

const eventSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, required: true },
        date: { type: Date, required: true },
        endDate: { type: Date, required: true },
        venue: {
            name: { type: String, required: true },
            address: { type: String, required: true },
            city: { type: String, required: true, trim: true },
            location: { type: pointSchema, default: undefined },
        },
        banner: { type: String, required: true },
        // Needed to delete the old image from Cloudinary when it is replaced.
        bannerId: { type: String, select: false },
        category: {
            type: String,
            enum: ["tech", "music", "sports", "college", "corporate", "other"],
            required: true,
        },
        organizer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        capacity: { type: Number, required: true, min: 1 },
        isPublished: { type: Boolean, default: false },
        status: {
            type: String,
            enum: ["upcoming", "ongoing", "completed", "cancelled"],
            default: "upcoming",
        },
        // Set once the reminder emails are out, so nobody gets them twice.
        dayReminderSentAt: Date,
        hourReminderSentAt: Date,
        // Written once after the event has ended.
        aiSummary: { type: String, select: false },
    },
    { timestamps: true }
)

eventSchema.index({ "venue.location": "2dsphere" })
eventSchema.index({ isPublished: 1, date: 1 })
eventSchema.index({ organizer: 1, createdAt: -1 })

const Event = mongoose.model("Event", eventSchema);

export default Event;
