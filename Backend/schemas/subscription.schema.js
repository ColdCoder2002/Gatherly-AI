import { z } from "zod";

export const verifySubscriptionSchema = z.object({
    razorpaySubscriptionId: z.string().min(1),
    razorpayPaymentId: z.string().min(1),
    razorpaySignature: z.string().min(1),
});
