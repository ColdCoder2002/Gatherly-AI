import { z } from "zod";

export const ticketTypeSchema = z.object({
    name: z.string({ error: "Name is required" }).trim().min(1, "Name is required").max(60, "Name is too long"),
    price: z
        .number({ error: "Price is required" })
        .int("Use whole rupees")
        .min(0, "Price cannot be negative")
        .max(500000, "Price is too high"),
    capacity: z.number({ error: "Capacity is required" }).int().min(1, "Capacity must be at least 1"),
    description: z.string().trim().max(300).default(""),
    perks: z.array(z.string().trim().min(1).max(80)).max(10).default([]),
    // null clears an existing end date
    saleEnds: z.coerce.date().nullish(),
});
