import crypto from "crypto";
import Razorpay from "razorpay";
import ApiError from "../utils/ApiError.js";

const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;

export const isRazorpayEnabled = Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET);

const client = isRazorpayEnabled
    ? new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET })
    : null;

export const getRazorpay = () => {
    if (!client) throw new ApiError(503, "Online payments are not available right now")
    return client
}

// Razorpay signs its messages with a secret only the two servers know. A matching
// signature proves that the message is genuine and was not changed on the way.
export const isValidSignature = (payload, signature, secret) => {
    if (!secret || typeof signature !== "string") return false

    const expected = Buffer.from(crypto.createHmac("sha256", secret).update(payload).digest("hex"))
    const received = Buffer.from(signature)

    // Constant-time comparison: the response time must not leak how much matched.
    return expected.length === received.length && crypto.timingSafeEqual(expected, received)
}
