import { z } from "zod";

export const checkinSchema = z.object({
    qrData: z.string({ error: "Ticket code is required" }).trim().toUpperCase().min(1, "Ticket code is required").max(100),
    eventId: z.string({ error: "Event is required" }).regex(/^[a-f\d]{24}$/i, "Invalid event"),
});
