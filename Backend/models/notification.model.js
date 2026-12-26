import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        title: { type: String, required: true },
        message: { type: String, required: true },
        type: { type: String, enum: ["ticket", "event", "payment", "system"], default: "system" },
        isRead: { type: Boolean, default: false },
        // Frontend path to open on click
        link: { type: String, default: "" },
    },
    { timestamps: true }
)

notificationSchema.index({ user: 1, createdAt: -1 })
notificationSchema.index({ user: 1, isRead: 1 })
// MongoDB deletes notifications by itself after 60 days.
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 24 * 60 * 60 })

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
