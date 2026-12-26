import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
        razorpaySubscriptionId: { type: String, unique: true, sparse: true },
        status: { type: String, enum: ["created", "active", "past_due", "cancelled", "expired"], default: "created" },
        // Pro features stay on until this date, even after cancelling.
        currentPeriodEnd: Date,
        cancelAtPeriodEnd: { type: Boolean, default: false },
    },
    { timestamps: true }
)

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
