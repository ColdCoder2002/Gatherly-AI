import { z } from "zod";

export const createOrderSchema = z.object({
    ticketTypeId: z.string({ error: "Ticket type is required" }).regex(/^[a-f\d]{24}$/i, "Invalid ticket type"),
    quantity: z.number().int().min(1).max(10, "You can buy up to 10 tickets at a time").default(1),
});

export const verifyPaymentSchema = z.object({
    razorpayOrderId: z.string().min(1),
    razorpayPaymentId: z.string().min(1),
    razorpaySignature: z.string().min(1),
});
